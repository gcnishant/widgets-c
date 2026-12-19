// Daylight: sunrise, sunset and day length for one set city, worked out on the phone. No location, no web requests.
// To use another city, change CITY: its name, a short name for small sizes, its latitude, longitude and time zone.
const CITY = { name: "New York", short: "NYC", lat: 40.7128, lon: -74.006, zone: "America/New_York" };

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

// The sun on a calendar day (the sunrise equation, right to about a minute). alt -0.833 is sunrise and sunset, -6 first and last light.
const sunOn = (day, alt = -0.833) => {
  const r = Math.PI / 180, Js = day - 10957 - CITY.lon / 360, M = ((357.5291 + 0.98560028 * Js) % 360 + 360) % 360;
  const C = 1.9148 * Math.sin(M * r) + 0.02 * Math.sin(2 * M * r) + 0.0003 * Math.sin(3 * M * r), L = (M + C + 282.9372) % 360;
  const Jt = 2451545 + Js + 0.0053 * Math.sin(M * r) - 0.0069 * Math.sin(2 * L * r), dec = Math.asin(Math.sin(L * r) * Math.sin(23.4397 * r));
  const cw = (Math.sin(alt * r) - Math.sin(CITY.lat * r) * Math.sin(dec)) / (Math.cos(CITY.lat * r) * Math.cos(dec)), ms = J => (J - 2440587.5) * DAY;
  if (!(cw >= -1 && cw <= 1)) return { noon: ms(Jt), rise: null, set: null, length: cw < -1 ? DAY : 0, L };
  const w = Math.acos(cw) / r / 360; return { noon: ms(Jt), rise: ms(Jt - w), set: ms(Jt + w), length: 2 * w * DAY, L };
};

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// Sun arc: white ground, deep warm ink, the sun and the part of the sky it has crossed in orange.
const GROUND = P("#FFFFFF", "#15130F"), INK = P("#2A2118", "#F3ECE4"), GRAY = P("#2A2118B3", "#F3ECE4B3"), MUTED = P("#2A21189E", "#F3ECE48C"), SUN = P("#E8820E", "#FFA53D"), TRACK = { color: INK, opacity: 0.15 }, DOME = P("#FFF1E0", "#2A2218"), NIGHT = { color: INK, opacity: 0.3 };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, tint: SUN, color: INK, lineGap: 3, padding: 4, design: "rounded", ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const todayOf = ctx => dayOf(ctx.now, CITY.zone);
const clock = (ctx, ms) => (ms == null ? "None" : formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: CITY.zone }).format(new Date(ms)));
const hm = ms => { const m = Math.round(ms / 60000); return Math.floor(m / 60) + "h " + (m % 60) + "m"; };
const change = sec => { const a = Math.round(Math.abs(sec)); if (a < 1) return "Same as yesterday"; const words = a < 60 ? a + " sec" : Math.floor(a / 60) + " min " + (a % 60) + " sec"; return words + (sec > 0 ? " longer" : " shorter") + " than yesterday"; };
const today = ctx => sunOn(todayOf(ctx));
// What comes next: sunrise, sunset, or tomorrow's sunrise.
const next = ctx => { const s = today(ctx); if (s.rise && ctx.now < s.rise) return { word: "Sunrise", at: s.rise }; if (s.set && ctx.now < s.set) return { word: "Sunset", at: s.set }; return { word: "Sunrise", at: sunOn(todayOf(ctx) + 1).rise }; };
const nextLine = ctx => { const n = next(ctx); return n.word + " " + clock(ctx, n.at); };
const hero = (ctx, label, font) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(label), t(hm(today(ctx).length), font, "bold", { accentable: true, contentTransition: "numericText", ...LEFT }));

