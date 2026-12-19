// Shabbat Times: candle lighting and Havdalah for one set city, worked out on the phone. No location, no web requests.
// Candle lighting: 18 minutes before sunset on Friday, rounded down to the minute.
// Havdalah: nightfall on Saturday, when the sun is 8.5 degrees below the horizon (three small stars), rounded to the minute.
// Holidays (yom tov) have their own times, which this widget does not show.
// To use another city, change CITY: its name, a short name for small sizes, its latitude, longitude and time zone.
const CITY = { name: "New York", short: "NYC", lat: 40.7128, lon: -74.006, zone: "America/New_York" };
const CANDLE_MINUTES = 18, HAVDALAH_DEGREES = 8.5;

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const DAY = 86400000;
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));

// The sun on a Julian day: declination and equation of time. The moment it is `deg` below the horizon in the evening of a calendar day, as ms.
const R = Math.PI / 180, fix = (a, b) => ((a % b) + b) % b;
const sun = jd => { const D = jd - 2451545, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360), L = fix(q + 1.915 * Math.sin(g * R) + 0.02 * Math.sin(2 * g * R), 360), e = 23.439 - 0.00000036 * D;
  const ra = fix(Math.atan2(Math.cos(e * R) * Math.sin(L * R), Math.cos(L * R)) / R / 15, 24), eq = q / 15 - ra; return { decl: Math.asin(Math.sin(e * R) * Math.sin(L * R)) / R, eqt: eq - 24 * Math.round(eq / 24) }; };
const evening = (day, deg) => { let h = 18; for (let i = 0; i < 3; i++) { const s = sun(day + 2440587.5 + (h - CITY.lon / 15) / 24);
  const c = (-Math.sin(deg * R) - Math.sin(s.decl * R) * Math.sin(CITY.lat * R)) / (Math.cos(s.decl * R) * Math.cos(CITY.lat * R)); h = 12 - s.eqt + Math.acos(Math.max(-1, Math.min(1, c))) / R / 15; }
  return day * DAY + (h - CITY.lon / 15) * 3600000; };
// One Shabbat from its Friday: candle lighting and Havdalah.
const shabbat = friday => ({ friday, candles: Math.floor((evening(friday, 0.833) - CANDLE_MINUTES * 60000) / 60000) * 60000, havdalah: Math.round(evening(friday + 1, HAVDALAH_DEGREES) / 60000) * 60000 });
// This week's: the Friday on or before today if Shabbat has not ended yet, else the next one.
const current = ctx => { const today = dayOf(ctx.now, CITY.zone), back = (partsOf(today).weekday + 2) % 7, s = shabbat(today - back); return ctx.now < s.havdalah ? s : shabbat(s.friday + 7); };
const upcoming = (ctx, n) => Array.from({ length: n }, (_, i) => shabbat(current(ctx).friday + 7 * i));

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Two candles on deep navy: cream ink and candles, warm amber flames, lit from candle lighting to Havdalah.
const S = system({ ground: P("#1B2245", "#10152E"), well: P("#262F5C", "#1C2347"), ink: P("#F6EFE0", "#F6EFE0"), gray: P("#F6EFE0C7", "#F6EFE0B8"), accent: P("#F4B740", "#F4B740"), muted: P("#F6EFE0A8", "#F6EFE09E") });
const { t, second } = S;
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: CITY.zone }).format(new Date(ms));
const dayWord = (ctx, ms) => { const d = dayOf(ms, CITY.zone), today = dayOf(ctx.now, CITY.zone); return d === today ? "today" : d === today + 1 ? "tomorrow" : sayDay(d, ctx.locale, { weekday: "short" }); };
const lit = ctx => { const s = current(ctx); return ctx.now >= s.candles && ctx.now < s.havdalah; };

// The motif: two slim candles, their flames lit during Shabbat, unlit before.
const candles = (ctx, h) => { const on = lit(ctx), w = Math.round(h / 7), flame = h < 60 ? 17 : h < 110 ? 28 : 34;
  return HStack({ spacing: Math.round(w * 0.9), align: "bottom", height: h, label: on ? "Candles lit, it is Shabbat" : "Candles not lit yet" }, [0, 1].map(() =>
    VStack({ spacing: 2 }, Icon("flame", { font: flame, style: "fill", color: S.accent, opacity: on ? 1 : 0.25 }), RoundedRectangle({ radius: w / 3, fill: S.ink, width: w, height: h - flame * 1.2 - 2 })))); };
const hero = (ctx, font = 34) => { const s = current(ctx), on = lit(ctx);
  return VStack({ align: "leading", spacing: 2, ...LEFT }, second((on ? "Havdalah " + dayWord(ctx, s.havdalah) : "Candles " + dayWord(ctx, s.candles)) + " · " + CITY.short, 15, { minScale: 0.8 }),
    t(clock(ctx, on ? s.havdalah : s.candles), font, "bold", { color: S.accent, accentable: true, minScale: 0.7 }),
    second(on ? "Shabbat shalom" : "Havdalah " + dayWord(ctx, s.havdalah) + " " + clock(ctx, s.havdalah), 15, { minScale: 0.7 })); };
const row = (ctx, s, h) => HStack({ spacing: 12, height: h, maxWidth: "infinity" },
  S.chip(sayDay(s.friday, ctx.locale, { month: "short", day: "numeric" }), 15, { width: 72, height: 28, cornerRadius: 8, color: S.ground, padding: 0 }),
  HStack({ spacing: 6, ...LEFT }, Icon("flame", { font: 17, style: "fill", color: S.accent, label: "Candles" }), t(clock(ctx, s.candles), 15, "semibold", { monospacedDigit: true })),
  HStack({ spacing: 6 }, Icon("star-four", { font: 17, style: "fill", color: S.ink, label: "Havdalah" }), t(clock(ctx, s.havdalah), 15, "regular", { monospacedDigit: true })));
