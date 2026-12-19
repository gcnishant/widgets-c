// Holiday Countdown: days until the next US federal holiday, worked out on the phone. Nothing is fetched.
// A holiday on a Saturday is observed (the day off) on the Friday before, one on a Sunday on the Monday after.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, hero, ground, well, accent, muted, root: base } = system({ ground: P("#FEC4BE", "#431614"), well: P("#FFABA3", "#572220"), ink: P("#371210", "#FFEDEB"), gray: P("#371210BF", "#FFEDEBB8"), accent: P("#8A0314", "#FFB0A9"), muted: P("#371210B8", "#FFEDEB9E") });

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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// The 11 federal holidays (5 U.S.C. 6103). weekday: 0 is Sunday. n: the nth such weekday of the month, -1 the last.
const nth = (y, m, wd, n) => { if (n < 0) { const last = dayAt(y, m + 1, 0); return last - (partsOf(last).weekday - wd + 7) % 7; } const first = dayAt(y, m, 1); return first + (wd - partsOf(first).weekday + 7) % 7 + 7 * (n - 1); };
// name: the official name. short: for a hero label. tiny: for the small widget and the Lock Screen line.
const TINY = ["New Year's Day", "MLK Day", "Presidents Day", "Memorial Day", "Juneteenth", "July 4th", "Labor Day", "Columbus Day", "Veterans Day", "Thanksgiving", "Christmas"];
const RULES = [
  ["New Year's Day", "New Year's Day", y => dayAt(y, 1, 1)],
  ["Martin Luther King Jr. Day", "MLK Day", y => nth(y, 1, 1, 3)],
  ["Washington's Birthday", "Washington's Birthday", y => nth(y, 2, 1, 3)],
  ["Memorial Day", "Memorial Day", y => nth(y, 5, 1, -1)],
  ["Juneteenth", "Juneteenth", y => dayAt(y, 6, 19)],
  ["Independence Day", "Independence Day", y => dayAt(y, 7, 4)],
  ["Labor Day", "Labor Day", y => nth(y, 9, 1, 1)],
  ["Columbus Day", "Columbus Day", y => nth(y, 10, 1, 2)],
  ["Veterans Day", "Veterans Day", y => dayAt(y, 11, 11)],
  ["Thanksgiving Day", "Thanksgiving", y => nth(y, 11, 4, 4)],
  ["Christmas Day", "Christmas Day", y => dayAt(y, 12, 25)],
];
const observed = d => { const wd = partsOf(d).weekday; return wd === 6 ? d - 1 : wd === 0 ? d + 1 : d; };
const holidaysOf = y => RULES.map(([name, short, rule], i) => { const day = rule(y), off = observed(day); return { name, short, tiny: TINY[i], day, off, first: Math.min(day, off), last: Math.max(day, off) }; });
// Upcoming holidays, the nearest first. One stays until both its date and its day off have passed.
const upcoming = today => { const y = partsOf(today).year; return [...holidaysOf(y), ...holidaysOf(y + 1)].filter(h => h.last >= today).sort((a, b) => a.first - b.first); };

const offNote = (h, ctx, today) => h.off === h.day ? null : h.off === today ? "Day off today" : h.off < today ? "Day off was " + sayDay(h.off, ctx.locale) : "Day off " + sayDay(h.off, ctx.locale);
const verdict = (h, today) => today >= h.first ? "Today" : count(h.day - today, "day");   // "Today" from the day off through the date itself
const page = (h, w, hgt, big, ctx) => VStack({ spacing: 0, width: w, height: hgt, background: well, cornerRadius: big ? "concentric" : 10, clip: big ? undefined : "concentric" },
  ZStack({ height: big ? 28 : 20, maxWidth: "infinity", background: accent }, t(sayDay(h.day, ctx.locale, { month: "short" }), 15, "bold", { color: ground })),
  t(partsOf(h.day).n, big ? 48 : 28, "bold", { maxHeight: "infinity" }),
  big ? second(sayDay(h.day, ctx.locale, { weekday: "long" }), 15, { padding: { bottom: 10 } }) : null);
