import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test("the front page loads with the name, the buttons and no console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", msg => {
    // Only count errors from our own page; fonts, analytics and the like are third parties
    const from = msg.location().url
    // Supabase's sign-in library logs this when two parts of the page ask for the session at the same moment.
    // It is harmless and comes from the library, not from this site.
    if (/Navigator LockManager lock/.test(msg.text())) return
    if (msg.type() === "error" && (!from || from.startsWith("http://localhost"))) errors.push(msg.text())
  })
  page.on("pageerror", err => {
    if (!/Navigator LockManager lock/.test(err.message)) errors.push(err.message)
  })
  await page.goto("/")
  await expect(page.locator("h1")).toContainText("Garrett")
  await expect(page.locator("h1")).toContainText("Polinsky")
  await expect(page.getByRole("link", { name: "Contact" })).toHaveAttribute("href", /^mailto:/)
  await expect(page.getByRole("link", { name: "Resume" }).first()).toHaveAttribute("target", "_blank")
  await page.waitForLoadState("networkidle")
  expect(errors).toEqual([])
})

test("projects and social links open in a new tab", async ({ page }) => {
  await page.goto("/")
  for (const link of await page.locator('a[href^="https://"]').all()) {
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(link).toHaveAttribute("rel", /noopener/)
  }
  await expect(page.locator('a[href="https://wasatchfitz.com"]')).toBeVisible()
  await expect(page.locator('a[href="https://boltscape.com"]')).toBeVisible()
})

test("the page does not scroll sideways", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator("h1")).toBeVisible()
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1)
})

test("the front page does not download the dashboard code", async ({ page }) => {
  const scripts: string[] = []
  page.on("response", res => {
    if (res.url().endsWith(".js")) scripts.push(res.url().split("/").pop()!)
  })
  await page.goto("/")
  await page.waitForLoadState("networkidle")
  const dashboard = scripts.filter(name =>
    /^(FuelUp|TimesUp|ZoneOut|LightsOut|PeakOut|SteepUp|Users|Settings|ComponentShowcase|DashboardLayout|chart)/.test(
      name,
    ),
  )
  expect(dashboard, "dashboard chunks loaded on the front page").toEqual([])
})

test("an unknown address shows the not-found page", async ({ page }) => {
  await page.goto("/nope")
  await expect(page).toHaveURL(/\/404$/)
})

for (const mode of ["light", "dark"]) {
  test(`no accessibility violations on the front page in ${mode} mode`, async ({ page }) => {
    await page.addInitScript(m => localStorage.setItem("color", m), mode)
    await page.goto("/")
    await expect(page.locator("h1")).toBeVisible()
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations.map(v => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([])
  })
}

test("search, sharing and icon files are served", async ({ request }) => {
  for (const [path, type] of [
    ["/robots.txt", /text\/plain/],
    ["/sitemap.xml", /xml/],
    ["/favicon.ico", /icon|image/],
    ["/apple-touch-icon-180x180.png", /image\/png/],
    ["/og-share.jpg", /image\/jpeg/],
  ] as const) {
    const res = await request.get(path)
    expect(res.status(), path).toBe(200)
    expect(res.headers()["content-type"], path).toMatch(type)
  }
})

test("the page carries link-preview tags and structured data", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://geelinsky.com/og-share.jpg",
  )
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://geelinsky.com/")
  const json = await page.locator('script[type="application/ld+json"]').textContent()
  const data = JSON.parse(json!)
  expect(data["@type"]).toBe("Person")
  expect(data.name).toBe("Garrett Polinsky")
})
