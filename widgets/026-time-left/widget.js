// Time Left: how much of today, this week, this month and this year has passed, with the time left for each.
// A clock widget: no data, no buttons. Timeline entries every 15 minutes keep the bars moving between reloads.
// The week starts on the locale's first day (Intl.Locale weekInfo), else Monday.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000, HOUR = 3600000, MIN = 60000, STEP = 15 * MIN;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));

// The wall clock of the zone, as ms counted as if it were UTC: days and months then add as plain numbers.
const wallOf = (now, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date(now))) p[type] = +value; return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second); };
const tag = locale => String(locale || "en-US").replace(/_/g, "-");
const firstWeekday = locale => { try { const l = new Intl.Locale(tag(locale)), w = l.weekInfo ?? l.getWeekInfo?.(); if (w?.firstDay >= 1 && w.firstDay <= 7) return w.firstDay % 7; } catch (e) {} return 1; };   // 0 Sunday, 1 Monday
const spans = ctx => {
  const w = wallOf(ctx.now, ctx.timeZone), today = Math.floor(w / DAY), { year, month, weekday } = partsOf(today), start = today - (weekday - firstWeekday(ctx.locale) + 7) % 7;
  const span = (name, from, to) => { const all = (to - from) * DAY, gone = Math.min(Math.max(w - from * DAY, 0), all); return { name, f: gone / all, pct: share(gone, all), left: all - gone, from, to, today }; };
  return [span("Today", today, today + 1), span("This week", start, start + 7), span("This month", dayAt(year, month, 1), dayAt(year, month + 1, 1)), span("This year", dayAt(year, 1, 1), dayAt(year + 1, 1, 1))];
};
const sayLeft = (ms, short) => { ms = Math.round(ms / MIN) * MIN; const d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / HOUR), m = Math.floor(ms % HOUR / MIN);
  return (d >= 7 ? count(d, "day") : d ? (short ? d + " d" : count(d, "day")) + (h ? " " + h + " h" : "") : h ? h + " h" + (m ? " " + m + " min" : "") : Math.max(m, 1) + " min") + " left"; };

const P = (light, dark) => ({ light, dark });
const { t, second, hero, root: base, ink, accent } = system({ ground: P("#99EBAA", "#042F12"), well: P("#7CDD93", "#0D401E"), ink: P("#04270F", "#E7F7E9"), gray: P("#04270FBF", "#E7F7E9B8"), accent: P("#005725", "#86DF9A"), muted: P("#04270FB8", "#E7F7E99E") });
const TRACK = { color: ink, opacity: 0.18 };
// A bar: the share passed fills a capsule track from the leading edge.
const bar = (f, w, h) => ZStack({ align: "leading", width: w, height: h, clip: "capsule", label: Math.round(f * 100) + " percent passed" },
  Capsule({ fill: TRACK, width: w, height: h }), Rectangle({ fill: accent, width: Math.max(0, Math.min(1, f)) * w, height: h, accentable: true }));
const head = (s, font) => HStack({ spacing: 8, maxWidth: "infinity" }, t(s.name, font, "semibold"), Spacer({ minLength: 0 }), t(s.pct + "%", font, "semibold", { monospacedDigit: true, contentTransition: "numericText" }));
const until = (s, loc) => s.name === "Today" ? "" : " · until " + (s.name === "This week" ? sayDay(s.to, loc, { weekday: "short" }) : sayDay(s.to, loc, { month: "short", day: "numeric" }));
const row = (s, w, loc) => VStack({ align: "leading", spacing: 6, width: w }, head(s, 15), bar(s.f, w, 10), second(sayLeft(s.left) + until(s, loc)));
const yearTop = (y, w) => VStack({ align: "leading", spacing: 8, width: w },
  HStack({ align: "top", spacing: 8, maxWidth: "infinity" }, hero("This year", y.pct + "%", 48), Spacer({ minLength: 0 }),
    VStack({ align: "trailing", spacing: 6, padding: { top: 20 } }, t(sayLeft(y.left), 15, "semibold"), second("Day " + (y.today - y.from + 1) + " of " + (y.to - y.from)))),
  bar(y.f, w, 12));
