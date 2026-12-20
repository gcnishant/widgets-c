// Offline smoke test for the repository's widget contract. This is NOT a native renderer
// or a security sandbox. Run only reviewed source; CI uses an unprivileged job.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const fixtures = require("./runtime_fixtures.js");

const ROOT = process.env.WIDGET_TEST_ROOT || path.resolve(__dirname, "../..");
const readJSON = file => JSON.parse(fs.readFileSync(file, "utf8"));
const policy = readJSON(path.join(ROOT, ".github/widget-checks.json"));
const folders = fs.readdirSync(path.join(ROOT, "widgets"), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
const primitives = "Text VStack HStack ZStack Spacer Icon Button Link Gauge Dots Path Capsule Circle Rectangle RoundedRectangle Ellipse Grid GridRow Chart List Header Group Progress".split(" ");
const sizes = { small: [162, 162], medium: [342, 162], large: [342, 354], extraLarge: [720, 354], extraWide: [720, 180],
  circular: [76, 76], rectangular: [160, 76], inline: [160, 22] };
const families = ["small", "medium", "large", "extraLarge", "extraWide"];
const cases = [
  ["2026-12-19T20:00:00-05:00", "America/New_York", "en-US"],
  ["2027-01-01T00:01:00-05:00", "America/New_York", "en-US"],
  ["2027-03-14T03:01:00-04:00", "America/New_York", "en-US"],
  ["2028-02-29T23:59:00+05:45", "Asia/Kathmandu", "en-GB"],
];
const clone = value => JSON.parse(JSON.stringify(value));
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const counts = { widgets: 0, renders: 0, loads: 0, actions: 0, timelines: 0, controls: 0, relevance: 0, boundedTraversals: 0 };
const tabletWarnings = new Set();
const now = Date.parse(cases[0][0]);

// JSON state must survive a persistence round trip. Undefined object properties behave
// like omitted properties; non-finite numbers, undefined array entries and cycles do not.
function persisted(value) {
  assert.ok(object(value), "state must be an object");
  const json = JSON.stringify(value, function (key, item) {
    if (typeof item === "number") assert.ok(Number.isFinite(item), "non-finite state number: " + key);
    assert.ok(!["function", "symbol", "bigint"].includes(typeof item), "non-JSON state value: " + key);
    if (Array.isArray(this)) assert.notEqual(item, undefined, "undefined array entry");
    return item;
  });
  assert.ok(typeof json === "string", "state must serialize");
  return JSON.parse(json);
}

function networkFixture(host) {
  const start = Math.floor(now / 3600000) * 3600;
  const time = Array.from({ length: 120 }, (_, i) => start + i * 3600);
  if (host === "github.com") return { ok: true, text: async () =>
    '<td id="a" data-date="2026-12-19" data-level="1"></td><tool-tip for="a">3 contributions today</tool-tip>' };
  if (host === "api.open-meteo.com") return { ok: true, json: async () => ({
    hourly: { time, precipitation_probability: time.map(() => 75), precipitation: time.map(() => 1),
      snowfall: time.map(() => 0), weather_code: time.map(() => 61) } }) };
  if (host === "air-quality-api.open-meteo.com") return { ok: true, json: async () => ({
    timezone: "America/New_York", current: { time: now / 1000, us_aqi: 30, pm2_5: 6 },
    hourly: { time, us_aqi: time.map(() => 30) } }) };
  throw Error("No network fixture for " + host);
}

function harness(folder, manifest, source) {
  let data = null, offline = false;
  const violations = [];
  const box = {
    storage: { get: (key, fallback) => key === "data" && data !== null ? clone(data) : fallback },
    location: { current: async () => {
      if (!manifest.location || !policy.location.includes(folder)) {
        violations.push("undeclared location request"); throw Error("Location not allowed");
      }
      if (offline) throw Error("Location unavailable");
      return { latitude: 40.7128, longitude: -74.006, accuracy: 10 };
    } },
    fetch: async url => {
      let parsed;
      try { parsed = new URL(url); }
      catch (error) { violations.push("invalid request URL"); throw error; }
      if (parsed.protocol !== "https:" || !manifest.hosts.includes(parsed.hostname) ||
          !policy.hosts[folder]?.includes(parsed.hostname) || !policy.may_fetch.includes(folder)) {
        violations.push("undeclared request: " + parsed.hostname); throw Error("Network not allowed");
      }
      if (policy.link_only_hosts?.[folder]?.includes(parsed.hostname)) {
        violations.push("fetch to link-only host: " + parsed.hostname); throw Error("Link-only host");
      }
      if (offline) throw Error("Simulated disconnect");
      return networkFixture(parsed.hostname);
    },
  };
  for (const kind of primitives) box[kind] = (...args) => ({ kind, args });
  vm.createContext(box, { codeGeneration: { strings: false, wasm: false } });
  // Seed randomness to make actions reproducible; no host randomness or current time.
  vm.runInContext("let smokeSeed = 7; Math.random = () => (smokeSeed = smokeSeed * 16807 % 2147483647) / 2147483647;", box);
  new vm.Script(source, { filename: folder + "/widget.js" }).runInContext(box, { timeout: 2000 });
  const w = box.widget;
  assert.ok(object(w), "widget must be an object");
  assert.equal(typeof w.render, "function", "render is required");
  if ("refreshMinutes" in w) assert.ok(Number.isFinite(w.refreshMinutes) && w.refreshMinutes > 0, "invalid refreshMinutes");
  for (const update of manifest.updates || []) if (update.kind === "poll")
    assert.equal(w.refreshMinutes, update.minutes, "poll interval differs from manifest");
  for (const name of ["load", "extraWide", "timeline", "control", "relevantNow"])
    if (name in w) assert.equal(typeof w[name], "function", name + " must be a function");
  for (const name of ["actions", "lockScreen"]) if (name in w) {
    assert.ok(object(w[name]), name + " must be an object");
    for (const [key, fn] of Object.entries(w[name])) assert.equal(typeof fn, "function", name + "." + key);
  }
  function call(fn, ctx, args) {
    box.smokeFn = fn; box.smokeCtx = ctx; box.smokeArgs = args;
    return vm.runInContext("smokeFn(smokeCtx, smokeArgs)", box, { timeout: 2000 });
  }
  // Async calls have a deadline; the CI job also has a hard timeout.
  async function invoke(fn, ctx, args) {
    let timer;
    try {
      return await Promise.race([call(fn, ctx, args), new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error("Async callback timed out")), 3000);
      })]);
    } finally { clearTimeout(timer); }
  }
  return { w, manifest, call, invoke, violations, setData: value => { data = value; }, setOffline: value => { offline = value; } };
}

