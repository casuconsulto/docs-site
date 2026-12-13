// preview-switch middleware: slug follows host (docs vs wiki
// face), ?env= override detours to that slug's ssr router,
// prod passes through. run: node tests/test-middleware.mjs
let fetchMode = "prod";
let fetchUrl = null;
globalThis.fetch = async (u) => {
  fetchUrl = u;
  return { ok: true, json: async () => ({ mode: fetchMode }) };
};
const middleware = (await import("../middleware.js")).default;
const req = (u, cookie) =>
  new Request(u, cookie ? { headers: { cookie } } : {});
let fails = 0;
const check = (name, cond) => {
  console.log((cond ? "ok " : "FAIL ") + name);
  if (!cond) fails++;
};

fetchMode = "prod";
check("docs prod passthrough",
  (await middleware(req("https://docs.casuconsulto.click/"))) === undefined);
check("wiki prod passthrough",
  (await middleware(req("https://wiki.casuconsulto.click/"))) === undefined);

let r = await middleware(req("https://docs.casuconsulto.click/?env=preview"));
check("docs ?env=preview detours to ssr/docs + docs cookie",
  (r.headers.get("x-middleware-rewrite") || "").includes("/ssr/docs/") &&
  (r.headers.get("set-cookie") || "").startsWith("casu-env-docs=preview"));

r = await middleware(req("https://wiki.casuconsulto.click/?env=preview"));
check("wiki ?env=preview detours to ssr/wiki + wiki cookie",
  (r.headers.get("x-middleware-rewrite") || "").includes("/ssr/wiki/") &&
  (r.headers.get("set-cookie") || "").startsWith("casu-env-wiki=preview"));

r = await middleware(req("https://wiki.casuconsulto.click/?env=dev"));
check("wiki ?env=dev alias detours",
  (r.headers.get("x-middleware-rewrite") || "").includes("/ssr/wiki/"));

fetchMode = "preview";
r = await middleware(req("https://wiki.casuconsulto.click/methods/"));
check("wiki switch read hits wiki mode endpoint",
  fetchUrl.endsWith("/switch/wiki/mode") &&
  (r.headers.get("x-middleware-rewrite") || "").includes("/ssr/wiki/methods/"));
r = await middleware(req("https://docs.casuconsulto.click/"));
check("docs switch read hits docs mode endpoint",
  fetchUrl.endsWith("/switch/docs/mode"));

console.log(fails ? fails + " FAILURES" : "all ok");
process.exit(fails ? 1 : 0);
