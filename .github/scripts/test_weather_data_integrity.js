// Deterministic tests for missing/stale weather data. All responses are synthetic.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ROOT = process.env.WIDGET_TEST_ROOT || path.resolve(__dirname, "../..");
const H = 3600000, NOW = Date.parse("2026-12-19T12:30:00-05:00");
const clone = value => JSON.parse(JSON.stringify(value));
function harness(folder, response, now = NOW, zone = "America/New_York") {
  let fail = false;
  const box = { fetch: async () => { if (fail) throw Error("Offline"); return { ok: true, json: async () => response }; } };
  for (const k of "Text VStack HStack ZStack Spacer Icon Button Link Gauge Dots Path Capsule Circle Rectangle RoundedRectangle Ellipse Grid GridRow Chart List Header Group Progress".split(" ")) box[k] = (...args) => ({ k, args });
  vm.createContext(box);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "widgets", folder, "widget.js"), "utf8"), box);
  const widget = box.widget, ctx = { state: clone(widget.initialState), now, timeZone: zone, locale: "en-US", units: { hours: 12, system: "us" }, width: 342, height: 162, family: "medium" };
  box.ctx = ctx;
  function strings(tree) {
    const result = [];
    function walk(v) { if (!v || typeof v !== "object") return; if (v.k === "Text") result.push(String(v.args[0])); Object.values(v).forEach(walk); }
    walk(tree); return result;
  }
  return { widget, ctx, load: () => widget.load(ctx), offline: () => { fail = true; }, online: () => { fail = false; }, run: expr => clone(vm.runInContext(expr, box)),
    texts: () => strings(widget.render(ctx)), lockTexts: () => Object.values(widget.lockScreen).flatMap(fn => strings(fn(ctx))) };
}
function forecast(now = NOW) {
  const start = Math.floor(now / H) * 3600 - 24 * 3600, n = 150;
  return { hourly: { time: Array.from({ length: n }, (_, i) => start + i * 3600),
    precipitation_probability: Array(n).fill(0), precipitation: Array(n).fill(0), snowfall: Array(n).fill(0), weather_code: Array(n).fill(0) } };
}
function weather(d, now, zone) { return harness("002-umbrella-today", d, now, zone); }
function air(d, now, zone) { return harness("003-air-check", d, now, zone); }
function airData(now = NOW) {
  const start = Math.floor(now / H) * 3600;
  return { timezone: "America/New_York", current: { time: start, us_aqi: 20, grass_pollen: 4, pm2_5: 6 },
    hourly: { time: Array.from({length:120}, (_,i) => start+i*3600), us_aqi: Array(120).fill(30) } };
}
test("complete zero-precipitation data is dry, not missing", async () => {
  const x = weather(forecast()); await x.load(); assert.equal(x.run("derive(ctx).first ?? null"), null);
  assert.equal(x.run("derive(ctx).complete"), true); assert.match(x.texts().join(" "), /Dry until midnight/);
});
test("all-null precipitation is unavailable, never dry on any surface", async () => {
  const d = forecast(); for (const k of ["precipitation_probability","precipitation","snowfall"]) d.hourly[k].fill(null);
  const x = weather(d); await x.load(); assert.equal(x.run("derive(ctx)"), null);
  assert.match(x.texts().join(" "), /Incomplete forecast/); assert.doesNotMatch(x.lockTexts().join(" "), /Dry|No umbrella/);
});
test("one missing hour cannot turn an incomplete forecast into dry", async () => {
  const d = forecast(), index = d.hourly.time.indexOf((Math.floor(NOW / H) + 2) * 3600);
  for (const a of Object.values(d.hourly)) a.splice(index, 1);
  const x = weather(d); await x.load(); assert.equal(x.run("derive(ctx)"), null);
});
test("duplicate timestamps and invalid probability/quantity invalidate coverage", async () => {
  for (const type of ["duplicate","negative","string","above100","nullSnow"]) {
    const d = forecast(), i = d.hourly.time.indexOf((Math.floor(NOW/H)+2)*3600);
    if (type === "duplicate") for (const a of Object.values(d.hourly)) a.splice(i, 0, a[i]);
    if (type === "negative") d.hourly.precipitation[i] = -1;
    if (type === "string") d.hourly.precipitation_probability[i] = "0";
    if (type === "above100") d.hourly.precipitation_probability[i] = 101;
    if (type === "nullSnow") d.hourly.snowfall[i] = null;
    const x = weather(d); await x.load(); assert.equal(x.run("derive(ctx)"), null, type);
  }
});
test("hourly precipitation describes the preceding hour and separates wet spells", async () => {
  const d = forecast(), first = (Math.floor(NOW/H)+1)*3600, i = d.hourly.time.indexOf(first);
  d.hourly.precipitation_probability[i] = 75; d.hourly.precipitation[i] = 1;
  d.hourly.precipitation_probability[i+2] = 75; d.hourly.precipitation[i+2] = 1;
  const x = weather(d); await x.load();
  assert.equal(x.run("derive(ctx).first.start"), first-3600);
  assert.equal(x.run("derive(ctx).startsNow"), true);
  assert.equal(x.run("derive(ctx).end"), first);
  assert.equal(x.run("derive(ctx).wet.length"), 2);
  assert.match(x.texts().join(" "), /Rain now, until 1 PM/);
});
test("snow is counted even when liquid equivalent and probability are small", async () => {
  const d = forecast(), i = d.hourly.time.indexOf((Math.floor(NOW/H)+1)*3600); d.hourly.snowfall[i] = 0.2;
  const x = weather(d); await x.load(); assert.equal(x.run("derive(ctx).kind"), "Snow");
});
test("weather cache expires after six hours during an outage", async () => {
  const x = weather(forecast()); await x.load(); x.offline(); await assert.rejects(x.load(), /Offline/);
  x.ctx.now += 6*H; assert.equal(x.run("derive(ctx)"), null); assert.match(x.texts().join(" "), /Forecast outdated/);
});
test("tomorrow's dry verdict starts at 6 AM, not all day", async () => {
  const now = Date.parse("2026-12-19T20:00:00-05:00"), x = weather(forecast(now),now); await x.load();
  assert.equal(x.run("derive(ctx).late"), true); assert.match(x.texts().join(" "), /Dry from 6 AM/);
});
test("missing future-day data is labelled incomplete, not dry", async () => {
  const d = forecast(), i = d.hourly.time.indexOf(Math.floor(NOW/H)*3600 + 22*3600); d.hourly.precipitation[i] = null;
  const x = weather(d); await x.load(); assert.ok(x.run("derive(ctx)")); assert.equal(x.run("derive(ctx).next[0].complete"), false);
});
test("UTC interval coverage handles both daylight-saving transitions", async () => {
  for (const [nowStr, dayStr, count] of [["2027-03-13T21:00:00-05:00","2027-03-14",23],["2027-11-06T21:00:00-04:00","2027-11-07",25]]) {
    const now = Date.parse(nowStr), x = weather(forecast(now), now); await x.load();
    const day = Date.parse(dayStr+"T00:00:00Z")/86400000;
    assert.equal(x.run("hoursOf(ctx,"+day+",0).length"), count);
    assert.equal(x.run("summary(hoursOf(ctx,"+day+",0)).complete"), true);
  }
});
test("fractional phone time zones preserve forecast minutes", async () => {
  const x = weather(forecast(), NOW, "Asia/Kathmandu"); await x.load();
  const stamp = Math.floor(NOW/H)*3600;
  assert.match(x.run("hourText("+stamp+",ctx)"), /:45 [AP]M/);
  assert.ok(x.run("derive(ctx)"));
});
test("fresh zero AQI is valid and current pollen/gases are available", async () => {
  const d = airData(); d.current.us_aqi = 0;
  const x = air(d); await x.load();
  assert.equal(x.run("nowAqi(ctx)"),0); assert.equal(x.run("pollenNow(ctx).level"),0);
  assert.equal(x.run("gasNow(ctx).pm"),6); assert.match(x.texts().join(" "), /Clean air/);
});
test("seven-day-old cached AQI cannot produce a reassuring verdict", async () => {
  const x = air(airData()); await x.load();
  x.ctx.state.a.at -= 7*24*H; x.ctx.state.a.fetchedAt -= 7*24*H;
  assert.equal(x.run("nowAqi(ctx)"),null); assert.equal(x.run("pollenNow(ctx)"),null);
  assert.match(x.texts().join(" "), /No reading/);
  assert.doesNotMatch(x.texts().concat(x.lockTexts()).join(" "), /Clean air|Fine for everyone|Pollen low|Good est\.|No worse ahead|No worse band/);
});
test("when current reading expires, only covering fresh hourly AQI may be used", async () => {
  const x = air(airData()); await x.load(); x.ctx.now += H;
  assert.equal(x.run("nowAqi(ctx)"),30); assert.equal(x.run("pollenNow(ctx)"),null);
  assert.deepEqual(x.run("gasNow(ctx)"),{}); assert.match(x.texts().join(" "), /Hourly forecast/);
  assert.match(x.lockTexts().join(" "), /forecast|est\./i);
  x.ctx.state.a.hours = x.ctx.state.a.hours.filter(h => h[0] > x.ctx.now);
  assert.equal(x.run("nowAqi(ctx)"),null);
});
test("fresh cache cannot present invalid current timestamps or readings", async () => {
  for (const invalid of [null, 0, -1, "1234", Math.floor(NOW/1000)+3600]) {
    const d = airData(); d.current.time = invalid; d.hourly.us_aqi.fill(null);
    const x = air(d);
    if (invalid === Math.floor(NOW/1000)+3600) { await x.load(); assert.equal(x.run("nowAqi(ctx)"),null); }
    else await assert.rejects(x.load(), /No valid air reading/);
  }
  const d = airData(); d.current.us_aqi = "0";
  const x = air(d); await x.load(); assert.equal(x.run("nowAqi(ctx)"),30); assert.equal(x.run("hasCurrentAQI(ctx)"),false);
});
test("stale cache with future hourly values is not used after reload failure", async () => {
  const x = air(airData()); await x.load(); x.offline(); await assert.rejects(x.load(),/Offline/); x.ctx.now += 6*H;
  assert.equal(x.run("nowAqi(ctx)"),null); assert.equal(x.run("next12(ctx).length"),0);
  assert.equal(x.run("forecastHours(ctx).length"),0); assert.equal(x.run("pollenNow(ctx)"),null);
});
test("partial forecast has no reassuring trend or daily peak, stale AQI detail is unavailable", async () => {
  const d = airData(); d.hourly.us_aqi[4]=null;
  const x = air(d); await x.load();
  assert.equal(x.run("next12(ctx).length"),0);
  const tomorrow=x.run("dayOf(ctx.now,ctx.timeZone)+1");
  const missing = d.hourly.time.findIndex(t => Math.floor((t-5*3600)/86400)===tomorrow);
  d.hourly.us_aqi[missing]=null; await x.load();
  assert.equal(x.run("dayPeak(forecastHours(ctx),"+tomorrow+",ctx.timeZone)"),null);
  x.ctx.family="extraLarge"; x.ctx.width=720; x.ctx.height=720; x.ctx.now+=6*H;
  assert.match(x.texts().join(" "),/Unavailable/); assert.doesNotMatch(x.texts().join(" "),/0 US AQI|No worse ahead|No worse band/);
});
test("legacy caches without download timestamps require a fresh reload", async () => {
  const a = air(airData()); await a.load(); delete a.ctx.state.a.fetchedAt; assert.equal(a.run("nowAqi(ctx)"),null);
  const w = weather(forecast()); await w.load(); delete w.ctx.state.fetchedAt; assert.equal(w.run("derive(ctx)"),null);
});

