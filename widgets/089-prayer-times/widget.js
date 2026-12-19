// Prayer Times: the five daily prayers for one set city, worked out on the phone. No location, no web requests.
// Method: Islamic Society of North America (ISNA): Fajr and Isha when the sun is 15 degrees below the horizon,
// Asr by the standard (Shafi, Maliki, Hanbali) shadow length, Maghrib at sunset. Prayer times are rounded up to the minute, sunrise down.
// To use another city, change CITY: its name, a short name for small sizes, its latitude, longitude and time zone.
const CITY = { name: "New York", short: "NYC", lat: 40.7128, lon: -74.006, zone: "America/New_York" };
const FAJR_ANGLE = 15, ISHA_ANGLE = 15, ASR_SHADOW = 1;   // ASR_SHADOW 2 gives the Hanafi Asr

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);

// The sun on a Julian day: its declination (degrees) and the equation of time (hours). The standard low-precision formulas, right to a minute.
const R = Math.PI / 180, fix = (a, b) => ((a % b) + b) % b;
const sun = jd => { const D = jd - 2451545, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360), L = fix(q + 1.915 * Math.sin(g * R) + 0.02 * Math.sin(2 * g * R), 360), e = 23.439 - 0.00000036 * D;
  const ra = fix(Math.atan2(Math.cos(e * R) * Math.sin(L * R), Math.cos(L * R)) / R / 15, 24), eq = q / 15 - ra; return { decl: Math.asin(Math.sin(e * R) * Math.sin(L * R)) / R, eqt: eq - 24 * Math.round(eq / 24) }; };
// The times of one calendar day in the city, as ms. Each is worked out twice, the second time with the sun at the first answer.
const timesOn = day => { const noon = s => 12 - s.eqt;
  const hourAngle = (deg, s) => Math.acos(Math.max(-1, Math.min(1, (-Math.sin(deg * R) - Math.sin(s.decl * R) * Math.sin(CITY.lat * R)) / (Math.cos(s.decl * R) * Math.cos(CITY.lat * R))))) / R / 15;
  const at = (guess, fn) => { let h = guess; for (let i = 0; i < 2; i++) h = fn(sun(day + 2440587.5 + (h - CITY.lon / 15) / 24)); return h; };
  const asrAngle = s => -Math.atan(1 / (ASR_SHADOW + Math.tan(Math.abs(CITY.lat - s.decl) * R))) / R;
  const h = [["Fajr", at(5, s => noon(s) - hourAngle(FAJR_ANGLE, s))], ["Sunrise", at(6, s => noon(s) - hourAngle(0.833, s))], ["Dhuhr", at(12, noon)],
    ["Asr", at(15, s => noon(s) + hourAngle(asrAngle(s), s))], ["Maghrib", at(17, s => noon(s) + hourAngle(0.833, s))], ["Isha", at(19, s => noon(s) + hourAngle(ISHA_ANGLE, s))]];
  return h.map(([name, hour]) => { const ms = day * DAY + (hour - CITY.lon / 15) * 3600000, round = name === "Sunrise" ? Math.floor : Math.ceil; return { name, at: round(ms / 60000) * 60000, prayer: name !== "Sunrise" }; }); };

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Crescent card in deep teal: cream ink, warm gold for the next prayer and the crescent.
const S = system({ ground: P("#0F4C4A", "#0A2E2D"), well: P("#0B3D3B", "#0F3B39"), ink: P("#F6F1E6", "#F6F1E6"), gray: P("#F6F1E6C7", "#F6F1E6B8"), accent: P("#F2C35E", "#F2C35E"), muted: P("#F6F1E6A8", "#F6F1E69E") });
const { t, second } = S;

const todayOf = ctx => dayOf(ctx.now, CITY.zone);
// The moment a calendar day starts in the city: its midnight, by the city's own clock.
const zoneOffset = ms => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: CITY.zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(ms))) p[type] = +value;
  return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - Math.floor(ms / 60000) * 60000; };
const midnightOf = day => day * DAY - zoneOffset(day * DAY + 12 * 3600000);
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: CITY.zone }).format(new Date(ms));
// The next prayer: today's, or tomorrow's Fajr after Isha.
const nextOf = ctx => { const d = todayOf(ctx); for (const day of [d, d + 1]) for (const x of timesOn(day)) if (x.prayer && x.at > ctx.now) return { ...x, day }; return null; };
const live = (ms, font, o = {}) => Text({ date: ms, style: "relative" }, { font, color: S.gray, monospacedDigit: true, lineLimit: 1, ...o });
const hero = (ctx, font = 34) => { const n = nextOf(ctx);
  return VStack({ align: "leading", spacing: 2, ...LEFT }, second("Next in " + CITY.short), t(n.name + " " + clock(ctx, n.at), font, "bold", { accentable: true, minScale: 0.7, color: S.accent }),
    HStack({ spacing: 4 }, second("in", 15), live(n.at, 15, { fixedSize: true }))); };
// The prayers of the day of the next one (tomorrow after Isha), the next in gold with a mark, sunrise quieter.
const rows = (ctx, h, font = 15) => { const n = nextOf(ctx), day = n ? n.day : todayOf(ctx);
  return timesOn(day).map(x => { const on = n && n.at === x.at;
    return HStack({ spacing: 8, height: h, maxWidth: "infinity", frameAlign: "leading" }, Icon(on ? "caret-right" : "circle", { font: 17, style: on ? "fill" : undefined, color: on ? S.accent : S.muted, width: 20, frameAlign: "leading", hidden: !on && !x.prayer, label: on ? "Next" : x.name }),
      t(x.name, font, on ? "bold" : x.prayer ? "regular" : "regular", { color: on ? S.accent : x.prayer ? S.ink : S.muted, ...LEFT }),
      t(clock(ctx, x.at), font, on ? "bold" : "regular", { color: on ? S.accent : x.prayer ? S.ink : S.muted, monospacedDigit: true })); }); };