function context(family, state, c = cases[0]) {
  const [date, timeZone, locale] = c, [width, height] = sizes[family];
  return { state: clone(state), now: Date.parse(date), family, width, height, locale, timeZone,
    units: { hours: locale === "en-US" ? 12 : 24, system: locale === "en-US" ? "us" : "metric" }, loadError: null };
}

function inspectTree(tree, w, family, folder, manifest, buttons) {
  assert.ok(object(tree) && primitives.includes(tree.kind), "render must return a known primitive");
  function visit(node, ancestors = new Set()) {
    if (node === null || typeof node !== "object") return;
    assert.ok(!ancestors.has(node), "cyclic render tree");
    ancestors.add(node);
    if (node.kind === "Link") {
      const url = new URL(node.args[0]);
      assert.ok(url.protocol === "https:" && manifest.hosts.includes(url.hostname) &&
        policy.hosts[folder]?.includes(url.hostname), "undeclared link host: " + url.hostname);
    }
    if (node.kind === "Button") {
      const props = node.args?.[0];
      assert.ok(object(props), "missing button properties");
      assert.ok(typeof props.action === "string" && Object.hasOwn(w.actions || {}, props.action), "unknown button action: " + props.action);
      if (!props.hidden && !props.disabled) buttons.push({ family, action: props.action, args: props.args });
    }
    for (const [key, value] of Object.entries(node)) {
      if (typeof value === "number") {
        assert.ok(Number.isFinite(value), "non-finite render property: " + key);
        if (value < 0 && ["width", "height", "minWidth", "minHeight"].includes(key)) {
          // Tablet dimensions are deliberately synthetic; keep them visible, not certified.
          if (family === "extraWide" || family === "extraLarge") tabletWarnings.add(folder + "/" + family + ": negative " + key);
          else assert.fail("negative " + key + ": " + value);
        }
      }
      visit(value, ancestors);
    }
    ancestors.delete(node);
  }
  visit(tree);
}

