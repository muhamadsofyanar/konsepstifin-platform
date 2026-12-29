import "server-only";
import { randomUUID } from "node:crypto";
import { PostHog } from "posthog-node";

export function analyticsReady() {
  return (
    process.env.POSTHOG_ENABLED === "true" &&
    /^phc_[\w-]+$/.test(process.env.POSTHOG_PROJECT_TOKEN ?? "") &&
    /^https:\/\/(us|eu)\.i\.posthog\.com$/.test(process.env.POSTHOG_HOST ?? "")
  );
}

let client: PostHog | undefined;
let day = "",
  count = 0;

export function recordPriority(action: string) {
  return capture("dashboard_priority_clicked", action);
}

export function canMeasureBooking(headers: Headers) {
  return (
    analyticsReady() &&
    headers.get("sec-gpc") !== "1" &&
    headers.get("dnt") !== "1"
  );
}

export function recordBooking(status: number) {
  return capture(
    "booking_submission_result",
    status === 201
      ? "accepted"
      : status >= 500
        ? "server_error"
        : "needs_correction",
  );
}

export function recordStudy(action: string) {
  return capture("member_study_action", action);
}
async function capture(
  event:
    | "member_study_action"
    | "dashboard_priority_clicked"
    | "booking_submission_result",
  action: string,
) {
  if (!analyticsReady()) return;
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    count = 0;
  }
  // Extra per-process guard. Provider-side limits remain authoritative.
  if (count >= 200) return;
  count++;
  try {
    const sdk = (client ??= new PostHog(process.env.POSTHOG_PROJECT_TOKEN!, {
      host: process.env.POSTHOG_HOST,
      disableGeoip: true,
      fetchRetryCount: 0,
      requestTimeout: 2500,
    }));
    await sdk.captureImmediate({
      distinctId: randomUUID(),
      event,
      properties: { action, $process_person_profile: false },
    });
  } catch {
    console.warn("ks.analytics.delivery_failed");
  }
}
