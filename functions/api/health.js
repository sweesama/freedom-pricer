export async function onRequestGet({ request, env }) {
  const t0 = Date.now();
  let kvStatus = "unbound";
  if (env && env.STATS_KV) {
    try {
      await env.STATS_KV.get("v1:summary");
      kvStatus = "ok";
    } catch (_) {
      kvStatus = "error";
    }
  }

  return new Response(
    JSON.stringify({
      ok: kvStatus !== "error",
      status: kvStatus === "error" ? "degraded" : "healthy",
      kv: kvStatus,
      colo: request.cf && request.cf.colo ? request.cf.colo : "unknown",
      country: request.cf && request.cf.country ? request.cf.country : "unknown",
      latencyMs: Date.now() - t0,
      version: "v21",
      timestamp: new Date().toISOString()
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Access-Control-Allow-Origin": "*"
      }
    }
  );
}