// The day as a line from 6 hours before Fajr, with a mark for each prayer; those gone by filled, the next in gold.
const band = (ctx, w) => { const d = nextOf(ctx).day, start = timesOn(d)[0].at - 6 * 3600000, list = timesOn(d), n = nextOf(ctx), span = 24 * 3600000, x = ms => Math.max(0, Math.min(1, (ms - start) / span)) * (w - 12);
  return ZStack({ align: "leading", width: w, height: 16, label: "Today's prayers across the day" },
    Capsule({ fill: { color: S.ink, opacity: 0.18 }, width: w, height: 4 }),
    list.filter(p => p.prayer).map(p => { const next = n && n.at === p.at, gone = p.at <= ctx.now;
      return next || gone ? Circle({ fill: next ? S.accent : S.ink, width: 12, height: 12, offset: { x: x(p.at) } }) : Circle({ stroke: S.ink, lineWidth: 2, width: 10, height: 10, offset: { x: x(p.at) + 1 } }); })); };
const crescent = size => Icon("moon-stars", { font: size, style: "fill", color: S.accent, label: "Crescent" });
// The days ahead: Fajr, Maghrib and Isha for the next 5 days.
const week = (ctx, w) => { const d = nextOf(ctx).day, col = (w - 96) / 3;
  return VStack({ align: "leading", spacing: 4, width: w },
    HStack({ spacing: 0 }, t("Next days", 15, "semibold", { width: 96 }), ["Fajr", "Maghrib", "Isha"].map(n => t(n, 13, "semibold", { color: S.muted, width: col, textAlign: "trailing", frameAlign: "trailing" }))),
    daysFrom(d + 1, 5).map(day => { const x = timesOn(day); return HStack({ spacing: 0, height: 22 }, second(sayDay(day, ctx.locale), 13, { width: 96 }),
      [x[0], x[4], x[5]].map(p => t(clock(ctx, p.at), 13, "regular", { width: col, monospacedDigit: true, textAlign: "trailing", frameAlign: "trailing" }))); })); };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 360,
  // A picture at each prayer of today and tomorrow, so the next one moves on with the app closed.
  timeline(ctx) { const d = todayOf(ctx), at = [...timesOn(d), ...timesOn(d + 1)].map(x => x.at), days = [midnightOf(d + 1), midnightOf(d + 2)];
    return [...at, ...days].map(ms => ms + 1000).filter(ms => ms > ctx.now).sort((a, b) => a - b).slice(0, 14).map(ms => ({ at: ms, state: {} })); },
  relevantNow(ctx) { const n = nextOf(ctx); return !!n && n.at - ctx.now <= 15 * 60000; },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, root = { ...S.root, align: "leading", spacing: 0 }, n = nextOf(ctx);
    if (f === "small") return VStack({ ...root, spacing: 2 }, HStack({ spacing: 6 }, crescent(17), second("Next · " + CITY.short, 15, LEFT)), Spacer({ minLength: 4 }),
      t(n.name, 28, "bold", { color: S.accent, accentable: true, minScale: 0.8 }), t(clock(ctx, n.at), 20, "semibold", { monospacedDigit: true }), live(n.at, 13, { maxWidth: "infinity", frameAlign: "leading" }));
    if (f === "medium") return HStack({ ...root, spacing: 16, align: "top" }, VStack({ align: "leading", spacing: 2, width: 112, maxHeight: "infinity" }, crescent(28), Spacer({ minLength: 4 }),
        second("Next · " + CITY.short, 15), t(n.name, 28, "bold", { color: S.accent, accentable: true, minScale: 0.8 }), live(n.at, 13, { maxWidth: "infinity", frameAlign: "leading" })),
      VStack({ spacing: 0, ...FULL }, rows(ctx, (H - 40) / 6, 13)));
    const top = HStack({ spacing: 16, height: 96, align: "center" }, crescent(64), hero(ctx));
    if (f === "extraWide") { const cw = (W - 72) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 16, width: cw, maxHeight: "infinity" }, top, band(ctx, cw), Spacer({ minLength: 0 }), second(CITY.name + " · ISNA method", 13, { color: S.muted })),
        VStack({ spacing: 0, width: cw, maxHeight: "infinity" }, t(nextOf(ctx).day === todayOf(ctx) ? "Today" : "Tomorrow", 17, "semibold", { ...LEFT, height: 32 }), rows(ctx, (H - 40 - 32) / 6))); }
    const room = H - 40 - 96 - 16 - 16 - 16;
    if (f === "large") return VStack({ ...root, spacing: 16 }, top, band(ctx, W - 40), VStack({ spacing: 0 }, rows(ctx, room / 6)));
    return VStack({ ...root, spacing: 16 }, top, band(ctx, W - 40), VStack({ spacing: 0 }, rows(ctx, 30)), Spacer({ minLength: 0 }), week(ctx, W - 40));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = nextOf(ctx); return VStack({ spacing: 0 }, Text(n.name, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }), Text(clock(ctx, n.at).replace(/\s?[AP]M$/i, ""), { font: 15, lineLimit: 1, minScale: 0.6, monospacedDigit: true })); },
    rectangular: ctx => { const n = nextOf(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(n.name + " " + clock(ctx, n.at), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text({ date: n.at, style: "relative" }, { font: 15, lineLimit: 1 }), Text(CITY.short + " · next prayer", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const n = nextOf(ctx); return Text(n.name + " " + clock(ctx, n.at) + " · " + CITY.short, { lineLimit: 1, minScale: 0.6 }); },
  },
};