function render(h, state, folder, c, caseName, loadError = null) {
  const { w, call } = h, buttons = [];
  function run(family, fn) {
    const ctx = context(family, state, c);
    ctx.loadError = loadError;
    try {
      inspectTree(call(fn, ctx), w, family, folder, h.manifest, buttons);
      assert.deepEqual(persisted(ctx.state), state, "render mutated persisted state");
      counts.renders++;
    } catch (error) { throw Error(caseName + "/" + family + ": " + error.message, { cause: error }); }
  }
  for (const family of families) run(family, family === "extraWide" && w.extraWide ? w.extraWide : w.render);
  for (const [family, fn] of Object.entries(w.lockScreen || {})) {
    assert.ok(["circular", "rectangular", "inline"].includes(family), "unknown lock screen family: " + family);
    run(family, fn);
  }
  const ctx = context("medium", state, c);
  ctx.loadError = loadError;
  if (w.timeline) {
    const points = call(w.timeline, ctx);
    assert.ok(Array.isArray(points), "timeline must return an array");
    for (const point of points) {
      assert.ok(object(point) && Number.isFinite(point.at) && point.at > ctx.now, "invalid/past timeline timestamp");
      persisted(point.state);
    }
    counts.timelines++;
  }
  if (w.control) {
    const control = call(w.control, ctx);
    assert.ok(object(control) && typeof control.title === "string", "invalid control");
    assert.ok(typeof control.action === "string" && Object.hasOwn(w.actions || {}, control.action), "unknown control action");
    buttons.push({ family: "medium", action: control.action, args: control.args });
    counts.controls++;
  }
  if (w.relevantNow) {
    assert.equal(typeof call(w.relevantNow, ctx), "boolean", "relevantNow must return a boolean");
    counts.relevance++;
  }
  assert.deepEqual(persisted(ctx.state), state, "timeline/control/relevance mutated persisted state");
  return buttons;
}

async function exerciseActions(h, states, folder) {
  const seen = new Set();
  // Bounded traversal, following newly exposed buttons and preserving the originating family.
  let frontier = states;
  for (let depth = 0; depth < 2 && frontier.length; depth++) {
    const next = [];
    for (const { state, scenario } of frontier) {
      for (const button of render(h, state, folder, cases[0], scenario + "/actions")) {
        const { family, action, args } = button;
        const key = JSON.stringify([scenario, family, action, args]);
        if (seen.has(key)) continue;
        seen.add(key);
        if (seen.size > 160) { counts.boundedTraversals++; return; }
        const ctx = context(family, state);
        try {
          await h.invoke(h.w.actions[action], ctx, args);
          const result = persisted(ctx.state);
          counts.actions++;
          render(h, result, folder, cases[0], scenario + "/after-" + action);
          if (next.length < 20) next.push({ state: result, scenario });
        } catch (error) { throw Error(scenario + "/" + family + "/" + action + ": " + error.message, { cause: error }); }
      }
    }
    frontier = next;
  }
}

test("contract rejects non-serializable state and cyclic state", () => {
  assert.throws(() => persisted({ bad: Infinity }), /non-finite/);
  assert.throws(() => persisted({ bad: [undefined] }), /undefined array/);
  const cyclic = {}; cyclic.self = cyclic;
  assert.throws(() => persisted(cyclic), /circular/i);
});

test("contract rejects missing render and malformed callbacks", () => {
  const manifest = { hosts: [], location: false };
  assert.throws(() => harness("test", manifest, "widget = { initialState: {} };"), /render is required/);
  assert.throws(() => harness("test", manifest, "widget = { render() {}, actions: { add: 1 } };"), /actions.add/);
});

test("contract rejects invalid geometry, primitives and action references", () => {
  const check = tree => inspectTree(tree, { actions: {} }, "small", "test", { hosts: [] }, []);
  assert.throws(() => check(null), /known primitive/);
  assert.throws(() => check({ kind: "Text", args: ["test", { width: -5 }] }), /negative width/);
  assert.throws(() => check({ kind: "Text", args: ["test", { height: NaN }] }), /non-finite/);
  assert.throws(() => check({ kind: "Button", args: [{ action: "absent" }] }), /unknown button action/);
});