const list = (ctx, h, n) => List({ id: "weeks", spacing: 0 }, Header({ height: 32 }, t("Coming Shabbats", 17, "semibold", { ...LEFT, minScale: 0.8 })), upcoming(ctx, n).map(s => row(ctx, s, h)));
// The minutes of light on Fridays: how candle lighting moves over the next 8 weeks.
const trend = (ctx, w, h) => { const weeks = upcoming(ctx, 8), m = s => { const d = new Date(s.candles); const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: CITY.zone, hourCycle: "h23", hour: "numeric", minute: "numeric" }).formatToParts(d)) p[type] = +value; return p.hour * 60 + p.minute; };
  const first = m(weeks[0]), last = m(weeks[7]), word = last > first ? (last - first) + " min later" : last < first ? (first - last) + " min earlier" : "No change";
  return VStack({ align: "leading", spacing: 8, width: w, height: h }, HStack({ width: w }, t("Next 8 Fridays", 15, "semibold"), Spacer(), second(word, 13)),
    Chart({ type: "line", data: weeks.map((s, i) => ({ x: sayDay(s.friday, ctx.locale, { month: "short", day: "numeric" }) + "\u200b".repeat(i), y: m(s) })), color: S.accent, lineWidth: 3, mark: { at: 0, dot: 8 }, yAxis: false, xAxis: false, width: w, height: h - 28 - 26, label: "Candle lighting time over the next 8 Fridays" }),
    HStack({ width: w, height: 18 }, second(sayDay(weeks[0].friday, ctx.locale, { month: "short", day: "numeric" }) + " " + clock(ctx, weeks[0].candles), 13, { color: S.muted }), Spacer(),
      second(sayDay(weeks[7].friday, ctx.locale, { month: "short", day: "numeric" }) + " " + clock(ctx, weeks[7].candles), 13, { color: S.muted }))); };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 360,
  // A picture when the candles are lit, at Havdalah and at each midnight in the city, so Today and Tomorrow stay right.
  timeline(ctx) { const s = current(ctx), n = shabbat(s.friday + 7), d = dayOf(ctx.now, CITY.zone);
    const midnights = [1, 2, 3].map(k => { const day = d + k; let ms = day * DAY + 5 * 3600000; while (dayOf(ms - 60000, CITY.zone) >= day) ms -= 3600000; while (dayOf(ms, CITY.zone) < day) ms += 60000; return ms; });
    return [s.candles, s.havdalah, n.candles, ...midnights].map(ms => ms + 1000).filter(ms => ms > ctx.now).sort((a, b) => a - b).map(at => ({ at, state: {} })); },
  relevantNow(ctx) { const s = current(ctx); return (s.candles - ctx.now <= 2 * 3600000 && ctx.now < s.candles) || lit(ctx); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, root = { ...S.root, align: "leading", spacing: 0 }, s = current(ctx), on = lit(ctx);
    if (f === "small") return VStack({ ...root, spacing: 2 }, candles(ctx, 40), Spacer({ minLength: 4 }), second(on ? "Havdalah · " + CITY.short : "Candles · " + CITY.short, 15),
      t(clock(ctx, on ? s.havdalah : s.candles), 28, "bold", { color: S.accent, accentable: true, minScale: 0.8 }), second(on ? "Shabbat shalom" : (d => d[0].toUpperCase() + d.slice(1))(dayWord(ctx, s.candles)), 13));
    if (f === "medium") return HStack({ ...root, spacing: 20 }, candles(ctx, H - 40), VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "leading" }, hero(ctx, 28)));
    const top = HStack({ spacing: 20, height: 96 }, candles(ctx, 96), hero(ctx));
    if (f === "extraWide") { const cw = (W - 72) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 16, width: cw, maxHeight: "infinity" }, top, trend(ctx, cw, H - 40 - 96 - 16)),
        VStack({ width: cw, maxHeight: "infinity" }, list(ctx, (H - 40 - 32) / 6, 12))); }
    const rest = H - 40 - 96 - 16 - (f === "extraLarge" ? 150 + 16 : 0);
    return VStack({ ...root, spacing: 16 }, top, f === "extraLarge" ? trend(ctx, W - 40, 150) : null, VStack({ height: rest }, list(ctx, (rest - 32) / Math.max(4, Math.floor((rest - 32) / 40)), 12)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = current(ctx), on = lit(ctx); return VStack({ spacing: 0 }, Icon(on ? "star-four" : "flame", { font: 17, style: "fill", label: on ? "Havdalah" : "Candle lighting" }), Text(clock(ctx, on ? s.havdalah : s.candles).replace(/\s?[AP]M$/i, ""), { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6, monospacedDigit: true })); },
    rectangular: ctx => { const s = current(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Shabbat · " + CITY.short, { font: 15, weight: "semibold", lineLimit: 1 }),
      Text("Candles " + dayWord(ctx, s.candles) + " " + clock(ctx, s.candles), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text("Havdalah " + dayWord(ctx, s.havdalah) + " " + clock(ctx, s.havdalah), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const s = current(ctx), on = lit(ctx); return Text((on ? "Havdalah " + dayWord(ctx, s.havdalah) + " " + clock(ctx, s.havdalah) : "Candles " + dayWord(ctx, s.candles) + " " + clock(ctx, s.candles)), { lineLimit: 1, minScale: 0.6 }); },
  },
};
