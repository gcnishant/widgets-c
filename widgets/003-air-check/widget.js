// Air Check: a calm green, amber or red signal for the air and the pollen in one city.
// Data: Open-Meteo air quality (no key), from Copernicus CAMS forecasts. US AQI for the air everywhere; pollen only where the source covers it (Europe, in season).
// Private-first: no phone location. Set CITY to your own city (name, latitude, longitude, and an optional short name for the smallest sizes); only these coordinates go to Open-Meteo.
const CITY = { name: "New York", short: "NYC", lat: 40.71, lon: -74.01 };
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const DAY = 86400000, HOUR = 3600000, MAX_CACHE_AGE = 6 * HOUR;
const validValue = v => typeof v === "number" && Number.isFinite(v) && v >= 0;
const validStamp = t => Number.isSafeInteger(t) && t > 0 && t < 8640000000000000;
const fromSeconds = t => Number.isSafeInteger(t) && validStamp(t * 1000) ? t * 1000 : null;
const SHORT = CITY.short || CITY.name;
// Air and pollen bands are derived from the forecast; the source page credits CAMS and links the licence.
const SOURCE = "https://open-meteo.com/en/docs/air-quality-api";
const sourceLink = child => Link(SOURCE, child);
// A forecast from another city must never masquerade as this city's reading.
const cityKey = () => [CITY.lat.toFixed(2), CITY.lon.toFixed(2)].join(",");
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));

const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, design: "rounded", ...FULL } }; };

const P = (light, dark) => ({ light, dark });
// 0 green, 1 amber, 2 red, 3 no data. Each look: ground, ink, the signal's color and its pale halo.
const LOOKS = [
  { ground: P("#DDF1E4", "#0F2419"), ink: P("#12301F", "#E3F3EA"), dot: P("#2FB36B", "#3DD68C"), halo: P("#2FB36B40", "#3DD68C40") },
  { ground: P("#FBEBC6", "#2A1F0B"), ink: P("#3A2A06", "#F8EEDB"), dot: P("#F0AE2E", "#F2B33D"), halo: P("#F0AE2E4D", "#F2B33D40") },
  { ground: P("#F7DAD3", "#2C1210"), ink: P("#3D1410", "#F9E6E3"), dot: P("#EC5F52", "#FF6B5E"), halo: P("#EC5F5240", "#FF6B5E40") },
  { ground: P("#E6ECF0", "#161C21"), ink: P("#1C2630", "#E8EDF1"), dot: P("#AAB4BE", "#8B96A1"), halo: P("#AAB4BE40", "#8B96A140") },
];
const alpha = (c, a) => P(c.light + a, c.dark + a);
const airLevel = v => (!validValue(v) ? 3 : v <= 50 ? 0 : v <= 100 ? 1 : 2);
const AIR_WORD = ["Clean air", "Fair air", "Poor air", "No reading"];
const airLine = v => v == null ? "Waiting for data" : Math.round(v) + " US AQI · estimate";
// Pollen grains per m³: [key, name, medium from, high from]. Rough bands for each kind.
const POLLEN = [["grass", "Grass", 20, 50], ["birch", "Birch", 15, 90], ["alder", "Alder", 15, 90], ["olive", "Olive", 15, 90], ["mugwort", "Mugwort", 10, 50], ["ragweed", "Ragweed", 10, 50]];
const LEVEL = ["Low", "Medium", "High", "No data"];
// Pollutants in µg/m³: [key, name, fair from, poor from]. Fine dust (PM2.5) follows the US EPA's AQI bands from May 2024
// (good up to 9.0, unhealthy for sensitive groups from 35.5); the others are rough bands.
const GASES = [["pm", "Fine dust", 9.1, 35.5], ["pm10", "Coarse dust", 55, 155], ["o3", "Ozone", 100, 160], ["no2", "Nitrogen dioxide", 40, 90]];
const pollenOf = p => {   // { level, top, kinds: [{name, level}] } or null where the source has no pollen
  if (!p) return null;
  const kinds = POLLEN.filter(([k]) => validValue(p[k])).map(([k, name, mid, high]) => ({ name, v: p[k], level: p[k] >= high ? 2 : p[k] >= mid ? 1 : 0, r: p[k] / high }));
  if (!kinds.length) return null;
  kinds.sort((a, b) => b.level - a.level || b.r - a.r);
  return { level: kinds[0].level, top: kinds[0].name, kinds };
};
const pollenLine = pl => (!pl ? "Not covered here" : pl.level === 0 ? "Reported kinds low" : pl.top + " is " + LEVEL[pl.level].toLowerCase());

