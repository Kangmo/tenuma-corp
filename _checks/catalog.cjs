// Run with a local preview server and Playwright available to Node.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const baseURL = process.argv[2] || "http://127.0.0.1:8384/";
const products = ["index.html", "tenuma-dbms.html", "tenuma-cloud.html", "termstudio.html"];
const clientTerms = [
  "C",
  "C++",
  "ODBC",
  "Java",
  "JDBC",
  "R2DBC",
  "Python",
  "JavaScript",
  "TypeScript",
  "C#",
  ".NET",
  "Dart",
  "Rust",
  "Ruby",
  "Swift",
  "Go",
  "PHP",
];
const deploymentLinks = [
  ["Agentpla", "https://agentpla.com"],
  ["Mugosu", "https://mugosu.com"],
  ["Tenuma Cloud", "tenuma-cloud.html"],
];
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const connectorURL = new URL("tenuma-dbms.html#connectors", baseURL).href;
    const stylesheets = new Set();
    const ids = {},
      links = [];
    for (const file of products) {
      const r = await page.goto(file);
      assert.equal(r.status(), 200, file);
      assert.equal(await page.locator("h1").count(), 1);
      const css = new URL(await page.locator('link[rel="stylesheet"]').getAttribute("href"), baseURL);
      assert(css.searchParams.get("v"), "Missing stylesheet revision in " + file);
      stylesheets.add(css.href);
      const database = file === "tenuma-dbms.html";
      assert.equal(await page.locator(".driver-grid").count(), 0, file + " driver lists");
      const connectorLinks = await page
        .locator('a[href$="#connectors"]')
        .evaluateAll((els) => els.map((el) => el.href));
      assert(
        connectorLinks.length && connectorLinks.every((href) => href === connectorURL),
        file + " connector links",
      );
      if (database || file === "index.html") {
        const compatibility = database ? "#connectors" : ".product-db";
        assert.equal(await page.locator(compatibility + " :is(table, dl)").count(), 0);
        assert.deepEqual(await page.locator(compatibility + " .transports li").allInnerTexts(), [
          "TCP/IP",
          "Unix sockets",
          "Shared memory",
        ]);
        const summary = await page.locator(compatibility + " .transports + p").innerText();
        // The dot in .NET is part of the platform name.
        assert.deepEqual(summary.match(/[.?!](?=\s|$)/g), ["."]);
        const terms = new Set(summary.replace(/\.$/, "").split(/[\s,()]+/));
        for (const term of clientTerms) assert(terms.has(term), file + " " + term);
        assert(
          await page.locator(".customers").evaluate((section) => {
            const connectors = document.getElementById("connectors");
            return Boolean(connectors?.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING);
          }),
          file + " compatibility before deployments",
        );
        if (database) assert.equal(await page.locator("#connectors + .customers").count(), 1);
        assert.deepEqual(
          await page
            .locator(".customer-list a")
            .evaluateAll((anchors) =>
              anchors.map((anchor) => [anchor.querySelector("strong").innerText, anchor.getAttribute("href")]),
            ),
          deploymentLinks,
        );
        const labels = await page
          .locator("[aria-label], [alt]")
          .evaluateAll((elements) =>
            elements.map((el) => [el.getAttribute("aria-label"), el.getAttribute("alt")].join(" ")),
          );
        assert.doesNotMatch(
          [await page.locator("body").innerText(), ...labels].join(" "),
          /(?:checks?|tests?)\s+passed|\b4[23]\s*(?:of|\/)\s*4[23]\b/i,
        );
        assert.equal(
          await page
            .locator('[href*="tenuma-connectors.jpg"], [src*="tenuma-connectors.jpg"], .test-report')
            .count(),
          0,
        );
        if (file === "index.html") {
          assert.deepEqual(
            await page
              .locator("main > .product")
              .evaluateAll((sections) =>
                sections.map((section) => [
                  section.querySelector(".product-index").innerText,
                  section.querySelector("h2").innerText,
                ]),
              ),
            [
              ["01 / DATA PLATFORM", "Tenuma DBMS"],
              ["02 / CLOUD PLATFORM", "Tenuma Cloud"],
              ["03 / DEVELOPER TOOLS", "TermStudio"],
            ],
          );
          assert.equal(
            await page.locator('.price-card:has(a[href="termstudio.html"]) .price-top span').innerText(),
            "03 / DEVELOPER TOOLS",
          );
          assert.equal(
            await page.locator(".hero-art span").evaluate((el) => getComputedStyle(el, "::before").content),
            "none",
          );
        }
      }
      if (database || file === "index.html") {
        assert.equal(
          await page.locator('#use-cases article:nth-child(2):has(a[href="tenuma-cloud.html"]) span').innerText(),
          "02 / CLOUD",
        );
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
    assert.equal(stylesheets.size, 1, "Shared stylesheet must have the same URL on all pages");
    for (const link of new Set(links)) {
      const url = new URL(link);
      if (url.origin !== new URL(baseURL).origin) continue;
      const file = url.pathname.slice(1) || "index.html";
      if (url.hash) assert(ids[file]?.has(url.hash.slice(1)), link);
      if (!ids[file]) assert((await page.request.get(link)).ok(), link);
    }
    await page.goto("index.html");
    await page.getByRole("link", { name: "View client connectors", exact: true }).press("Enter");
    await page.waitForURL(connectorURL);
    assert(await page.locator("#connectors:target").isVisible());
    await page.goto("index.html");
    assert.doesNotMatch(await page.locator(".product-cloud").innerText(), /edge functions|multi-region/i);
    await page.getByRole("link", { name: "Explore Tenuma Cloud", exact: true }).click();
    assert(page.url().includes("tenuma-cloud.html"));
    const services = [
      "Database",
      "REST API",
      "Authentication",
      "Real-time updates",
      "File storage",
      "Server-side functions",
    ];
    await page.getByRole("link", { name: "Explore features" }).click();
    assert.equal(new URL(page.url()).hash, "#features");
    assert.deepEqual(await page.locator("#features h3:visible").allTextContents(), services);
    assert.equal(await page.locator("#features article p:visible").count(), services.length);
    assert.equal(await page.locator("details, input, #workflow").count(), 0);
    // The CDN can add an external analytics beacon to the published HTML.
    const localScripts = await page.locator("script[src]").evaluateAll((nodes) =>
      nodes
        .map((node) => new URL(node.src))
        .filter((url) => url.origin === location.origin)
        .map((url) => url.pathname),
    );
    assert.deepEqual(localScripts, []);
    assert.doesNotMatch(await page.locator("#features").innerText(), /in memory|global edge|multi-region/i);
    const overview = [
      await page.title(),
      await page.locator('meta[name="description"]').getAttribute("content"),
      await page.locator("main").innerText(),
    ].join(" ");
    assert.doesNotMatch(
      overview,
      /edge functions|feature catalog|vector search|disaster recovery|queued job|available now|sign up now/i,
    );
    await page.locator('.cloud-hero a[href="tenuma-dbms.html"]').press("Enter");
    await page.waitForURL("**/tenuma-dbms.html");
    const basic = await browser.newPage({
      baseURL,
      javaScriptEnabled: false,
      viewport: { width: 320, height: 800 },
    });
    await basic.goto("tenuma-cloud.html");
    await basic.getByRole("link", { name: "Explore features" }).click();
    assert.deepEqual(await basic.locator("#features h3:visible").allTextContents(), services);
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      baseURL,
      products.length,
      "pages, 6 widths,",
      new Set(links).size,
      "destinations,",
      services.length,
      "core features",
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
