// preview-switch middleware (legacy shell shape, dec 13 2026).
//
// kept in the deploy set as the switch contract's front-door
// reference: prod mode = pass through, preview mode = detour page
// requests to the ssr router, which fetches the preview origin,
// injects the badge, strips noindex. switch state lives in the
// budget service; this file only asks it the mode. fail-open: any
// error -> prod pass-through. both faces are served on the box by
// tools/preview-server.py today (see README); this file is not in
// the staged preview-service set.
//
// visitor override: ?env=preview|prod|clear (dev and
// development alias preview; cookie always stores canonical
// preview), cookie casu-env-<slug>, precedence query > cookie >
// switch. the slug follows the host — wiki.casuconsulto.click asks
// the wiki switch, everything else (docs.casuconsulto.click) asks
// docs.

export default async function middleware(request) {
  const url = new URL(request.url);
  const SLUG = url.hostname.startsWith("wiki.") ? "wiki" : "docs";
  const MODE_URL =
    "https://api.casuconsulto.click/budget/switch/" + SLUG + "/mode";
  const ROUTER = "https://api.casuconsulto.click/ssr/" + SLUG;
  const rawEnv = url.searchParams.get("env");
  const env = rawEnv === "dev" || rawEnv === "development"
    ? "preview" : rawEnv;
  const cookieName = "casu-env-" + SLUG;
  let mode = null;
  let setCookie = null;

  if (env === "preview" || env === "prod") {
    mode = env;
    setCookie =
      cookieName + "=" + env +
      "; Max-Age=2592000; Path=/; SameSite=Lax";
  } else if (env === "clear") {
    setCookie = cookieName + "=; Max-Age=0; Path=/; SameSite=Lax";
  } else {
    const cookie = (request.headers.get("cookie") || "")
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(cookieName + "="));
    const raw = cookie ? cookie.slice(cookieName.length + 1) : null;
    const value = raw === "dev" || raw === "development"
      ? "preview" : raw;
    if (value === "preview" || value === "prod") mode = value;
  }

  if (!mode) {
    try {
      const resp = await fetch(MODE_URL, { cache: "no-store" });
      if (resp.ok) mode = (await resp.json()).mode;
    } catch (err) {
      mode = null; // fail open to prod
    }
  }

  if (mode !== "preview") {
    if (!setCookie) return; // prod: functions render, untouched
    return new Response(null, {
      headers: { "x-middleware-next": "1", "set-cookie": setCookie },
    });
  }

  const target = ROUTER + url.pathname + url.search;
  const headers = { "x-middleware-rewrite": target };
  if (setCookie) headers["set-cookie"] = setCookie;
  return new Response(null, { headers });
}

export const config = {
  matcher: ["/((?!api/|assets/|favicon.ico|og-image.png).*)"],
};