// A downloaded forecast may bridge refreshes, but old model runs must not
// show as current conditions. Current pollutant and pollen samples expire sooner.
const cacheFresh = ctx => ctx.state.a?.cityKey === cityKey() && validStamp(ctx.state.a?.fetchedAt) && ctx.now >= ctx.state.a.fetchedAt &&
  ctx.now - ctx.state.a.fetchedAt < MAX_CACHE_AGE;
const currentFresh = ctx => cacheFresh(ctx) && validStamp(ctx.state.a?.at) && ctx.now >= ctx.state.a.at &&
  ctx.now - ctx.state.a.at < HOUR;
const pollenNow = ctx => currentFresh(ctx) ? pollenOf(ctx.state.a?.pollen) : null;
const gasNow = ctx => currentFresh(ctx) ? ctx.state.a?.gas ?? {} : {};
function validHours(rows) {
  const unique = new Map();
  for (const h of Array.isArray(rows) ? rows : []) {
    if (!Array.isArray(h) || !validStamp(h[0])) continue;
    // Conflicting or duplicate timestamps are not trustworthy.
    unique.set(h[0], unique.has(h[0]) || !validValue(h[1]) ? null : h[1]);
  }
  return [...unique].filter(h => validValue(h[1])).sort((a, b) => a[0] - b[0]);
}
const forecastHours = ctx => cacheFresh(ctx) ? validHours(ctx.state.a?.hours) : [];
const hasCurrentAQI = ctx => currentFresh(ctx) && validValue(ctx.state.a?.aqi);
const nowAqi = ctx => {
  const a = ctx.state.a;
  if (hasCurrentAQI(ctx)) return a.aqi;
  // Only an hourly forecast covering this instant is a valid fallback.
  return forecastHours(ctx).find(h => h[0] <= ctx.now && ctx.now - h[0] < HOUR)?.[1] ?? null;
};
const next12 = ctx => {
  const hours = forecastHours(ctx).filter(h => h[0] <= ctx.now + 11 * HOUR && h[0] > ctx.now - HOUR);
  return hours.length === 12 && hours[0][0] <= ctx.now &&
    hours.every((h, i) => !i || h[0] - hours[i - 1][0] === HOUR) ? hours : [];
};
function dayPeak(hours, day, zone) {
  if (!hours.length) return null;
  const phase = hours[0][0] % HOUR, byTime = new Map(hours), values = [];
  // Check each expected hourly sample. UTC stepping handles 23- and 25-hour days.
  for (let at = (day - 1) * DAY + phase; at < (day + 2) * DAY + phase; at += HOUR) {
    if (dayOf(at, zone) !== day) continue;
    if (!byTime.has(at)) return null;
    values.push(byTime.get(at));
  }
  return values.length ? Math.max(...values) : null;
}
function unavailableLine(ctx) {
  const a = ctx.state.a;
  if (!a) return ctx.loadError ? "No reading yet" : "Getting the reading";
  if (a.cityKey !== cityKey()) return "Reading unavailable";
  const at = validStamp(a.at) && a.at <= ctx.now ? a.at : null;
  return at === null ? "Reading unavailable" : "Last reading " + formatOf(ctx.locale, { timeZone: ctx.timeZone, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(at));
}

widget = {
  layout: 2,
  initialState: { a: null },
  refreshMinutes: 30,
  async load(ctx) {
    const requestedCity = cityKey();
    const r = await fetch("https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" + CITY.lat.toFixed(2) + "&longitude=" + CITY.lon.toFixed(2)
      + "&current=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen&hourly=us_aqi&forecast_days=4&timezone=auto&timeformat=unixtime");
    if (!r.ok) throw new Error("HTTP " + r.status + " for air quality: " + (await r.text()).slice(0, 200));
    const d = await r.json(), c = d.current ?? {};
    const pollen = {}; for (const [k] of POLLEN) pollen[k] = validValue(c[k + "_pollen"]) ? c[k + "_pollen"] : null;
    const times = Array.isArray(d.hourly?.time) ? d.hourly.time : [], vals = Array.isArray(d.hourly?.us_aqi) ? d.hourly.us_aqi : [];
    const hours = validHours(times.map((t, i) => [fromSeconds(t), vals[i]]));
    const at = fromSeconds(c.time), aqi = validValue(c.us_aqi) ? c.us_aqi : null;
    if (!(at && aqi !== null) && !hours.length) throw new Error("No valid air reading in the reply");
    const gas = {};
    for (const [key, source] of [["pm", "pm2_5"], ["pm10", "pm10"], ["o3", "ozone"], ["no2", "nitrogen_dioxide"]]) gas[key] = validValue(c[source]) ? c[source] : null;
    // If the returned time zone is invalid, use the phone's configured zone.
    let zone = d.timezone || ctx.timeZone;
    try { formatOf("en-US", { timeZone: zone }); } catch (e) { zone = ctx.timeZone; }
    if (requestedCity !== cityKey()) return;
    ctx.state.a = { zone, at, fetchedAt: ctx.now, cityKey: requestedCity, aqi, pollen, gas, hours };
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  timeline(ctx) {
    const a = ctx.state.a, phase = (forecastHours(ctx)[0]?.[0] ?? 0) % HOUR;
    const next = (Math.floor((ctx.now - phase) / HOUR) + 1) * HOUR + phase;
    const ticks = new Set(Array.from({ length: 6 }, (_, i) => next + i * HOUR));
    // Expire data at the actual freshness boundary even if a reload fails.
    if (validStamp(a?.at) && a.at + HOUR > ctx.now) ticks.add(a.at + HOUR);
    if (validStamp(a?.fetchedAt) && a.fetchedAt + MAX_CACHE_AGE > ctx.now) ticks.add(a.fetchedAt + MAX_CACHE_AGE);
    return [...ticks].sort((a, b) => a - b).map(at => ({ at, state: {} }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const lv = airLevel(nowAqi(ctx)); return sourceLink(VStack({ spacing: 0 },
      Text(lv === 3 ? "No data" : hasCurrentAQI(ctx) ? ["Good", "Fair", "Poor"][lv] : ["Good est.", "Fair est.", "Poor est."][lv], { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text("Open-Meteo", { font: 10, lineLimit: 1, minScale: 0.65 }), Text("CAMS", { font: 10, lineLimit: 1 }))); },
    rectangular: ctx => { const lv = airLevel(nowAqi(ctx)), pl = pollenNow(ctx); return sourceLink(VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text((lv !== 3 && !hasCurrentAQI(ctx) ? "Forecast: " + AIR_WORD[lv] : AIR_WORD[lv]) + " · " + SHORT, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.65 }),
      Text(!ctx.state.a ? "Checking soon" : !currentFresh(ctx) ? "Pollen unavailable" : pl ? "Pollen " + LEVEL[pl.level].toLowerCase() : "No pollen data", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text("Open-Meteo · CAMS", { font: 12, lineLimit: 1, minScale: 0.7, color: "secondary" }))); },
    inline: ctx => { const v = nowAqi(ctx); return sourceLink(Text((v == null ? "Air unavailable" : ["Clean", "Fair", "Poor"][airLevel(v)] + (hasCurrentAQI(ctx) ? "" : " est.")) + " · Open-Meteo/CAMS", { lineLimit: 1, minScale: 0.6 })); },
  },
  render(ctx) {
    const f = ctx.family, a = ctx.state.a, W = ctx.width, H = ctx.height, v = nowAqi(ctx), al = a ? airLevel(v) : 3, pl = pollenNow(ctx), gas = gasNow(ctx), plv = pl ? pl.level : 3;
    const L = LOOKS[al], { t, second, round, root, gray, muted } = system({ ground: L.ground, ink: L.ink, gray: alpha(L.ink, "B3"), muted: alpha(L.ink, "9E"), accent: L.dot, well: L.halo });
    // The motif: a signal lamp, a deep dot in a pale halo, with the air's or the pollen's mark.
    const lamp = (lv, d, air) => ZStack({ width: d, height: d, label: air ? (lv === 0 ? "Air clean" : lv === 1 ? "Air fair" : lv === 2 ? "Air poor" : "Air, no reading") : (lv === 0 ? "Pollen low" : lv === 1 ? "Pollen medium" : lv === 2 ? "Pollen high" : "No pollen data") },
      Circle({ fill: LOOKS[lv].halo }), Circle({ fill: LOOKS[lv].dot, width: Math.round(d * 0.72), height: Math.round(d * 0.72) }),
      Icon(air ? "wind" : "leaf", { font: d >= 44 ? 28 : 17, style: "fill", color: "#1A1A1A" }));
    let airWord = a ? AIR_WORD[al] : "Checking", airSub = v == null ? unavailableLine(ctx) : hasCurrentAQI(ctx) ? airLine(v) : "Hourly forecast";
    const place = CITY.name;
    const credit = (compact = false) => sourceLink(compact
      ? VStack({ spacing: 0, align: "leading", ...LEFT },
          second("Open-Meteo · CAMS", 10, { color: L.ink, minScale: 0.8, ...LEFT }),
          second("CC BY 4.0", 10, { color: L.ink, ...LEFT }))
      : second("Open-Meteo · Copernicus CAMS · CC BY 4.0", 11, { color: L.ink, height: 16, minScale: 0.7, ...LEFT }));
    const again = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: "topTrailing" });
    const left = 168;
    // Air leads at the left, pollen stands beside it at the right.
    const airBlock = d => VStack({ align: "leading", spacing: 4, width: left, maxHeight: "infinity", frameAlign: "topLeading" }, lamp(al, d, true), Spacer({ minLength: 4 }),
      t(airWord, 28, "bold", { accentable: true, minScale: 0.8 }), second(airSub, 15, { minScale: 0.9 }));
    const pollenBlock = btn => VStack({ align: "leading", spacing: 4, maxWidth: "infinity", maxHeight: "infinity", frameAlign: "topLeading" },
      btn ? HStack({ height: 32, ...LEFT }, Spacer({ minLength: 0 }), again) : second(place, 13, { color: muted, lineLimit: 1, minScale: 0.8, height: 16, padding: { trailing: 36 }, ...LEFT }), Spacer({ minLength: 4 }),
      HStack({ spacing: 8, margin: { bottom: 4 } }, lamp(plv, 32, false), VStack({ align: "leading", spacing: 0 }, second("Pollen", 13), t(a ? LEVEL[plv] : "Soon", 15, "bold"))),
      second(!a ? "Waiting for data" : !currentFresh(ctx) ? "Pollen unavailable" : pollenLine(pl), 13, { lineLimit: 2 }));
    const top = (h, btn = true) => ZStack({ align: "topTrailing", height: h, ...LEFT }, HStack({ align: "top", spacing: 12, ...FULL }, airBlock(h > 110 ? 44 : 40), pollenBlock(false)), btn ? again : null);

    if (f === "small") return VStack({ ...root, align: "leading", spacing: 2 },
      lamp(al, 32, true), Spacer({ minLength: 0 }),
      t(airWord, 17, "bold", { accentable: true, minScale: 0.8 }),
      HStack({ spacing: 6, ...LEFT }, Circle({ fill: LOOKS[plv].dot, width: 9, height: 9 }), second(!a ? "Pollen soon" : !currentFresh(ctx) ? "Pollen unavailable" : pl ? "Pollen " + LEVEL[plv].toLowerCase() : "No pollen data", 15, { minScale: 0.85 })),
      second(v == null && a ? unavailableLine(ctx) : v != null && !hasCurrentAQI(ctx) ? "Hourly forecast" : place, a && !hasCurrentAQI(ctx) ? 13 : 15, { color: muted, lineLimit: 1, minScale: 0.75 }), credit(true));

    if (f === "medium") return VStack({ ...root, align: "leading", spacing: 4 }, top(98), credit());

    // Large and up: the next 12 hours as bars, then the details by kind.
    let zone = a?.zone ?? ctx.timeZone;
    try { formatOf("en-US", { timeZone: zone }); } catch (e) { zone = ctx.timeZone; }
    const is12 = ctx.units.hours === 12;
    const hour = ms => formatOf(is12 ? ctx.locale : "en-GB", { ...(is12 ? { hour: "numeric", hour12: true } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), timeZone: zone }).format(new Date(ms)).replace(" ", "");
    const next = next12(ctx);
    const worst = next.reduce((m, h) => (h[1] > m[1] ? h : m), [0, -1]);
    const xl = f === "extraLarge", barH = xl ? 56 : 36;
    const chart = VStack({ align: "leading", spacing: 6, ...LEFT },
      HStack(second("Next 12 hours", 13), Spacer({ minLength: 4 }), second(!next.length ? "Incomplete forecast" : v != null && airLevel(worst[1]) <= al ? "No worse band" : AIR_WORD[airLevel(worst[1])] + " at " + hour(worst[0]), 13, { fixedSize: true })),
      next.length ? Chart({ type: "bar", data: next.map((h, i) => ({ x: "h" + i, y: Math.max(h[1], 4), color: LOOKS[airLevel(h[1])].dot })), xAxis: false, yAxis: false, domain: [0, Math.max(100, worst[1])], barRadius: "capsule", barWidth: 0.6, height: barH, maxWidth: "infinity", label: "Air for the next 12 hours" })
        : Capsule({ fill: alpha(L.ink, "26"), height: 8, maxWidth: "infinity", margin: { vertical: (barH - 8) / 2 } }));
    const chartH = 16 + 6 + barH;

    const rows = !a ? [] : [{ name: v != null && !hasCurrentAQI(ctx) ? "Forecast AQI" : "Air index", level: al, value: v == null ? "Unavailable" : Math.round(v) + " US AQI" },
      ...GASES.filter(([k]) => validValue(gas[k])).map(([k, name, fair, poor]) => ({ name, level: gas[k] >= poor ? 2 : gas[k] >= fair ? 1 : 0, value: Math.round(gas[k]) + " µg/m³" })),
      ...(pl ? pl.kinds.map(k => ({ name: k.name + " pollen", level: k.level, value: LEVEL[k.level] })) : [])]   // no pollen: the top block already says so
      .map((r, i) => ({ ...r, i })).sort((x, y) => (x.level === 3) - (y.level === 3) || y.level - x.level || x.i - y.i);
    const list = (listH, head) => {
      // Some compact wide-family contexts cannot fit another detail row.
      if (listH < 32) return null;
      if (!a) return VStack({ ...FULL, spacing: 6 }, Icon("wind", { font: 28, style: "duotone", color: gray, fill: L.halo }), second(ctx.loadError ? "No reading yet" : "Details come soon", 15));
      const n = rows.length, k = n * 32 <= listH ? n : Math.max(1, Math.floor((listH - 24) / 32)), rowH = Math.min(52, Math.floor((k === n ? listH : listH - 24) / k));
      return List({ id: "details", spacing: 0 }, head ?? null, rows.map(r => HStack({ spacing: 10, height: rowH, maxWidth: "infinity" },
        Circle({ fill: LOOKS[r.level].dot, width: 10, height: 10, label: r.level === 0 ? "Good" : r.level === 1 ? "Fair" : r.level === 2 ? "Poor" : "No data" }),
        t(r.name, 15, "semibold", { maxWidth: "infinity", frameAlign: "leading" }), second(r.value, 15, { fixedSize: true }))));
    };
    const room = H - 40, topH = 104;

    if (f === "extraWide") {
      const col = (W - 40 - 32) / 2;
      return HStack({ ...root, align: "top", spacing: 32 }, VStack({ width: col, maxHeight: "infinity", spacing: 16 }, top(topH, false), Spacer({ minLength: 0 }), chart, credit()),
        ZStack({ align: "topTrailing", width: col, maxHeight: "infinity" }, list(room - 32, Header({ height: 32, padding: { trailing: 32 } }, Text("Details", { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.8, maxWidth: "infinity", frameAlign: "leading" }))), again));
    }
    if (xl) {
      const hours = forecastHours(ctx), days = [1, 2, 3].map(k => {
        const dd = dayOf(ctx.now, zone) + k;
        return { dd, max: dayPeak(hours, dd, zone) };
      });
      const tiles = HStack({ spacing: 8, height: 62, ...LEFT }, days.map(d => VStack({ align: "leading", spacing: 4, padding: 12, background: L.halo, cornerRadius: 16, maxWidth: "infinity", height: 62 },
        second(sayDay(d.dd, ctx.locale, { weekday: "short" }), 13), HStack({ spacing: 6 }, Circle({ fill: LOOKS[airLevel(d.max)].dot, width: 9, height: 9 }), t(d.max == null ? "No data" : d.max <= 50 ? "Clean" : d.max <= 100 ? "Fair" : "Poor", 15, "semibold")))));
      const daysH = 16 + 6 + 62;
      return VStack({ ...root, align: "leading", spacing: 16 }, top(topH), chart, VStack({ align: "leading", spacing: 6, height: daysH, ...LEFT }, second("Days ahead, worst hour", 13), tiles), list(room - topH - chartH - daysH - 48 - 32), credit());
    }
    // Large: no room for the bars beside 6 rows, so the forecast says its word in the air's line.
    if (hasCurrentAQI(ctx) && next.length && airLevel(worst[1]) > al) airSub = AIR_WORD[airLevel(worst[1])] + " at " + hour(worst[0]);
    return VStack({ ...root, align: "leading", spacing: 16 }, top(topH), list(room - topH - 16 - 32), credit());
  },
};
