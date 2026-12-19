// Umbrella Today: a plain yes or no for one city, with the hour rain or snow starts.
// Private-first: no phone location. Set CITY to your own city (name, latitude, longitude, and an optional short name for the smallest sizes); only these coordinates go to Open-Meteo.
const CITY = { name: "New York", short: "NYC", lat: 40.71, lon: -74.01 };
const SHORT = CITY.short || CITY.name;
// Hours show on the phone's own clock, so "from 3 PM" matches the time on your Lock Screen.
const zoneOffset = ctx => { const p = {}; for (const { type, value } of new Intl.DateTimeFormat("en-US", { timeZone: ctx.timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date(ctx.now))) p[type] = +value;
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ctx.now) / 60000) * 60; };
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

// The umbrella: an open canopy with a scalloped edge, or a closed one. Both with a hooked handle.
const CANOPY = [["M", 0.04, 0.5], ["A", 0.5, 0.5, 0.46, 180, 360], ["Q", 0.845, 0.41, 0.73, 0.5], ["Q", 0.615, 0.41, 0.5, 0.5], ["Q", 0.385, 0.41, 0.27, 0.5], ["Q", 0.155, 0.41, 0.04, 0.5], ["Z"]];
const FOLDED = [["M", 0.5, 0.06], ["L", 0.61, 0.6], ["Q", 0.5, 0.68, 0.39, 0.6], ["Z"]];
const HOOK = top => [["M", 0.5, top], ["L", 0.5, 0.84], ["A", 0.42, 0.84, 0.08, 0, 180]];
const umbrella = (size, open, look, faint) => ZStack({ width: size, height: size, opacity: faint ? 0.35 : 1, label: open ? "Umbrella open" : "Umbrella closed" },
  Path({ d: open ? CANOPY : FOLDED, fill: look.accent, width: size, height: size }),
  Path({ d: HOOK(open ? 0.5 : 0.64), ...line(look.ink, Math.max(2, size / 22)), width: size, height: size }));

const hourText = (h, ctx) => ctx.units.hours === 12 ? ((h % 12) || 12) + (h % 24 < 12 ? " AM" : " PM") : String(h % 24).padStart(2, "0") + ":00";
const amount = (mm, ctx) => ctx.units.system === "us" ? (mm / 25.4).toFixed(2) + " in" : (mm < 10 ? Math.round(mm * 10) / 10 : Math.round(mm)) + " mm";

// What the stored forecast says for the window: the rest of today, or tomorrow after 8 PM.
const hoursOf = (s, day, from) => s.t.map((t, i) => ({ t, i, day: Math.floor((t + s.off) / 86400), hour: new Date((t + s.off) * 1000).getUTCHours() }))
  .filter(x => x.day === day && x.hour >= from)
  .map(({ i, hour }) => { const p = s.p[i] ?? 0, mm = s.mm[i] ?? 0; return { hour, p, mm, snow: (s.sn[i] ?? 0) > 0 || SNOW_CODES.includes(s.c[i]), wet: p >= WET_CHANCE || mm >= WET_MM }; });
const summary = hours => { const wet = hours.filter(h => h.wet), first = wet[0], last = wet[wet.length - 1];
  return { hours, wet, first, end: last ? last.hour + 1 : 0, kind: first ? (first.snow ? "Snow" : "Rain") : "", peak: Math.max(0, ...hours.map(h => h.p)), total: hours.reduce((a, h) => a + h.mm, 0) }; };
const derive = ctx => {
  const s = ctx.state; if (!s.t || !s.t.length) return null;
  const nowSec = Math.floor(ctx.now / 1000), today = Math.floor((nowSec + s.off) / 86400), hourNow = new Date((nowSec + s.off) * 1000).getUTCHours(), late = hourNow >= LATE;
  const day = today + (late ? 1 : 0), m = summary(hoursOf(s, day, late ? DAY_FROM : hourNow));
  if (m.hours.length < 2) return null;
  return { ...m, late, day, today, startsNow: !late && m.first && m.first.hour === hourNow,
    next: [1, 2, 3].map(k => ({ day: day + k, ...summary(hoursOf(s, day + k, DAY_FROM)) })).filter(x => x.hours.length > 6) };
};
const verdictLine = (m, ctx, withDay) => {
  if (!m.first) return m.late ? "Dry all day" + (withDay ? " tomorrow" : "") : "Dry until midnight";
  const until = m.end < 24 ? (m.startsNow ? ", until " : " to ") + hourText(m.end, ctx) : "";
  return m.kind + (m.startsNow ? " now" : " from " + hourText(m.first.hour, ctx)) + (withDay ? (m.late ? " tomorrow" : "") : until);
};