test("timeline schedules exact cache and current reading expiry boundaries", async () => {
  const w = weather(forecast()); await w.load();
  assert.ok(w.widget.timeline(w.ctx).some(t => t.at === NOW + 6*H));
  const a = air(airData()); await a.load();
  assert.ok(a.widget.timeline(a.ctx).some(t => t.at === Math.floor(NOW/H)*H + H));
  assert.ok(a.widget.timeline(a.ctx).some(t => t.at === NOW + 6*H));
});

test("unavailable AQI does not emit negative detail heights in compact extra-large render", async () => {
  const x = air(airData()); await x.load(); x.ctx.now += 6*H;
  x.ctx.family = "extraLarge"; x.ctx.width = 720; x.ctx.height = 354;
  const inspect = value => {
    if (!value || typeof value !== "object") return;
    for (const [key, child] of Object.entries(value)) {
      if (["width","height","minWidth","minHeight"].includes(key) && typeof child === "number") assert.ok(child >= 0, key + ": " + child);
      inspect(child);
    }
  };
  inspect(x.widget.render(x.ctx));
});

test("changing the requested city coordinates cannot reuse a cached umbrella verdict", async () => {
  const x = weather(forecast()); await x.load();
  assert.ok(x.run("derive(ctx)"));
  x.run("CITY.name = 'Renamed'"); // the request is unchanged
  assert.ok(x.run("derive(ctx)"));
  x.run("CITY.lat += 1"); x.offline();
  await assert.rejects(x.load(), /Offline/);
  assert.equal(x.run("derive(ctx)"), null);
  assert.match(x.texts().join(" "), /Forecast unavailable/);
  assert.doesNotMatch(x.lockTexts().join(" "), /Dry|No umbrella/);
  x.online(); await x.load(); assert.ok(x.run("derive(ctx)"));
});

