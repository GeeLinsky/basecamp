import { test, expect } from "@playwright/test"

test.describe("theme picker", () => {
  test("shows every theme and applies the one you pick", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Change theme" }).click()
    const swatches = page.locator("[aria-pressed]")
    await expect(swatches).toHaveCount(43)
    await page.getByRole("button", { name: "Cyberpunk", exact: true }).click()
    await expect(page.locator("body")).toHaveClass(/theme-cyberpunk/)
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("theme-cyberpunk")
    await expect(page.getByRole("button", { name: "Cyberpunk", exact: true })).toHaveAttribute("aria-pressed", "true")
  })

  test("search narrows the list and says when nothing matches", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Change theme" }).click()
    await page.getByLabel("Search themes").fill("night")
    const count = await page.locator("[aria-pressed]").count()
    expect(count).toBeGreaterThan(0)
    expect(count).toBeLessThan(43)
    await page.getByLabel("Search themes").fill("zzzz")
    await expect(page.getByText("No theme matches")).toBeVisible()
  })

  test("the light, dark and system switch changes the page", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Change theme" }).click()
    await page.getByRole("radio", { name: "Dark" }).click()
    await expect(page.locator("html")).toHaveClass(/dark/)
    await page.getByRole("radio", { name: "Light" }).click()
    await expect(page.locator("html")).not.toHaveClass(/dark/)
    expect(await page.evaluate(() => localStorage.getItem("color"))).toBe("light")
  })

  test("shuffle picks a different theme", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "theme-twitter"))
    await page.goto("/")
    await page.getByRole("button", { name: "Change theme" }).click()
    await page.getByRole("button", { name: "Shuffle", exact: true }).click()
    await expect(page.locator("body")).not.toHaveClass(/theme-twitter/)
  })

  test("the tooltip never sits on top of the open picker", async ({ page, isMobile }) => {
    test.skip(isMobile, "tooltips need a mouse")
    await page.goto("/")
    const trigger = page.getByRole("button", { name: "Change theme" })
    await trigger.hover()
    await trigger.click()
    await page.mouse.move(5, 300)
    await trigger.hover()
    await page.waitForTimeout(900)
    await expect(page.locator('[data-slot="tooltip-content"]:visible')).toHaveCount(0)
  })
})

test("the sun and moon button flips light and dark and remembers it", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("color", "light"))
  await page.goto("/")
  await page.getByRole("button", { name: "Switch to dark mode" }).click()
  await expect(page.locator("html")).toHaveClass(/dark/)
  expect(await page.evaluate(() => localStorage.getItem("color"))).toBe("dark")
  await page.getByRole("button", { name: "Switch to light mode" }).click()
  await expect(page.locator("html")).not.toHaveClass(/dark/)
})

test("shuffle theme in the introduction changes the theme", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "theme-twitter"))
  await page.goto("/")
  await page.getByRole("button", { name: "Shuffle theme" }).click()
  await expect(page.locator("body")).not.toHaveClass(/theme-twitter/)
})

test.describe("sign in card", () => {
  test("opens, checks the fields, shows the password and switches to reset", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Sign in" }).click()
    await expect(page.getByText("Welcome")).toBeVisible()
    await page.locator('form button[type="submit"]').click()
    await expect(page.getByText("Invalid email")).toBeVisible()
    await expect(page.getByText("Password is required")).toBeVisible()

    const password = page.locator("#sign-in-password")
    await expect(password).toHaveAttribute("type", "password")
    await page.getByRole("button", { name: "Show password" }).click()
    await expect(password).toHaveAttribute("type", "text")

    await page.getByRole("button", { name: "Forgot password?" }).click()
    await expect(page.getByText("Reset your password")).toBeVisible()
    await page.getByRole("button", { name: "Back to sign in" }).click()
    await expect(page.getByText("Welcome")).toBeVisible()
  })

  test("the contact address is a mail link", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("button", { name: "Sign in" }).click()
    await expect(page.getByRole("link", { name: "garrett@geelinsky.com" }).first()).toHaveAttribute("href", /^mailto:/)
  })
})

test.describe("copy email", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] })
  test.skip(({ browserName }) => browserName !== "chromium", "clipboard permissions are Chromium only")

  test("puts the address on the clipboard", async ({ page }) => {
    await page.goto("/")
    const button = page.getByRole("button", { name: "Copy email" })
    await button.scrollIntoViewIfNeeded()
    await button.click()
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("garrett@geelinsky.com")
  })
})
