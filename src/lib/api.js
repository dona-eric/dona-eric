// Client for the Express API in server/ (deployed separately, on Render by default).
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "https://dona-eric.onrender.com/api").replace(/\/$/, "");

const isFr = () => typeof document !== "undefined" && document.documentElement.lang === "fr";
const msg = (en, fr) => (isFr() ? fr : en);

/** Browser-side request with localised errors. Throws an Error carrying `code` and `status`. */
export async function request(endpoint, method = "GET", data = null, extraHeaders = {}) {
  const res = await fetch(`${API_BASE_URL}/${endpoint.replace(/^\//, "")}`, {
    method,
    headers: { "Content-Type": "application/json", ...extraHeaders },
    body: data ? JSON.stringify(data) : undefined,
  });

  if (res.ok) return res.json();

  let body = null;
  try {
    body = await res.json();
  } catch {
    /* not JSON */
  }
  if (res.status === 429) {
    throw Object.assign(
      new Error(body?.error || msg("Too many attempts. Please wait a few minutes.", "Trop de tentatives. Patientez quelques minutes.")),
      { code: body?.code || "TOO_MANY_REQUESTS", status: 429 }
    );
  }
  throw Object.assign(
    new Error(
      body?.error || body?.message || body?.detail ||
        msg(`Server error (${res.status}). Please try again later.`, `Erreur serveur (${res.status}). Réessayez plus tard.`)
    ),
    { code: body?.code, status: res.status }
  );
}

/** Server-side GET for pages: cached and revalidated, never throws.
 *  The API runs on a free Render instance that can take a while to wake up,
 *  so a slow or failed call returns `fallback` instead of blocking the page. */
export async function fetchApi(endpoint, { revalidate = 3600, timeout = 6000, fallback = null } = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/${endpoint.replace(/^\//, "")}`, {
      next: { revalidate },
      signal: AbortSignal.timeout(timeout),
    });
    if (!res.ok) return fallback;
    return await res.json();
  } catch {
    return fallback;
  }
}