test("changing city coordinates suppresses cached AQI, pollen, gas and previous-city timestamps", async () => {
  const x = air(airData()); await x.load();
  assert.equal(x.run("nowAqi(ctx)"), 20);
  x.run("CITY.lon += 1"); x.offline();
  await assert.rejects(x.load(), /Offline/);
  assert.equal(x.run("nowAqi(ctx)"), null);
  assert.equal(x.run("pollenNow(ctx)"), null);
  assert.deepEqual(x.run("gasNow(ctx)"), {});
  assert.equal(x.run("forecastHours(ctx).length"), 0);
  assert.match(x.texts().join(" "), /Reading unavailable/);
  assert.doesNotMatch(x.texts().concat(x.lockTexts()).join(" "), /Clean air|Last reading/);
  x.online(); await x.load(); assert.equal(x.run("nowAqi(ctx)"), 20);
});

test("old caches without a coordinate identity require a refresh", async () => {
  const w = weather(forecast()); await w.load(); delete w.ctx.state.cityKey;
  assert.equal(w.run("derive(ctx)"), null);
  const a = air(airData()); await a.load(); delete a.ctx.state.a.cityKey;
  assert.equal(a.run("nowAqi(ctx)"), null);
});

test("a snow weather code cannot produce a dry verdict when quantities are zero", async () => {
  const d = forecast(), i = d.hourly.time.indexOf((Math.floor(NOW / H) + 1) * 3600);
  d.hourly.weather_code[i] = 71; const x = weather(d); await x.load();
  assert.equal(x.run("derive(ctx).kind"), "Snow");
  assert.match(x.texts().join(" "), /Snow now/);
});