const row = (h, ctx, today, rh, first) => HStack({ spacing: 8, height: rh, maxWidth: "infinity" },
  VStack({ align: "leading", spacing: 4, ...LEFT }, t(h.name, 13, "semibold"), second(sayDay(h.day, ctx.locale, { weekday: "short", month: "short", day: "numeric", year: "numeric" }) + (h.off !== h.day ? " · off " + sayDay(h.off, ctx.locale, { weekday: "short" }) : ""), 13)),
  t(h.day <= today ? "Today" : count(h.day - today, "day"), 13, "semibold", { fixedSize: true }));

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const today = dayOf(ctx.now, ctx.timeZone), list = upcoming(today), h = list[0], f = ctx.family, note = offNote(h, ctx, today);
    if (f === "small") { const n = today >= h.first ? 0 : h.day - today;
      return VStack({ ...base, align: "leading", spacing: 4 },
        HStack({ spacing: 10, maxWidth: "infinity" }, page(h, 44, 50, false, ctx),
          n === 0 ? t("Today", 20, "bold", { accentable: true, ...LEFT }) : VStack({ align: "leading", spacing: 0, ...LEFT }, t(n, 34, "bold", { contentTransition: "numericText", accentable: true }), second(n === 1 ? "day" : "days", 15))),
        Spacer({ minLength: 0 }), t(h.tiny, 15, "semibold", LEFT), second(note || sayDay(h.day, ctx.locale, { weekday: "long" }), 13)); }
    const big = f === "medium", th = big ? 122 : 64;
    const top = big ? HStack({ spacing: 16, height: th, maxWidth: "infinity" }, page(h, 104, 122, true, ctx),
      VStack({ align: "leading", spacing: 4, ...LEFT, maxHeight: "infinity" }, hero(h.name, verdict(h, today)), second(note || "Then " + list[1].name, 15, { lineLimit: 2 }), Spacer({ minLength: 0 })))
      : HStack({ spacing: 16, height: th, maxWidth: "infinity" }, page(h, 56, 64, false, ctx), VStack({ align: "leading", spacing: 2, ...LEFT }, second(h.short, 15, { minScale: 0.8 }), t(verdict(h, today), 34, "bold", { contentTransition: "numericText", accentable: true })),
        VStack({ align: "trailing", spacing: 2, hidden: !note }, second("Day off", 15), t(note ? sayDay(h.off, ctx.locale) : "", 15, "semibold")));
    if (f === "medium") return VStack({ ...base }, top);
    const y = partsOf(today).year, year = holidaysOf(y), past = year.filter(x => x.last < today).length;
    const yearBlock = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t(past + " of 11 holidays passed in " + y, 15, "semibold"),
      Dots({ data: year.map(x => (x.last < today ? 1 : 0)), columns: 11, gap: 0.35, color: accent, empty: { color: accent, opacity: 0.2 }, today: year.some(x => x.last >= today) ? year.findIndex(x => x.last >= today) : undefined, maxWidth: "infinity", height: 24 }));
    const rows = list.slice(1, 12);
    const lst = (room, n) => List({ id: "holidays", spacing: 0 }, Header({ height: 32 }, t("Coming up", 17, "semibold", { ...LEFT, minScale: 0.88 })), rows.map(x => row(x, ctx, today, (room - 32) / n)));
    if (f === "extraWide")
      return HStack({ ...base, align: "top", spacing: 32 }, VStack({ spacing: 16, width: 335 }, top, yearBlock, Spacer({ minLength: 0 })), VStack({ width: 335, maxHeight: "infinity" }, lst(ctx.height - 40, 5)));
    const xl = f === "extraLarge", room = ctx.height - 40 - th - 16 - (xl ? 72 : 0);
    return VStack({ ...base, spacing: 16 }, top, xl ? yearBlock : null, lst(room, Math.floor((room - 32) / 48)));
  },
  lockScreen: {
    circular: ctx => { const today = dayOf(ctx.now, ctx.timeZone), h = upcoming(today)[0], n = today >= h.first ? 0 : h.day - today;
      return VStack({ spacing: 0 }, Text(n === 0 ? "Holiday" : n === 1 ? "day" : "days", { font: 12, color: "secondary", lineLimit: 1, minScale: 0.6 }), Text(n === 0 ? "Today" : String(n), { font: n === 0 ? 14 : 24, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const today = dayOf(ctx.now, ctx.timeZone), h = upcoming(today)[0];
      return VStack({ align: "leading", spacing: 0, ...LEFT }, Text(h.name, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(h.day === today ? "Today" : today >= h.first ? "Day off today" : "In " + count(h.day - today, "day"), { font: 15, lineLimit: 1 }),
        Text(today >= h.first && h.day !== today ? sayDay(h.day, ctx.locale) : offNote(h, ctx, today) || sayDay(h.day, ctx.locale), { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => { const today = dayOf(ctx.now, ctx.timeZone), h = upcoming(today)[0]; return Text(today >= h.first ? h.tiny + " today" : h.tiny + " · " + count(h.day - today, "day"), { lineLimit: 1 }); },
  },
  extraWide: ctx => widget.render(ctx),
};
