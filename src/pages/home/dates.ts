/** Months are counted inclusively (Mar 2022 to Aug 2023 is 1 yr 6 mos), which matches how LinkedIn counts. */
function monthIndex(ym: string) {
  const [y, m] = ym.split("-").map(Number)
  return y * 12 + (m - 1)
}

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
}

export function monthsBetween(start: string, end: string | null) {
  return monthIndex(end ?? currentMonth()) - monthIndex(start) + 1
}

/** Months covered by any of the ranges. Months where roles overlap, like a job change, are counted once. */
export function totalMonths(ranges: { start: string; end: string | null }[]) {
  const covered = new Set<number>()
  for (const { start, end } of ranges) {
    const last = monthIndex(end ?? currentMonth())
    for (let m = monthIndex(start); m <= last; m++) covered.add(m)
  }
  return covered.size
}

export function formatMonth(ym: string) {
  const [y, m] = ym.split("-").map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" })
}

export function formatDuration(totalMonths: number) {
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  const parts: string[] = []
  if (years > 0) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`)
  if (months > 0) parts.push(`${months} ${months === 1 ? "mo" : "mos"}`)
  return parts.join(" ")
}

export function formatRange(start: string, end: string | null) {
  return `${formatMonth(start)} – ${end ? formatMonth(end) : "Present"}`
}

export function formatPeriod(start: string, end: string | null) {
  return `${formatRange(start, end)} · ${formatDuration(monthsBetween(start, end))}`
}
