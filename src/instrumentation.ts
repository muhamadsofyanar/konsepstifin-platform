import type { Instrumentation } from "next";
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  _request,
  context,
) => {
  console.error(
    JSON.stringify({
      event: "ks.request.failure",
      route: context.routePath,
      kind: context.routeType,
      digest: typeof error==="object" && error!==null && "digest" in error && typeof error.digest==="string" ? error.digest.match(/^[0-9a-z-]{1,50}$/i)?.[0] ?? null : null,
    }),
  );
};