// The arc of the sun from sunrise (left) to sunset (right), the part crossed in orange, the sun where it is now.
const arc = (ctx, w, h) => {
  const s = today(ctx), sr = Math.max(6, Math.round(h / 9)), lw = Math.max(4, Math.round(h / 16)), cy = h - lw / 2 - 1, R = Math.min(w / 2 - sr - 1, cy - sr - 1);
  const up = s.rise && ctx.now >= s.rise && ctx.now < s.set, f = !s.rise ? 0 : ctx.now <= s.rise ? 0 : ctx.now >= s.set ? 1 : (ctx.now - s.rise) / (s.set - s.rise);
  const share = Math.min(w, h), cx = 0.5, cyS = cy / h, rS = R / share, from = [["M", cx - R / w, cyS]];
  const a = Math.PI * (1 + f), x = w / 2 + R * Math.cos(a) - sr, y = cy + R * Math.sin(a) - sr;
  return ZStack({ align: "topLeading", width: w, height: h, label: up ? "Sun is up, sets at " + clock(ctx, s.set) : "Sun is down, rises at " + clock(ctx, next(ctx).at) },
    Path({ d: [...from, ["A", cx, cyS, rS, 180, 360], ["Z"]], fill: DOME, width: w, height: h }),
    Path({ d: [["M", 0, cyS], ["L", 1, cyS]], stroke: NIGHT, lineWidth: 2, width: w, height: h }),
    Path({ d: [...from, ["A", cx, cyS, rS, 180, 360]], stroke: TRACK, lineWidth: lw, lineCap: "round", width: w, height: h }),
    f > 0 ? Path({ d: [...from, ["A", cx, cyS, rS, 180, 180 + 180 * f]], stroke: SUN, lineWidth: lw, lineCap: "round", width: w, height: h, accentable: true }) : null,
    Circle({ fill: up ? SUN : NIGHT, width: 2 * sr, height: 2 * sr, offset: { x, y }, accentable: up }));
};
const ends = (ctx, w) => HStack({ width: w }, t(clock(ctx, today(ctx).rise), 13, "semibold", { color: MUTED }), Spacer(), t(clock(ctx, today(ctx).set), 13, "semibold", { color: MUTED }));
// The times of the day, the next one in bold.
const times = (ctx, w) => { const d = todayOf(ctx), s = today(ctx), c = sunOn(d, -6), n = next(ctx);
  const rows = [["First light", c.rise], ["Sunrise", s.rise], ["Solar noon", s.noon], ["Sunset", s.set], ["Last light", c.set]];
  return VStack({ spacing: 4, width: w }, rows.map(([label, at]) => { const on = at === n.at;
    return HStack({ height: 20 }, t(label, 15, on ? "semibold" : "regular", { color: on ? INK : GRAY }), Spacer(), t(clock(ctx, at), 15, on ? "semibold" : "regular", { color: on ? INK : GRAY, monospacedDigit: true })); })); };
