// Run after starting a production build. No messages are submitted.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const site = "http://127.0.0.1:" + (process.env.PORT || 3000);
test("public CV links serve one PDF", async () => {
  const pdf = await readFile("public/cv/Fakhri_Djamaris_CV.pdf");
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  for (const path of ["/cv", "/resume.pdf", "/cv/download"]) {
    const res = await fetch(site + path);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /application\/pdf/);
    if (path === "/cv/download")
      assert.match(res.headers.get("content-disposition"), /^attachment;/);
    assert.deepEqual(Buffer.from(await res.arrayBuffer()), pdf);
  }
});
test("both languages and all projects are present in the server response", async () => {
  const xml = await (await fetch(site + "/sitemap.xml")).text();
  const links = Array.from(
    xml.matchAll(/<loc>([^<]+)<\/loc>/g),
    (m) => new URL(m[1]).pathname,
  );
  assert.equal(new Set(links).size, 24);
  for (const path of links) {
    const res = await fetch(site + path);
    assert.equal(res.status, 200, path);
    const html = await res.text();
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, path);
    if (path.endsWith("/projects"))
      assert.equal((html.match(/class="project-choice"/g) || []).length, 10);
    if (path === "/id" || path === "/en") {
      assert.match(html, /href="\/cv"/);
      assert.match(html, /action="\/api\/contact"/);
    }
  }
  for (const path of [
    "/id/projects/missing",
    "/xx",
    "/cv/Fakhri%20Djamaris_CV_MASTER.pdf",
    "/cv/Fakhri%20Djamaris_CV_MASTER.docx",
  ])
    assert.equal((await fetch(site + path)).status, 404);
});
