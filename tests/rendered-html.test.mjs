import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the Get Help Sacramento directory", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.equal(response.headers.get("cache-control"), "no-store, max-age=0");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");

  const html = await response.text();
  assert.match(html, /<title>Get Help Sacramento \| Free local support<\/title>/i);
  assert.match(html, /get-help-sacramento-logo\.png/i);
  assert.match(html, /Find help near you, right here in Sacramento\./);
  assert.match(html, /Domestic Violence Support/);
  assert.match(html, /Harborlight Safety Center \(Demo\)/);
  assert.match(html, /Jail and court services/);
  assert.match(html, /Sacramento Superior Court/);
  assert.match(html, /https:\/\/www\.saccourt\.ca\.gov\/self-help\/restraining-orders/);
  assert.match(html, /https:\/\/www\.sacsheriff\.com\/inmateinformation\/SearchByXref\.aspx/);
  assert.match(html, /https:\/\/ciris\.mt\.cdcr\.ca\.gov\//);
  assert.match(html, /Quick exit/);
  assert.match(html, /Demonstration directory/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
  assert.doesNotMatch(html, /google-analytics|googletagmanager|segment\.com|mixpanel/i);
});

test("every resource satisfies the public data contract", async () => {
  const data = JSON.parse(await readFile(new URL("data/resources.json", root), "utf8"));
  const required = [
    "id", "category", "name", "hotline", "phone", "address", "website",
    "hours", "description", "eligibility", "is247", "languages",
  ];
  const categories = new Set();
  const ids = new Set();

  assert.ok(data.length >= 6);
  for (const resource of data) {
    for (const field of required) {
      assert.ok(Object.hasOwn(resource, field), `${resource.id ?? "unknown"} is missing ${field}`);
    }
    assert.ok(!ids.has(resource.id), `duplicate resource id: ${resource.id}`);
    assert.ok(Array.isArray(resource.languages) && resource.languages.length > 0);
    assert.match(resource.website, /^https:\/\/example\.org\//);
    assert.match(resource.hotline, /555-010-/);
    ids.add(resource.id);
    categories.add(resource.category);
  }

  assert.deepEqual(
    [...categories].sort(),
    ["aging", "domestic-violence", "essentials", "housing", "human-trafficking", "parenting"],
  );
});

test("safety code clears local state and uses a history-replacing exit", async () => {
  const [safety, app, layout] = await Promise.all([
    readFile(new URL("app/safety.ts", root), "utf8"),
    readFile(new URL("app/directory-app.tsx", root), "utf8"),
    readFile(new URL("app/layout.tsx", root), "utf8"),
  ]);

  assert.match(safety, /window\.sessionStorage\.clear\(\)/);
  assert.match(safety, /window\.localStorage\.clear\(\)/);
  assert.match(safety, /window\.caches\.keys\(\)/);
  assert.match(safety, /window\.location\.replace\(QUICK_EXIT_URL\)/);
  assert.match(safety, /https:\/\/www\.google\.com/);
  assert.match(app, /event\.key !== "Escape"/);
  assert.match(app, /DOUBLE_ESCAPE_WINDOW_MS/);
  assert.doesNotMatch(layout, /codex-preview|_sites-preview/);
});
