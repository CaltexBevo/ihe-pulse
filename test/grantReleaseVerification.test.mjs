import test from "node:test";
import assert from "node:assert/strict";
import { verifyGrantHtml, verifyGrantRelease } from "../scripts/verify-grant-release.mjs";

const expected = { date: "2026-09-28", verification: "2026-09-28", discovery: "2026-09-28", funding: 125124990, total: 56, open: 40 };
const html = '<p>Last updated <time data-grant-updated="true" dateTime="2026-09-28">Sep 28, 2026</time></p><b>$125,124,990</b><p>56<!-- --> grants &amp; support programs</p><p>40 currently open</p><p>Latest inventory check Sep 28, 2026 · Full discovery search Sep 28, 2026</p>';
const homepage = html.replace("<p>40 currently open</p>", '<aside aria-label="Grant Portal availability"><a href="/innovation-grants/directory?status=active"><b>40</b> open opportunities</a></aside>');
const markupFor = route => route === "/" ? homepage : html;
const page = (url, status = 200) => Object.defineProperty(new Response(markupFor(new URL(url).pathname), { status }), "url", { value: String(url) });

test("release verification accepts published expected content on all three surfaces", async () => {
  const seen = [];
  const result = await verifyGrantRelease(expected, async url => { seen.push(url.pathname); return page(url); });
  assert.equal(result.success, true);
  assert.deepEqual(seen, ["/", "/innovation-grants", "/innovation-grants/directory"]);
});
test("homepage open count must exactly match the Grant Portal availability aside", () => {
  assert.deepEqual(verifyGrantHtml(homepage, expected, "/"), []);
  const staleAside = homepage.replace("<b>40</b>", "<b>140</b>");
  assert.ok(verifyGrantHtml(staleAside, expected, "/").includes("Open count mismatch"));
  assert.ok(verifyGrantHtml(html + "<p>40 open opportunities</p>", expected, "/").includes("Open count mismatch"));
  assert.ok(verifyGrantHtml(staleAside + "<p>40 open opportunities</p>", expected, "/").includes("Open count mismatch"));
  assert.ok(verifyGrantHtml(homepage, expected, "/innovation-grants").includes("Open count mismatch"));
  assert.ok(verifyGrantHtml(html.replace("40 currently open", "140 currently open"), expected, "/innovation-grants").includes("Open count mismatch"));
});
test("stale production and correct data hidden in scripts cannot pass", () => {
  const stale = html.replaceAll("2026-09-28", "2026-09-27").replace("$125,124,990", "$94,224,990");
  const failures = verifyGrantHtml(`${stale}<script>${html}</script>`, expected, "/");
  assert.ok(failures.some(failure => failure.includes("date")));
  assert.ok(failures.includes("Funding total mismatch"));
});
test("a failed destination or unavailable network fails the whole release", async () => {
  const result = await verifyGrantRelease(expected, async url => {
    if (url.pathname === "/") throw new Error("Network unavailable");
    return page(url, url.pathname.endsWith("directory") ? 503 : 200);
  });
  assert.equal(result.success, false);
  assert.equal(result.results.length, 3);
  assert.equal(result.results[1].failures.length, 0);
});
test("inventory and discovery dates cannot silently lag the released update", () => {
  const failures = verifyGrantHtml(html.replace("Full discovery search Sep 28", "Full discovery search Sep 21"), expected, "/innovation-grants");
  assert.deepEqual(failures, ["Full discovery search mismatch"]);
});
test("correct machine date with stale reader-visible date fails", () => {
  const staleLabel = html.replace('>Sep 28, 2026</time>', '>Sep 27, 2026</time>');
  assert.ok(verifyGrantHtml(staleLabel, expected, "/").includes("Visible update date does not match expected release"));
});
test("a redirect to the wrong page fails even when its content matches", async () => {
  const result = await verifyGrantRelease(expected, async () => page("https://www.innovatinghighered.com/innovation-grants"));
  assert.equal(result.success, false);
  assert.ok(result.results[0].failures.includes("Unexpected final destination after redirect"));
  assert.ok(result.results[2].failures.includes("Unexpected final destination after redirect"));
});
test("recent rendered browser evidence verifies client-rendered pages, with live HTTP checks", async () => {
  const receipt = { pages: ["/", "/innovation-grants", "/innovation-grants/directory"].map(route => ({ route, url: new URL(route, "https://www.innovatinghighered.com").href, capturedAt: new Date().toISOString(), visible: true, html: markupFor(route) })) };
  const shell = url => Object.defineProperty(new Response("<html><body></body></html>"), "url", { value: String(url) });
  assert.equal((await verifyGrantRelease(expected, shell, receipt)).success, true);
  receipt.pages[1].capturedAt = "2026-01-01T00:00:00Z";
  assert.equal((await verifyGrantRelease(expected, shell, receipt)).success, false);
});
test("browser evidence cannot substitute another host, missing page, or hidden dates", async () => {
  for (const change of [p => { p.url = "https://preview.example.com/"; }, p => { p.visible = false; }]) {
    const receipt = { pages: ["/", "/innovation-grants", "/innovation-grants/directory"].map(route => ({ route, url: new URL(route, "https://www.innovatinghighered.com").href, capturedAt: new Date().toISOString(), visible: true, html })) };
    change(receipt.pages[0]);
    const result = await verifyGrantRelease(expected, async url => page(url), receipt);
    assert.equal(result.success, false);
    assert.ok(result.results[0].failures.includes("Missing, stale, hidden, or wrong-destination browser evidence"));
  }
  assert.equal((await verifyGrantRelease(expected, async url => page(url), { pages: [] })).success, false);
});
