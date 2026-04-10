export const config = { runtime: "edge" };

export default async function handler(req) {
  const backendUrl = process.env.KM_BACKEND_URL;
  if (!backendUrl) {
    return new Response(
      JSON.stringify({ error: "KM_BACKEND_URL not configured" }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  const url = new URL(req.url);
  const targetPath = url.pathname + url.search;
  const target = new URL(targetPath, backendUrl);

  const headers = new Headers(req.headers);
  headers.delete("host");

  const res = await fetch(target.toString(), {
    method: req.method,
    headers,
    body: req.method !== "GET" && req.method !== "HEAD" ? req.body : undefined,
  });

  const responseHeaders = new Headers(res.headers);
  responseHeaders.set("Access-Control-Allow-Origin", "*");

  return new Response(res.body, {
    status: res.status,
    headers: responseHeaders,
  });
}
