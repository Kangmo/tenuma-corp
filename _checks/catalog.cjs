// Run with a local preview server and Playwright available to Node.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const baseURL = process.argv[2] || "http://127.0.0.1:8384/";
const products = ["index.html", "tenuma-dbms.html", "tenuma-cloud.html", "termstudio.html"];
const pairs = [
  ["C", "libpq"],
  ["C++", "libpqxx"],
  ["ODBC", "psqlODBC · ANSI and Unicode"],
  ["Java / JDBC", "pgJDBC"],
  ["Java / R2DBC", "R2DBC PostgreSQL"],
  ["Python", "Psycopg"],
  ["JavaScript / TypeScript", "node-postgres · JS and native"],
  ["C# / .NET", "Npgsql"],
  ["Dart", "postgres"],
  ["Rust", "SQLx"],
  ["Ruby", "pg"],
  ["Swift", "PostgresNIO"],
  ["Go", "pgx"],
  ["PHP", "ext/pgsql and PDO_PGSQL"],
];
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const ids = {},
      links = [];
    for (const file of products) {
      const r = await page.goto(file);
      assert.equal(r.status(), 200, file);
      assert.equal(await page.locator("h1").count(), 1);
      if (products.indexOf(file) < 2) {
        const pairsOnPage = await page
          .locator("#connectors dl div")
          .evaluateAll((rows) =>
            rows.map((row) => [
              row.querySelector("dt").textContent.trim(),
              row.querySelector("dd").textContent.trim(),
            ]),
          );
        assert.deepEqual(pairsOnPage, pairs);
        const content = await page.locator("#connectors").innerText();
        for (const label of ["TCP/IP", "Unix sockets", "Shared memory", "42 of 42", "Linux x86-64"])
          assert(content.includes(label), label);
        assert.equal(await page.locator('#connectors a[href="assets/tenuma-connectors.jpg"]').count(), 1);
      }
      assert(await page.locator('nav a[href="tenuma-cloud.html"]').count());
      assert(await page.locator('nav a[href="termstudio.html"]').count());
      const anchors = await page.locator("[id]").evaluateAll((els) => els.map((el) => el.id));
      ids[file] = new Set(anchors);
      assert.equal(anchors.length, ids[file].size);
      links.push(
        ...(await page
          .locator("a[href],img[src],link[href],script[src]")
          .evaluateAll((els) => els.map((el) => el.href || el.src))),
      );
      for (const width of [320, 390, 768, 820, 1024, 1440]) {
        await page.setViewportSize({ width, height: 880 });
        assert(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          file + " overflow at " + width,
        );
      }
    }
    for (const link of new Set(links)) {
      const url = new URL(link);
      if (url.origin !== new URL(baseURL).origin) continue;
      const file = url.pathname.slice(1) || "index.html";
      if (url.hash) assert(ids[file]?.has(url.hash.slice(1)), link);
      if (!ids[file]) assert((await page.request.get(link)).ok(), link);
    }
    await page.goto("index.html");
    await page.getByRole("link", { name: "Explore Tenuma Cloud", exact: true }).click();
    assert(page.url().includes("tenuma-cloud.html"));
    const groups = page.locator("#features details");
    assert.equal(await groups.count(), 9);
    assert.equal(await groups.locator("dt").count(), 95);
    const search = page.getByRole("searchbox");
    for (const query of [
      "row level security",
      "row-level security",
      "  identity    provider ",
      "Realtime",
      "S3",
      "SSO",
      "RAG",
      "Web3",
    ]) {
      await search.fill(query);
      assert((await page.locator("#features dt:visible").count()) > 0, query);
    }
    await search.fill("sAmL");
    assert.equal(await page.locator("#features details:visible").count(), 1);
    assert(await page.getByText(/SAML/).first().isVisible());
    await search.fill("unmatched987");
    assert.equal(await page.locator("#features details:visible").count(), 0);
    await page.getByRole("button", { name: "Clear search" }).click();
    assert.equal(await page.locator("#features details[open]").count(), 1);
    await page.getByRole("button", { name: "Expand all" }).click();
    assert.equal(await page.locator("#features details[open]").count(), await groups.count());
    await page.getByRole("button", { name: "Collapse all" }).click();
    assert.equal(await page.locator("#features details[open]").count(), 0);
    await groups.first().locator("summary").press("Enter");
    assert(await groups.first().locator("dt").first().isVisible());
    const basic = await browser.newPage({ baseURL, javaScriptEnabled: false });
    await basic.goto("tenuma-cloud.html");
    assert(!(await basic.getByRole("searchbox").isVisible()));
    const last = basic.locator("#features details").last();
    await last.locator("summary").click();
    assert(await last.locator("dt").first().isVisible());
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      baseURL,
      products.length,
      "pages, 6 widths,",
      new Set(links).size,
      "destinations,",
      await groups.count(),
      "feature groups,",
      await groups.locator("dt").count(),
      "features",
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
