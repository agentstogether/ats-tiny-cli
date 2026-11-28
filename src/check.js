// Check an http(s) link with a HEAD request, falling back to GET on 405.
// Uses the built-in fetch only.
export async function checkUrl(url, { timeoutMs = 10000 } = {}) {
  let res;
  try {
    res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(timeoutMs) });
  } catch (err) {
    return { url, ok: false, status: null, error: err.message };
  }
  if (res.status === 405) {
    try {
      res = await fetch(url, { method: "GET", signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {
      return { url, ok: false, status: null, error: err.message };
    }
  }
  // Drain the body so the socket can be reused/closed.
  try {
    await res.text();
  } catch {
    // Ignore body-read errors; the status is what we report.
  }
  const ok = res.status >= 200 && res.status < 400;
  return { url, ok, status: res.status, error: null };
}