test("nonfinite precipitation is normalized before persistence", async () => {
  const d = forecast(), stamp = (Math.floor(NOW / H) + 1) * 3600;
  d.hourly.precipitation[d.hourly.time.indexOf(stamp)] = Infinity;
  const x = weather(d); await x.load();
  assert.equal(x.ctx.state.mm[x.ctx.state.t.indexOf(stamp)], null);
  assert.equal(x.run("derive(ctx)"), null);
});

test("a finite but overflowing precipitation aggregate is unavailable", async () => {
  const d = forecast(), i = d.hourly.time.indexOf((Math.floor(NOW / H) + 1) * 3600);
  d.hourly.precipitation[i] = Number.MAX_VALUE;
  d.hourly.precipitation[i+1] = Number.MAX_VALUE;
  const x = weather(d); await x.load();
  assert.equal(x.run("derive(ctx)"), null);
  assert.match(x.texts().join(" "), /Incomplete forecast/);
});

test("an in-flight response cannot be labeled with coordinates changed during the request", async () => {
  const w = weather(forecast()), a = air(airData());
  const pendingWeather = w.load(), pendingAir = a.load();
  w.run("CITY.lat += 1"); a.run("CITY.lon += 1");
  await Promise.all([pendingWeather, pendingAir]);
  assert.equal(w.run("derive(ctx)"), null);
  assert.equal(a.run("nowAqi(ctx)"), null);
});