// The year in days: each past day full, today as far as it has gone, the rest empty.
const yearDots = (y, w, cols) => { const n = y.to - y.from, i = y.today - y.from, dayF = spansDay(y);
  return VStack({ align: "leading", spacing: 8, width: w }, second(partsOf(y.from).year + ", day by day"),
    Dots({ data: Array.from({ length: n }, (_, k) => (k < i ? 1 : k === i ? Math.max(0.2, dayF) : 0)), columns: cols, gap: 0.3, color: accent, today: i, width: w, height: Math.ceil(n / cols) * w / cols, label: "Day " + (i + 1) + " of " + n })); };
const spansDay = y => y.f * (y.to - y.from) - (y.today - y.from);
const big = (ctx, w) => { const [d, wk, m, y] = spans(ctx), loc = tag(ctx.locale);
  return [yearTop(y, w), Spacer({ minLength: 16 }), row(d, w, loc), Spacer({ minLength: 12 }), row(wk, w, loc), Spacer({ minLength: 12 }), row(m, w, loc)]; };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 300,
  // 1 picture at each quarter hour for the next 12 hours: 1% of a day is about 14 minutes.
  timeline(ctx) { const first = Math.ceil((ctx.now + 1000) / STEP) * STEP; return Array.from({ length: 48 }, (_, i) => ({ at: first + i * STEP, state: {} })); },
  render(ctx) {
    const f = ctx.family, W = ctx.width - 40, root = { ...base, align: "leading", spacing: 0 }, all = spans(ctx), y = all[3];
    if (f === "small") return VStack(root, hero("This year", y.pct + "%", 48), Spacer({ minLength: 6 }), bar(y.f, W, 10), Spacer({ minLength: 6, maxHeight: 6 }), second(sayLeft(y.left)));
    if (f === "medium") { const lw = 104, rw = W - lw - 16, bw = rw - 44;
      // The year leads at the left; today, the week and the month stand at the right, each bar the same width.
      const line = s => VStack({ align: "leading", spacing: 4, width: rw },
        HStack({ spacing: 6, maxWidth: "infinity" }, t(s.name, 13, "semibold"), Spacer({ minLength: 0 }), second(sayLeft(s.left, true), 13)),
        HStack({ spacing: 8, maxWidth: "infinity" }, bar(s.f, bw, 8), t(s.pct + "%", 13, "semibold", { width: 36, textAlign: "trailing", frameAlign: "trailing", monospacedDigit: true })));
      return HStack({ ...root, align: "top", spacing: 16 }, VStack({ align: "leading", spacing: 0, width: lw, maxHeight: "infinity" }, hero("This year", y.pct + "%", 34), Spacer({ minLength: 6 }), bar(y.f, lw, 8), Spacer({ minLength: 6, maxHeight: 6 }), second(sayLeft(y.left), 13)),
        VStack({ align: "leading", spacing: 0, width: rw, maxHeight: "infinity" }, line(all[0]), Spacer({ minLength: 4 }), line(all[1]), Spacer({ minLength: 4 }), line(all[2]))); }
    if (f === "extraWide") { const cw = (W - 32) / 2;
      return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, big(ctx, cw)), VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, Spacer({ minLength: 0 }), yearDots(y, cw, 23), Spacer({ minLength: 0 }))); }
    if (f === "extraLarge") return VStack(root, big(ctx, W), Spacer({ minLength: 16 }), yearDots(y, W, 28));
    return VStack(root, big(ctx, W));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const y = spans(ctx)[3]; return Gauge({ value: y.f, min: 0, max: 1, label: "Year", valueLabel: y.pct + "%", style: "circularCapacity" }); },
    rectangular: ctx => { const y = spans(ctx)[3]; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Year " + y.pct + "% done", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }), Text(sayLeft(y.left), { font: 15, lineLimit: 1, minScale: 0.6 }), Progress({ value: y.f, total: 1 })); },
    inline: ctx => { const y = spans(ctx)[3], d = Math.floor(y.left / DAY); return Text("Year " + y.pct + "% · " + (d ? count(d, "day") + " left" : "last day"), { lineLimit: 1, minScale: 0.6 }); },
  },
};
