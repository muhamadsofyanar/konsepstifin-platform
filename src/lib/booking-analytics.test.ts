import { expect, it, vi, afterEach } from "vitest";
import { canMeasureBooking, recordBooking } from "./priority-analytics";
const capture = vi.hoisted(() => vi.fn());
vi.mock("posthog-node", () => ({
  PostHog: class {
    captureImmediate = capture;
  },
}));
afterEach(() => vi.unstubAllEnvs());
it("honors browser privacy signals and sends only anonymous result categories", async () => {
  vi.stubEnv("POSTHOG_ENABLED", "false");
  vi.stubEnv("POSTHOG_PROJECT_TOKEN", "phc_fixture");
  vi.stubEnv("POSTHOG_HOST", "https://us.i.posthog.com");
  expect(canMeasureBooking(new Headers())).toBe(false);
  vi.stubEnv("POSTHOG_ENABLED", "true");
  expect(canMeasureBooking(new Headers())).toBe(true);
  for (const key of ["DNT", "Sec-GPC"])
    expect(canMeasureBooking(new Headers({ [key]: "1" }))).toBe(false);
  for (const code of [201, 400, 500]) await recordBooking(code);
  expect(capture.mock.calls.map(([payload]) => payload)).toEqual(
    ["accepted", "needs_correction", "server_error"].map((action) => ({
      event: "booking_submission_result",
      distinctId: expect.any(String),
      properties: { action, $process_person_profile: false },
    })),
  );
});
