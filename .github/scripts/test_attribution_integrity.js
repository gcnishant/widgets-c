// Offline checks for user-tapped source links and standalone license notices.
// The mock verifies the returned tree, not native rendering or link-opening behavior.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ROOT = process.env.WIDGET_TEST_ROOT || path.resolve(__dirname, "../..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const policy = JSON.parse(read(".github/widget-checks.json"));
const clone = x => JSON.parse(JSON.stringify(x));
const NOW = Date.parse("2026-12-19T12:30:00-05:00");
const start = Math.floor(NOW / 3600000) * 3600 - 24 * 3600, n = 150;
const times = Array.from({ length: n }, (_, i) => start + i * 3600);
const fixtures = [
  { folder: "002-umbrella-today", api: "api.open-meteo.com", source: "https://open-meteo.com/en/licence",
    response: { hourly: { time: times, precipitation_probability: times.map(() => 75), precipitation: times.map(() => 1),
      snowfall: times.map(() => 0), weather_code: times.map(() => 61) } }, cams: false },
  { folder: "003-air-check", api: "air-quality-api.open-meteo.com", source: "https://open-meteo.com/en/docs/air-quality-api",
    response: { timezone: "America/New_York", current: { time: Math.floor(NOW / 3600000) * 3600, us_aqi: 30, grass_pollen: 4, pm2_5: 6 },
      hourly: { time: times, us_aqi: times.map(() => 30) } }, cams: true },
];
const sizes = { small: [162,162], medium: [342,162], large: [342,354], extraLarge: [720,354], extraWide: [720,180],
  circular: [76,76], rectangular: [160,76], inline: [160,22] };
const home = ["small", "medium", "large", "extraLarge", "extraWide"];
const lock = ["circular", "rectangular", "inline"];
function visit(tree, kind) {
  if (!tree || typeof tree !== "object") return [];
  return [...(tree.kind === kind ? [tree] : []), ...Object.values(tree).flatMap(v => visit(v, kind))];
}
function loadWidget(folder, fetch) {
  const box = { fetch };
  for (const kind of "Text VStack HStack ZStack Spacer Icon Button Link Gauge Dots Path Capsule Circle Rectangle RoundedRectangle Ellipse Grid GridRow Chart List Header Group Progress".split(" "))
    box[kind] = (...args) => ({ kind, args });
  vm.createContext(box, { codeGeneration: { strings: false, wasm: false } });
  vm.runInContext(read("widgets/" + folder + "/widget.js"), box);
  return box;
}
for (const fixture of fixtures) {
  test(fixture.folder + " links source attribution in every surface without fetching the credit page", async () => {
    const { folder, api, source, response, cams } = fixture;
    const manifest = JSON.parse(read("widgets/" + folder + "/widget.json"));
    assert.deepEqual(manifest.hosts.slice().sort(), [api, "open-meteo.com"].sort());
    assert.deepEqual(policy.hosts[folder].slice().sort(), manifest.hosts.slice().sort());
    assert.deepEqual(policy.link_only_hosts[folder], ["open-meteo.com"]);
    assert.equal(manifest.location, false);
    assert.equal(manifest.connector, null);
    const requests = [];
    const box = loadWidget(folder, async url => {
      requests.push(new URL(url).hostname);
      assert.equal(new URL(url).hostname, api, "the credit page must never be fetched");
      return { ok: true, json: async () => response };
    });
    const w = box.widget;
    const context = (family, state, now, loadError = null) => {
      const [width, height] = sizes[family];
      return { state: clone(state), now, family, width, height, locale: "en-US", timeZone: "America/New_York",
        units: { hours: 12, system: "us" }, loadError };
    };
    const check = (state, now, loadError = null) => {
      const count = requests.length;
      for (const family of [...home, ...lock]) {
        const ctx = context(family, state, now, loadError);
        const tree = lock.includes(family) ? w.lockScreen[family](ctx) :
          family === "extraWide" ? w.extraWide(ctx) : w.render(ctx);
        const links = visit(tree, "Link");
        assert.equal(links.length, 1, family + ": one source link");
        assert.equal(links[0].args[0], source, family + ": exact public attribution URL");
        const text = visit(links[0], "Text").map(node => node.args[0]).join(" ");
        assert.match(text, /Open-Meteo/, family);
        if (cams) assert.match(text, /CAMS/, family);
        if (home.includes(family)) assert.match(text, /CC BY 4\.0/, family);
        assert.deepEqual(ctx.state, state, family + ": render must not change state");
      }
      assert.equal(requests.length, count, "render must not fetch a source page");
    };
    // No data, valid data, and stale data all retain the same attribution.
    check(clone(w.initialState), NOW);
    const ctx = context("medium", w.initialState, NOW);
    await w.load(ctx);
    assert.equal(requests.length, 1);
    assert.equal(vm.runInContext(cams ? "nowAqi" : "derive", box)(ctx) != null, true, "fixture must load actual forecast data");
    check(clone(ctx.state), NOW);
    check(clone(ctx.state), NOW + 7 * 3600000, "offline");
    await w.actions.refresh(ctx);
    assert.deepEqual(requests, [api, api], "refresh must still use only the original API host");
  });
}
test("all six replacement quotations retain the verified translator, section, and count", () => {
  const box = loadWidget("041-quote-of-the-day");
  const quotes = clone(vm.runInContext("QUOTES", box));
  assert.equal(quotes.length, 121);
  assert.equal(new Set(quotes.map(q => q.t)).size, 121);
  const seneca = quotes.filter(q => q.a === "Seneca"), aristotle = quotes.filter(q => q.a === "Aristotle");
  assert.equal(seneca.length, 5);
  assert.equal(aristotle.length, 1);
  assert.ok(seneca.every(q => q.tr === "Aubrey Stewart"));
  assert.deepEqual(seneca.map(q => q.w), ["On the Shortness of Life, II", "On Anger, II.29", "On the Shortness of Life, IX", "On Benefits, VI.41", "On Benefits, IV.13"]);
  assert.equal(aristotle[0].tr, "D. P. Chase");
  assert.equal(aristotle[0].w, "Nicomachean Ethics, I.7");
  for (const q of [...seneca, ...aristotle]) assert.ok(vm.runInContext("linesOf", box)(q.t, 13, 122) <= 5, "replacement must fit the existing small-layout estimate");
  const cycle = clone(vm.runInContext("Array.from({length:N}, (_,i) => pickOf(dayAt(2026,12,19), i).t)", box));
  assert.equal(new Set(cycle).size, 121, "Another still visits every quotation exactly once");
});
test("standalone Nepali Date source retains all three complete license texts", () => {
  const source = read("widgets/092-nepali-date/widget.js");
  for (const file of ["LICENSE", "docs/licenses/bikram-sambat-Apache-2.0.txt", "docs/licenses/npdatetime-MIT.txt"])
    assert.ok(source.includes(read(file).trimEnd()), file + " must accompany the standalone source");
  const table = clone(vm.runInContext("BS", loadWidget("092-nepali-date")));
  assert.equal(Object.keys(table).length, 21);
  assert.ok(Object.values(table).every(months => months.length === 12));
});
