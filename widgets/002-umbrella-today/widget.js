// Umbrella Today: a plain yes or no for one city, with the hour rain or snow starts.
// Private-first: no phone location. Set CITY to your own city (name, latitude, longitude, and an optional short name for the smallest sizes); only these coordinates go to Open-Meteo.
const CITY = { name: "New York", short: "NYC", lat: 40.71, lon: -74.01 };
const SHORT = CITY.short || CITY.name;
// Forecast values are summarized for this widget; the linked source page includes CC BY 4.0.
const SOURCE = "https://open-meteo.com/en/licence";
const sourceLink = child => Link(SOURCE, child);
// Tie cached readings to the same rounded coordinates sent in the request.
const cityKey = () => [CITY.lat.toFixed(2), CITY.lon.toFixed(2)].join(",");
// Hourly timestamps are UTC seconds. Use the phone's time zone for each timestamp,
// rather than a fixed offset that becomes wrong across daylight-saving changes.
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

// 2 looks: a deep blue day when you need it, a pale sky when you don't.
const WET = { ground: { light: "#1C4FD6", dark: "#0E2456" }, well: { light: "#1844BC", dark: "#16316F" }, ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFD1", dark: "#FFFFFFB8" }, accent: { light: "#A8D8FF", dark: "#8CC8FF" }, muted: { light: "#FFFFFFC2", dark: "#FFFFFFA6" } };
const DRY = { ground: { light: "#EAF3FC", dark: "#0F1828" }, well: { light: "#D6E6F7", dark: "#1A2539" }, ink: { light: "#0B2545", dark: "#E9F1FB" }, gray: { light: "#0B2545B8", dark: "#E9F1FBB3" }, accent: { light: "#2563EB", dark: "#7FB0FF" }, muted: { light: "#0B2545A6", dark: "#E9F1FB99" } };
const SNOW_CODES = [71, 73, 75, 77, 85, 86];
const WET_CHANCE = 50, WET_MM = 0.5, LATE = 20, DAY_FROM = 6;
const HOUR = 3600, MAX_CACHE_AGE = 6 * 3600000;
const validTime = t => Number.isSafeInteger(t) && t > 0 && t < 8640000000000;
const validNumber = n => typeof n === "number" && Number.isFinite(n) && n >= 0;
const fresh = ctx => ctx.state.cityKey === cityKey() && Number.isFinite(ctx.state.fetchedAt) && ctx.state.fetchedAt > 0 &&
  ctx.now >= ctx.state.fetchedAt && ctx.now - ctx.state.fetchedAt < MAX_CACHE_AGE;
const clockOf = (t, zone) => {
  const p = {};
  for (const { type, value } of formatOf("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(t * 1000))) p[type] = +value;
  return { day: dayAt(p.year, p.month, p.day), hour: p.hour, minute: p.minute };
};

// The umbrella: an open canopy with a scalloped edge, or a closed one. Both with a hooked handle.
const CANOPY = [["M", 0.04, 0.5], ["A", 0.5, 0.5, 0.46, 180, 360], ["Q", 0.845, 0.41, 0.73, 0.5], ["Q", 0.615, 0.41, 0.5, 0.5], ["Q", 0.385, 0.41, 0.27, 0.5], ["Q", 0.155, 0.41, 0.04, 0.5], ["Z"]];
const FOLDED = [["M", 0.5, 0.06], ["L", 0.61, 0.6], ["Q", 0.5, 0.68, 0.39, 0.6], ["Z"]];
const HOOK = top => [["M", 0.5, top], ["L", 0.5, 0.84], ["A", 0.42, 0.84, 0.08, 0, 180]];
const umbrella = (size, open, look, faint) => ZStack({ width: size, height: size, opacity: faint ? 0.35 : 1, label: open ? "Umbrella open" : "Umbrella closed" },
  Path({ d: open ? CANOPY : FOLDED, fill: look.accent, width: size, height: size }),
  Path({ d: HOOK(open ? 0.5 : 0.64), ...line(look.ink, Math.max(2, size / 22)), width: size, height: size }));

const hourText = (t, ctx) => {
  const { hour, minute } = clockOf(t, ctx.timeZone), mm = String(minute).padStart(2, "0");
  return ctx.units.hours === 12 ? ((hour % 12) || 12) + (minute ? ":" + mm : "") + (hour < 12 ? " AM" : " PM") : String(hour).padStart(2, "0") + ":" + mm;
};
const amount = (mm, ctx) => ctx.units.system === "us" ? (mm / 25.4).toFixed(2) + " in" : (mm < 10 ? Math.round(mm * 10) / 10 : Math.round(mm)) + " mm";

// Open-Meteo precipitation values describe the preceding hour. A sample at
// 15:00 describes 14:00–15:00. Build expected intervals before assessing dryness;
// missing, duplicate or invalid data must never become a zero-precipitation hour.
function hoursOf(ctx, day, from, after = -Infinity) {
  const s = ctx.state, times = Array.isArray(s.t) ? s.t : [], zone = ctx.timeZone;
  const first = times.find(validTime); if (first === undefined) return [];
  const phase = first % HOUR, index = new Map(), hours = [];
  times.forEach((t, i) => { if (validTime(t)) index.set(t, index.has(t) ? -1 : i); });
  const inWindow = t => { const c = clockOf(t, zone); return c.day === day && c.hour >= from && t >= after; };
  // Scan a UTC range wide enough for every time zone and daylight-saving transition.
  const start = (day - 1) * 86400 + phase, stop = (day + 2) * 86400 + phase;
  for (let end = start; end <= stop; end += HOUR) {
    const begin = end - HOUR;
    if (!inWindow(begin) && !inWindow(end - 1)) continue;
    const i = index.get(end), p = s.p?.[i], mm = s.mm?.[i], sn = s.sn?.[i], code = s.c?.[i];
    const valid = i >= 0 && validNumber(p) && p <= 100 && validNumber(mm) && validNumber(sn);
    hours.push({ start: begin, end, p: valid ? p : null, mm: valid ? mm : null, valid,
      snow: valid && (sn > 0 || SNOW_CODES.includes(code)), wet: valid && (p >= WET_CHANCE || mm >= WET_MM || sn > 0 || SNOW_CODES.includes(code)) });
  }
  return hours;
}
const summary = hours => {
  const total = hours.reduce((a, h) => a + (h.mm ?? 0), 0);
  const complete = hours.length > 0 && hours.every(h => h.valid) && Number.isFinite(total);
  const wet = hours.filter(h => h.wet), first = wet[0];
  let end = first?.end ?? 0;
  // Do not describe separated wet spells as one continuous stretch.
  if (first) for (const h of wet.slice(1)) { if (h.start !== end) break; end = h.end; }
  return { hours, complete, wet, first, end, kind: first ? (first.snow ? "Snow" : "Rain") : "",
    peak: complete ? Math.max(...hours.map(h => h.p)) : null, total: complete ? total : null };
};
const derive = ctx => {
  if (!fresh(ctx)) return null;
  const nowSec = Math.floor(ctx.now / 1000), local = clockOf(nowSec, ctx.timeZone), today = local.day, late = local.hour >= LATE;
  const day = today + (late ? 1 : 0), m = summary(hoursOf(ctx, day, late ? DAY_FROM : 0, late ? -Infinity : nowSec));
  if (!m.complete) return null;
  return { ...m, late, day, today, startsNow: !late && !!m.first && m.first.start <= nowSec && m.first.end > nowSec,
    next: [1, 2, 3].map(k => ({ day: day + k, ...summary(hoursOf(ctx, day + k, DAY_FROM)) })) };
};
const verdictLine = (m, ctx, withDay) => {
  if (!m.first) return m.late ? "Dry from " + (ctx.units.hours === 12 ? "6 AM" : "06:00") + (withDay ? " tomorrow" : "") : "Dry until midnight";
  const until = clockOf(m.end, ctx.timeZone).day === m.day ? (m.startsNow ? ", until " : " to ") + hourText(m.end, ctx) : "";
  return m.kind + (m.startsNow ? " now" : " from " + hourText(m.first.start, ctx)) + (withDay ? (m.late ? " tomorrow" : "") : until);
};
const missingLine = ctx => ctx.state.t?.length ? (ctx.state.cityKey !== cityKey() ? "Forecast unavailable" : fresh(ctx) ? "Incomplete forecast" : "Forecast outdated") : ctx.loadError || fresh(ctx) ? "No forecast yet" : "Looking at the sky";

widget = {
  layout: 2,
  initialState: { t: [], p: [], mm: [], sn: [], c: [], fetchedAt: null, cityKey: null },
  refreshMinutes: 60,
  async load(ctx) {
    const requestedCity = cityKey();
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + CITY.lat.toFixed(2) + "&longitude=" + CITY.lon.toFixed(2) + "&hourly=precipitation_probability,precipitation,snowfall,weather_code&forecast_days=5&timezone=auto&timeformat=unixtime");
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), h = d.hourly;
    if (!h || !Array.isArray(h.time)) throw new Error("No hourly forecast in the reply");
    const keep = h.time.map((t, i) => i).filter(i => validTime(h.time[i]) && h.time[i] >= ctx.now / 1000 - 7200);
    // Normalize malformed readings before persisting them; do not store NaN/Infinity.
    const pick = (a, valid = validNumber) => keep.map(i => Array.isArray(a) && valid(a[i]) ? a[i] : null);
    if (requestedCity !== cityKey()) return;
    Object.assign(ctx.state, { t: keep.map(i => h.time[i]), p: pick(h.precipitation_probability, p => validNumber(p) && p <= 100),
      mm: pick(h.precipitation), sn: pick(h.snowfall), c: pick(h.weather_code, c => Number.isInteger(c) && validNumber(c)),
      fetchedAt: ctx.now, cityKey: requestedCity });
  },
  timeline(ctx) {
    const now = Math.floor(ctx.now / 1000), phase = (ctx.state.t?.find(validTime) ?? 0) % HOUR;
    const next = (Math.floor((now - phase) / HOUR) + 1) * HOUR + phase;
    const localNext = now - now % 60 - clockOf(now, ctx.timeZone).minute * 60 + HOUR;
    const ticks = new Set();
    for (let i = 0; i < 6; i++) { ticks.add(next + i * HOUR); ticks.add(localNext + i * HOUR); }
    const timeline = [...ticks].map(t => t * 1000 + 1000);
    const expires = ctx.state.fetchedAt + MAX_CACHE_AGE;
    if (fresh(ctx) && expires > ctx.now) timeline.push(expires);
    return [...new Set(timeline)].sort((a, b) => a - b).map(at => ({ at, state: {} }));
  },
  relevantNow(ctx) { const m = derive(ctx); if (!m || !m.first || m.late) return false; return m.first.start - Math.floor(ctx.now / 1000) <= HOUR; },
  render(ctx) {
    const f = ctx.family, m = derive(ctx), look = m && m.first ? WET : DRY, S = system(look), { t, second } = S;
    const root = { ...S.root, design: "rounded", align: "leading", spacing: 0 }, wide = f === "extraWide";
    const W = wide ? (ctx.width - 72) / 2 : ctx.width - 40, H = ctx.height;
    const credit = (font = 11) => sourceLink(second("Open-Meteo · CC BY 4.0", font, { color: S.ink, minScale: 0.7, ...LEFT }));
    const refresh = S.round("arrow-clockwise", "Refresh", "refresh", null, { frameAlign: "topTrailing" });
    const label = (m ? "Umbrella " + (m.late ? "tomorrow" : "today") : "Umbrella") + " · " + SHORT;
    const yes = m ? (m.first ? "Yes" : "No") : "–";
    const lineText = m ? verdictLine(m, ctx, false) : missingLine(ctx);
    if (f === "small") return VStack(root,
      HStack({ spacing: 4, ...LEFT }, second("Umbrella", 15, { fixedSize: true }), Spacer({ minLength: 4 }), second(SHORT, 15, { color: S.muted, lineLimit: 1, minScale: 0.8 })),
      HStack({ align: "center", spacing: 4, maxWidth: "infinity" },
        t(yes, 34, "bold", { accentable: true, contentTransition: "numericText" }),
        Spacer({ minLength: 0 }), umbrella(40, !!(m && m.first), look, !m)),
      Spacer({ minLength: 2 }),
      t(m ? verdictLine(m, ctx, true) : lineText, 15, "semibold", { lineLimit: 2, minScale: 0.8, ...LEFT }),
      credit(11));
    const top = (canopy, withRefresh = true) => ZStack({ align: "topTrailing", maxWidth: "infinity" },
      HStack({ align: "top", spacing: 12, maxWidth: "infinity" }, umbrella(canopy, !!(m && m.first), look, !m),
        VStack({ align: "leading", spacing: 0, ...LEFT }, second(label, 15, { lineLimit: 1, minScale: 0.8 }), t(yes, 34, "bold", { accentable: true, contentTransition: "numericText" }), t(lineText, 15, "semibold", { lineLimit: 2, ...LEFT }))),
      withRefresh ? refresh : null);
    // The hours of the window: 1 bar each, its height the chance of rain or snow. Wet hours are solid.
    const strip = (w, h, big) => { const n = m.hours.length, bw = big ? Math.min(12, (w - 2 * (n - 1)) / n) : 6, gap = (w - bw * n) / Math.max(1, n - 1);
      return VStack({ spacing: 4, maxWidth: "infinity" },
        HStack({ align: "bottom", spacing: gap, height: h, maxWidth: "infinity", label: "Chance of rain by hour" }, m.hours.map(x => Capsule({ fill: x.wet ? S.accent : { color: S.ink, opacity: 0.25 }, width: bw, height: Math.max(bw, h * x.p / 100) }))),
        HStack({ maxWidth: "infinity" }, second(hourText(m.hours[0].start, ctx), 13, { color: S.muted }), Spacer(), second("Chance of rain", 13, { color: S.muted, minScale: 0.8 }), Spacer(), second(hourText(m.hours[m.hours.length - 1].end, ctx), 13, { color: S.muted }))); };
    if (!m) return ZStack({ ...root, align: "topTrailing" },
      VStack({ align: "leading", spacing: 0, ...FULL }, second(label, 15, { lineLimit: 1, minScale: 0.8 }), Spacer({ minLength: 8 }),
        HStack({ maxWidth: "infinity" }, umbrella(Math.max(20, Math.min(W * 0.6, H - 128)), false, look, true)), Spacer({ minLength: 4 }), t(lineText, 17, "semibold", LEFT), credit()),
      refresh);
    if (f === "medium") return VStack(root, top(58), Spacer({ minLength: 4 }), strip(W, 12, false), credit());
    const tile = (name, value) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(name, 15), t(value, 17, "semibold", { lineLimit: 1, minScale: 0.8 }));
    const tiles = Grid({ hSpacing: 16, vSpacing: 12 },
      GridRow(tile("Place", CITY.name), tile("Top chance", m.peak + "%")),
      GridRow(tile("Expected", amount(m.total, ctx)), tile("Wet hours", m.wet.length + " of " + m.hours.length)));
    const body = (barH, withTiles) => VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, top(96, !wide), Spacer({ minLength: 16 }), strip(W, barH, true), withTiles ? Spacer({ minLength: 16 }) : null, withTiles ? tiles : null);
    const days = rowH => List({ id: "days", spacing: 0 },
      Header({ height: 32, padding: { trailing: wide ? 32 : 0 } }, t("Next days", 17, "semibold", { minScale: 0.8, ...LEFT })),
      m.next.map(x => HStack({ spacing: 12, height: rowH, maxWidth: "infinity" },
        t(sayDay(x.day, ctx.locale, { weekday: "short" }), 15, "semibold", { width: 48, frameAlign: "leading" }),
        second(!x.complete ? "Incomplete forecast" : x.first ? x.kind + " from " + hourText(x.first.start, ctx) : "Dry from " + (ctx.units.hours === 12 ? "6 AM" : "06:00"), 15, LEFT),
        Icon(!x.complete ? "question" : x.first ? "umbrella" : "sun", { font: 17, color: x.complete && x.first ? S.accent : S.gray, label: !x.complete ? "Unavailable" : x.first ? "Umbrella" : "Dry" }))));
    if (f === "large") return VStack(root, body(Math.max(12, Math.min(56, H - 308)), true), Spacer({ minLength: 8 }), credit(15));
    if (wide) return HStack({ ...root, align: "top", spacing: 32 }, VStack({ width: W, maxHeight: "infinity" }, body(Math.max(12, Math.min(56, H - 210)), false), Spacer({ minLength: 8 }), credit(15)),
      ZStack({ align: "topTrailing", width: W, maxHeight: "infinity" }, VStack({ align: "leading", spacing: 0, ...FULL }, tiles, Spacer({ minLength: 16 }), days(Math.max(22, Math.min(56, Math.floor((H - 100) / 3))))), refresh));
    return VStack(root, body(64, true), Spacer({ minLength: 8 }), credit(15), Spacer({ minLength: 12 }), days(Math.max(22, Math.min(56, Math.floor((H - 32 - 361 - 32) / 3)))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    // Small lock-screen surfaces link their whole readout to the credit page.
    circular: ctx => { const m = derive(ctx); return sourceLink(VStack({ spacing: 0 }, Icon("umbrella", { font: 16, label: "Umbrella" }),
      Text(!m ? "–" : m.first ? (m.startsNow ? "Now" : hourText(m.first.start, ctx)) : m.late ? "Dry tmrw" : "Dry", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text("Open-Meteo", { font: 10, lineLimit: 1, minScale: 0.65 }))); },
    rectangular: ctx => { const m = derive(ctx); return sourceLink(VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text((!m ? "Umbrella" : m.first ? "Umbrella: yes" : "No umbrella") + " · " + SHORT, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }),
      Text(!m ? missingLine(ctx) : verdictLine(m, ctx, false), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text((m ? (m.late ? "Tmrw " : "Today ") + m.peak + "% · " : "") + "Open-Meteo", { font: 12, lineLimit: 1, minScale: 0.7, color: "secondary" }))); },
    inline: ctx => { const m = derive(ctx); return sourceLink(Text((!m ? "Unavailable" : m.first ? "Umbrella " + (m.startsNow ? "now" : hourText(m.first.start, ctx)) : m.late ? "Dry tmrw" : "Dry today") + " · Open-Meteo", { lineLimit: 1, minScale: 0.65 })); },
  },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
  },
  leftOut: { small: ["refresh"] },
};