test("contract records undeclared requests even when widget catches the error", async () => {
  const h = harness("test", { hosts: [], location: false }, `widget = {
    initialState: {}, render() { return Text("test"); },
    async load() { try { await fetch("https://example.com"); } catch {} }
  };`);
  await h.invoke(h.w.load, context("small", {}));
  assert.equal(h.violations.length, 1);
  assert.match(h.violations[0], /undeclared request/);
});

test("contract records a fetch to an attribution-only host even if its error is caught", async () => {
  const folder = "002-umbrella-today";
  const manifest = readJSON(path.join(ROOT, "widgets", folder, "widget.json"));
  const h = harness(folder, manifest, `widget = {
    initialState: {}, refreshMinutes: 60, render() { return Link("https://open-meteo.com/en/licence", Text("Open-Meteo")); },
    async load() { try { await fetch("https://open-meteo.com/en/licence"); } catch {} }
  };`);
  inspectTree(h.call(h.w.render, context("small", {})), h.w, "small", folder, manifest, []);
  await h.invoke(h.w.load, context("small", {}));
  assert.deepEqual(h.violations, ["fetch to link-only host: open-meteo.com"]);
});

test("catalog: every feed has a synthetic fixture, without orphan fixtures", () => {
  assert.ok(folders.length > 0, "empty widget catalog");
  const feeds = folders.filter(folder => readJSON(path.join(ROOT, "widgets", folder, "widget.json")).feed === true);
  assert.deepEqual(Object.keys(fixtures).sort(), feeds);
});

for (const folder of folders) test(folder, { timeout: 30000 }, async () => {
  const dir = path.join(ROOT, "widgets", folder);
  const manifest = readJSON(path.join(dir, "widget.json"));
  const h = harness(folder, manifest, fs.readFileSync(path.join(dir, "widget.js"), "utf8"));
  const initial = persisted(h.w.initialState);
  for (const c of cases) render(h, initial, folder, c, "initial");
  const states = [{ state: initial, scenario: "initial" }];
  if (manifest.feed || policy.may_fetch.includes(folder)) assert.equal(typeof h.w.load, "function", "feed/poll needs load");
  if (h.w.load) {
    const scenarios = [["missing", null, true]];
    if (manifest.feed) {
      scenarios.push(["template", readJSON(path.join(dir, "data.json")), false], ["feed", fixtures[folder], false],
        ["malformed-feed", { unexpected: true }, false]);
    } else if (policy.may_fetch.includes(folder)) scenarios.push(["online", null, false]);
    else scenarios.push(["loaded", null, false]);
    for (const [scenario, data, offline] of scenarios) {
      h.setData(data); h.setOffline(offline);
      const ctx = context("medium", initial);
      const load = async () => {
        const before = persisted(ctx.state);
        try { await h.invoke(h.w.load, ctx); ctx.loadError = null; }
        catch (error) {
          // The host reports failed loads via loadError and keeps persisted data.
          // Only our simulated transport failure is expected; other exceptions fail.
          if (error.message !== "Simulated disconnect" || !policy.may_fetch.includes(folder)) throw error;
          assert.deepEqual(persisted(ctx.state), before, "failed load changed persisted state");
          ctx.loadError = error.message;
        }
        counts.loads++;
      };
      await load();
      const state = persisted(ctx.state);
      for (const c of cases) render(h, state, folder, c, scenario, ctx.loadError);
      // Check a successful load followed by an offline refresh as well.
      if (scenario === "online") {
        h.setOffline(true);
        await load();
        render(h, persisted(ctx.state), folder, cases[0], "offline-refresh", ctx.loadError);
      }
      if (scenario === "feed" || scenario === "online" || scenario === "loaded") states.push({ state, scenario });
    }
  }
  h.setOffline(false);
  await exerciseActions(h, states, folder);
  if (manifest.location) {
    h.setOffline(true);
    await exerciseActions(h, [{ state: initial, scenario: "location-unavailable" }], folder);
  }
  assert.deepEqual(h.violations, [], "runtime used undeclared permissions");
  counts.widgets++;
});

test.after(() => {
  console.log("Runtime coverage: " + JSON.stringify(counts));
  if (tabletWarnings.size) console.log("Synthetic tablet geometry (advisory): " + [...tabletWarnings].sort().join("; "));
});
