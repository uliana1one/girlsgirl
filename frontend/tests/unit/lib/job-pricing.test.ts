import { describe, expect, it } from "vitest"
import { formatPriceRange, getPriceRange } from "@/lib/job-pricing"

describe("getPriceRange", () => {
  it("returns cleaning range for 'cleaning'", () => {
    const r = getPriceRange("cleaning")
    expect(r.min).toBeLessThan(r.max)
    expect(r.avg).toBeGreaterThan(r.min)
    expect(r.avg).toBeLessThan(r.max)
    expect(r.unit).toBe("job")
  })

  it("returns a fallback range for an unknown slug", () => {
    const r = getPriceRange("unknown-category")
    expect(r.min).toBeGreaterThan(0)
    expect(r.max).toBeGreaterThan(r.min)
  })

  it("returns the fallback when slug is null", () => {
    const r = getPriceRange(null)
    expect(r.min).toBeGreaterThan(0)
  })

  it("returns hourly unit for professional services", () => {
    expect(getPriceRange("professional").unit).toBe("hour")
  })
})

describe("formatPriceRange", () => {
  it("includes min, max, avg, and unit", () => {
    const r = getPriceRange("cleaning")
    const s = formatPriceRange(r)
    expect(s).toContain(`$${r.min}`)
    expect(s).toContain(`$${r.max}`)
    expect(s).toContain(`$${r.avg}`)
    expect(s).toContain(r.unit)
  })
})
