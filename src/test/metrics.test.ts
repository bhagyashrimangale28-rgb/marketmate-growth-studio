import { describe, expect, it } from "vitest";
import { simulateMetrics, type Campaign } from "@/lib/store";
import { demoResponse } from "@/lib/demo";

const c = { id: "abc", budget: 5000 } as Campaign;
describe("simulated metrics", () => {
  it("are deterministic and scale with budget", () => {
    expect(simulateMetrics(c)).toEqual(simulateMetrics(c));
    expect(simulateMetrics({ ...c, budget: 10000 }).reach).toBeGreaterThan(simulateMetrics(c).reach);
  });
  it("demo offers price a 15% discount from the entered price", () => {
    const r = demoResponse("offers", { product: "Tea", price: 200 }) as { offers: { details: string }[] };
    expect(r.offers[0]?.details).toContain("₹170");
  });
});