widget = {
  layout: 2,
  initialState: { t: [], p: [], mm: [], sn: [], c: [], off: 0 },
  refreshMinutes: 60,
  async load(ctx) {
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + CITY.lat.toFixed(2) + "&longitude=" + CITY.lon.toFixed(2) + "&hourly=precipitation_probability,precipitation,snowfall,weather_code&forecast_days=5&timezone=auto&timeformat=unixtime");
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), h = d.hourly;
    if (!h || !Array.isArray(h.time)) throw new Error("No hourly forecast in the reply");
    const keep = h.time.map((t, i) => i).filter(i => h.time[i] >= ctx.now / 1000 - 7200), pick = a => keep.map(i => (a || [])[i] ?? null);
    Object.assign(ctx.state, { t: pick(h.time), p: pick(h.precipitation_probability), mm: pick(h.precipitation), sn: pick(h.snowfall), c: pick(h.weather_code), off: zoneOffset(ctx) });
  },
  timeline(ctx) {
    const off = ctx.state.off || 0, next = (Math.floor((Math.floor(ctx.now / 1000) + off) / 3600) + 1) * 3600 - off;
    return Array.from({ length: 6 }, (_, i) => ({ at: (next + i * 3600) * 1000 + 1000, state: {} }));
  },
  relevantNow(ctx) { const m = derive(ctx); if (!m || !m.first || m.late) return false; const h = new Date((Math.floor(ctx.now / 1000) + ctx.state.off) * 1000).getUTCHours(); return m.first.hour - h <= 1; },
  render(ctx) {
    const f = ctx.family, m = derive(ctx), look = m && m.first ? WET : DRY, S = system(look), { t, second } = S;
    const root = { ...S.root, design: "rounded", align: "leading", spacing: 0 }, wide = f === "extraWide";
    const W = wide ? (ctx.width - 72) / 2 : ctx.width - 40, H = ctx.height;
    const refresh = S.round("arrow-clockwise", "Refresh", "refresh", null, { frameAlign: "topTrailing" });
    const label = (m ? "Umbrella " + (m.late ? "tomorrow" : "today") : "Umbrella") + " · " + SHORT;
    const yes = m ? (m.first ? "Yes" : "No") : "–";
    const lineText = m ? verdictLine(m, ctx, false) : (ctx.loadError ? "No forecast yet" : "Looking at the sky");
    if (f === "small") return VStack(root,
      HStack({ spacing: 4, ...LEFT }, second("Umbrella", 15, { fixedSize: true }), Spacer({ minLength: 4 }), second(SHORT, 15, { color: S.muted, lineLimit: 1, minScale: 0.8 })),
      HStack({ align: "center", spacing: 4, maxWidth: "infinity" },
        t(yes, 34, "bold", { accentable: true, contentTransition: "numericText" }),
        Spacer({ minLength: 0 }), umbrella(48, !!(m && m.first), look, !m)),
      Spacer({ minLength: 4 }),
      t(m ? verdictLine(m, ctx, true) : lineText, 15, "semibold", { lineLimit: 2, ...LEFT }));
    const top = (canopy, withRefresh = true) => ZStack({ align: "topTrailing", maxWidth: "infinity" },
      HStack({ align: "top", spacing: 12, maxWidth: "infinity" }, umbrella(canopy, !!(m && m.first), look, !m),
        VStack({ align: "leading", spacing: 0, ...LEFT }, second(label, 15, { lineLimit: 1, minScale: 0.8 }), t(yes, 34, "bold", { accentable: true, contentTransition: "numericText" }), t(lineText, 15, "semibold", { lineLimit: 2, ...LEFT }))),
      withRefresh ? refresh : null);
    // The hours of the window: 1 bar each, its height the chance of rain or snow. Wet hours are solid.
    // The data's licence (CC BY 4.0) asks for this credit.
    const credit = (font = 13) => second("Weather by Open-Meteo", font, { color: S.muted });
    const strip = (w, h, big) => { const n = m.hours.length, bw = big ? Math.min(12, (w - 2 * (n - 1)) / n) : 6, gap = (w - bw * n) / Math.max(1, n - 1);
      return VStack({ spacing: 4, maxWidth: "infinity" },
        HStack({ align: "bottom", spacing: gap, height: h, maxWidth: "infinity", label: "Chance of rain by hour" }, m.hours.map(x => Capsule({ fill: x.wet ? S.accent : { color: S.ink, opacity: 0.25 }, width: bw, height: Math.max(bw, h * x.p / 100) }))),
        HStack({ maxWidth: "infinity" }, second(hourText(m.hours[0].hour, ctx), 13, { color: S.muted }), Spacer(), big ? second("Chance of rain", 13, { color: S.muted }) : credit(13), Spacer(), second(hourText(m.hours[m.hours.length - 1].hour, ctx), 13, { color: S.muted }))); };
    if (!m) return ZStack({ ...root, align: "topTrailing" },
      VStack({ align: "leading", spacing: 0, ...FULL }, second(label, 15, { lineLimit: 1, minScale: 0.8 }), Spacer({ minLength: 8 }),
        HStack({ maxWidth: "infinity" }, umbrella(Math.min(W * 0.6, H - 110), false, look, true)), Spacer({ minLength: 8 }), t(lineText, 17, "semibold", LEFT)),
      refresh);
    if (f === "medium") return VStack(root, top(72), Spacer({ minLength: 6 }), strip(W, 16, false));
    const tile = (name, value) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(name, 15), t(value, 17, "semibold", { lineLimit: 1, minScale: 0.8 }));
    const tiles = Grid({ hSpacing: 16, vSpacing: 12 },
      GridRow(tile("Place", CITY.name), tile("Top chance", m.peak + "%")),
      GridRow(tile("Expected", amount(m.total, ctx)), tile("Wet hours", m.wet.length + " of " + m.hours.length)));
    const body = (barH, withTiles) => VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, top(96, !wide), Spacer({ minLength: 16 }), strip(W, barH, true), withTiles ? Spacer({ minLength: 16 }) : null, withTiles ? tiles : null);
    const days = rowH => List({ id: "days", spacing: 0 },
      Header({ height: 32, padding: { trailing: wide ? 32 : 0 } }, t("Next days", 17, "semibold", { minScale: 0.8, ...LEFT })),
      m.next.map(x => HStack({ spacing: 12, height: rowH, maxWidth: "infinity" },
        t(sayDay(x.day, ctx.locale, { weekday: "short" }), 15, "semibold", { width: 48, frameAlign: "leading" }),
        second(x.first ? x.kind + " from " + hourText(x.first.hour, ctx) : "Dry", 15, LEFT),
        Icon(x.first ? "umbrella" : "sun", { font: 17, color: x.first ? S.accent : S.gray, label: x.first ? "Umbrella" : "Dry" }))));
    if (f === "large") return VStack(root, body(H - 308, true), Spacer({ minLength: 8 }), credit(15));
    if (wide) return HStack({ ...root, align: "top", spacing: 32 }, VStack({ width: W, maxHeight: "infinity" }, body(H - 210, false), Spacer({ minLength: 8 }), credit(15)),
      ZStack({ align: "topTrailing", width: W, maxHeight: "infinity" }, VStack({ align: "leading", spacing: 0, ...FULL }, tiles, Spacer({ minLength: 16 }), days(56)), refresh));
    return VStack(root, body(64, true), Spacer({ minLength: 8 }), credit(15), Spacer({ minLength: 12 }), days(Math.min(56, Math.floor((H - 32 - 361 - 32) / 3))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const m = derive(ctx); return VStack({ spacing: 0 }, Icon("umbrella", { font: 20, label: "Umbrella" }), Text(!m ? "–" : m.first ? (m.startsNow ? "Now" : hourText(m.first.hour, ctx)) : "Dry", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const m = derive(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text((!m ? "Umbrella" : m.first ? "Umbrella: yes" : "No umbrella") + " · " + SHORT, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }),
      Text(!m ? "No forecast yet" : verdictLine(m, ctx, false), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(!m ? "" : (m.late ? "Tomorrow" : "Today") + ", top chance " + m.peak + "%", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => { const m = derive(ctx); return Text(!m ? "Umbrella forecast" : m.first ? "Umbrella " + (m.startsNow ? "now" : "from " + hourText(m.first.hour, ctx)) : "No umbrella " + (m.late ? "tomorrow" : "today")); },
  },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
  },
  leftOut: { small: ["refresh"] },
};
