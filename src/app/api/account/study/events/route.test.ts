import { it, vi, expect } from "vitest";
import { POST } from "./route";
const api = vi.hoisted(() => ({ consent: false, log: vi.fn() }));
vi.mock("next/server", () => ({ after: (cb: () => void) => cb() }));
vi.mock("@/lib/account-origin", () => ({ resolveAccountOrigin: () => true }));
vi.mock("@/lib/identity/server", () => ({
  getAccountPrincipal: () => ({
    userId: "1",
    active: true,
    sessionValid: true,
  }),
}));
vi.mock("@/lib/article-store", () => ({
  getDatabaseClient: () => () => (api.consent ? [{}] : []),
}));
vi.mock("@/lib/priority-analytics", () => ({
  recordStudy: api.log,
  canMeasureBooking: (h: Headers) => !h.get("dnt"),
}));
it("only counts consented actions on the allowlist", async () => {
  const request = (body: object, dnt = "") =>
    POST(
      new Request("https://example.test", {
        method: "POST",
        headers: { "Content-Type": "application/json", dnt },
        body: JSON.stringify(body),
      }),
    );
  expect((await request({ event: "guide_open" })).status).toBe(204);
  api.consent = true;
  expect((await request({ event: "guide_open", name: "test" })).status).toBe(
    400,
  );
  expect((await request({ event: "Ti" })).status).toBe(400);
  expect((await request({ event: "day_3_done" }, "1")).status).toBe(204);
  expect((await request({ event: "day_3_done" })).status).toBe(202);
  expect(api.log).toHaveBeenCalledTimes(1);
  expect(api.log).toHaveBeenCalledWith("day_3_done");
});