// The year: day length on the 15th of each month, this month in orange, with the longest and shortest days.
const year = (ctx, w, h) => { const y = partsOf(todayOf(ctx)).year, m = partsOf(todayOf(ctx)).month;
  const data = Array.from({ length: 12 }, (_, i) => ({ x: sayDay(dayAt(y, i + 1, 15), "en-US", { month: "narrow" }) + "\u200b".repeat(i), y: Math.round(sunOn(dayAt(y, i + 1, 15)).length / 360000) / 10 }));
  // The solstices: the days when the sun's longitude is nearest 90 and 270 degrees. North of the equator 90 is the longest day.
  const lon = d => sunOn(d).L + 3.825e-5 * (d - 10957);   // the sun's longitude, moved from the year 2000 to today's equinox (precession)
  const near = deg => { let best = dayAt(y, 1, 1); for (let d = best; d < dayAt(y + 1, 1, 1); d++) if (Math.abs(lon(d) - deg) < Math.abs(lon(best) - deg)) best = d; return best; };
  const hi = near(CITY.lat >= 0 ? 90 : 270), lo = near(CITY.lat >= 0 ? 270 : 90);
  const fmt = d => sayDay(d, ctx.locale, { month: "short", day: "numeric" });
  return VStack({ align: "leading", spacing: 8, width: w },
    HStack({ maxWidth: "infinity" }, t("Through " + y, 15, "semibold"), Spacer(), second("hours a day", 13)),
    Chart({ type: "bar", data, color: SUN, highlight: m - 1, barRadius: 4, yAxis: false, axisColor: MUTED, height: h, maxWidth: "infinity", label: "Day length by month, longest in June, shortest in December" }),
    HStack({ maxWidth: "infinity" }, second("Longest " + fmt(hi), 13), Spacer(), second("Shortest " + fmt(lo), 13)));
};

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  // Pictures ahead: each midnight, sunrise, sunset, and every 90 minutes while the sun is up, for today and tomorrow.
  timeline(ctx) { const d0 = todayOf(ctx), at = [];
    for (let d = d0; d <= d0 + 1; d++) { const s = sunOn(d); at.push(dayToMidnight(d));
      if (s.rise) { at.push(s.rise + 1000, s.set + 1000); for (let x = s.rise + 90 * 60000; x < s.set; x += 90 * 60000) at.push(x); } }
    return at.filter(x => x > ctx.now).sort((a, b) => a - b).slice(0, 30).map(x => ({ at: x, state: {} })); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height;
    const BASE = { ...ROOT, align: "leading", spacing: 0 };
    if (f === "small") return VStack(BASE, hero(ctx, CITY.short + " daylight", 28), Spacer({ minLength: 4 }), arc(ctx, W - 40, 40), Spacer({ minLength: 4 }), second(nextLine(ctx), 15, { minScale: 0.8, ...LEFT }));
    if (f === "medium") return HStack({ ...ROOT, spacing: 12, align: "center" },
      VStack({ align: "leading", spacing: 4, ...FULL }, hero(ctx, CITY.name + " daylight", 28), Spacer({ minLength: 4 }),
        VStack({ align: "leading", spacing: 10, ...LEFT }, second("Sunrise " + clock(ctx, today(ctx).rise), 15, LEFT), second("Sunset " + clock(ctx, today(ctx).set), 15, LEFT))),
      arc(ctx, 150, 100));
    const head = w => VStack({ align: "leading", spacing: 4, width: w }, hero(ctx, CITY.name + " daylight", 34), second(change((today(ctx).length - sunOn(todayOf(ctx) - 1).length) / 1000), 15, LEFT));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...ROOT, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, head(col), Spacer({ minLength: 16 }), arc(ctx, col, Math.min(170, H - 40 - 110))),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, times(ctx, col), Spacer({ minLength: 16 }), year(ctx, col, 96))); }
    if (f === "extraLarge") return VStack(BASE, head(W - 40), Spacer({ minLength: 16 }), arc(ctx, W - 40, 120), Spacer({ minLength: 16 }), times(ctx, W - 40), Spacer({ minLength: 16 }), year(ctx, W - 40, 90));
    return VStack(BASE, head(W - 40), Spacer({ minLength: 16 }), arc(ctx, W - 40, Math.max(80, H - 40 - 232)), Spacer({ minLength: 16 }), times(ctx, W - 40));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon("sun-horizon", { font: 20, style: "fill", label: next(ctx).word }), Text(clock(ctx, next(ctx).at).replace(/\s?[AP]M$/i, ""), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(CITY.short + " daylight " + hm(today(ctx).length), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text("Sunrise " + clock(ctx, today(ctx).rise), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text("Sunset " + clock(ctx, today(ctx).set), { font: 15, lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text(CITY.short + " " + nextLine(ctx).toLowerCase(), { lineLimit: 1, minScale: 0.6 }),
  },
};
// Midnight at the start of a calendar day in the city's zone, as ms (a second after, so the new day shows).
function dayToMidnight(d) { const guess = d * DAY; let at = guess; for (let h = -14; h <= 14; h++) { const x = guess - h * 3600000; if (dayOf(x, CITY.zone) === d && dayOf(x - 3600000, CITY.zone) === d - 1) { at = x; break; } } return at + 1000; }
