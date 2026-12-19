// Payday Countdown: days until the next payday, worked out on this iPhone from a pay schedule. No amounts, nothing is sent anywhere.
// SET UP HERE. Tell Claude your pay schedule and it fills this in. PAYDAY is one of:
//   { every: "2 weeks", from: "2026-01-02" }   every 2 weeks, counted from any one payday you know (YYYY-MM-DD)
//   { every: "week", from: "2026-01-02" }      every week, counted from any one payday you know
//   { every: "month", day: 15 }                 once a month on that day; a day past the month's end means its last day
//   { every: "semi-month", days: [1, 15] }      twice a month on those days, with the same rule for a short month
const PAYDAY = { every: "2 weeks", from: "2026-01-02" };
const WEEKEND_TO_FRIDAY = true; // a payday that falls on a Saturday or Sunday comes on the Friday before

// Dates, from the skill's tested functions. A day is a whole number: calendar days since Jan 1 1970.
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
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// The schedule: every payday from 70 days before today to 400 days after, sorted, each moved off the weekend.
const offWeekend = day => { if (!WEEKEND_TO_FRIDAY) return day; const w = partsOf(day).weekday; return w === 6 ? day - 1 : w === 0 ? day - 2 : day; };
const paydaysAround = (today, plan = PAYDAY) => {
  const every = String(plan?.every ?? "").toLowerCase().trim(), lo = today - 70, hi = today + 400, out = [];
  const weeks = every.match(/^(\d+)?\s*-?\s*weeks?$/) || (every === "weekly" ? [0, "1"] : every === "biweekly" || every === "fortnight" ? [0, "2"] : null);
  if (weeks) {
    const step = 7 * Math.max(1, +(weeks[1] || 1)), a = dayOf(plan.from, "UTC");
    if (isNaN(a)) return [];
    for (let d = a + Math.floor((lo - a) / step) * step; d <= hi + 7; d += step) out.push(d);
  } else {
    const days = /semi|twice/.test(every) ? (Array.isArray(plan.days) && plan.days.length ? plan.days : [1, 15]) : /month/.test(every) ? [plan.day ?? 1] : [];
    const start = partsOf(lo);
    for (let i = 0; i < 16; i++) {
      const y = start.year + Math.floor((start.month - 1 + i) / 12), m = (start.month - 1 + i) % 12 + 1, dim = daysInMonth(y, m);
      for (const n of days) { const k = n === "last" ? 31 : Math.round(+n); if (k >= 1) out.push(dayAt(y, m, Math.min(k, dim))); }
    }
  }
  return [...new Set(out.map(offWeekend))].filter(d => d >= lo && d <= hi).sort((a, b) => a - b);
};
const payInfo = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), all = paydaysAround(today), i = all.findIndex(d => d >= today);
  if (i < 0) return null;
  const next = all[i], prev = i > 0 ? all[i - 1] : next - 14, total = Math.max(1, next - prev), passed = Math.min(total, Math.max(1, today - prev));
  return { today, all, next, prev, total, passed, left: next - today, later: all.slice(i + 1) };
};

// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const { t, second, ink, gray, accent, muted, root: base } = system({ ground: { light: "#EAF1FF", dark: "#0D1730" }, well: { light: "#D3E0FF", dark: "#1A2950" }, ink: { light: "#10245E", dark: "#EAF0FF" }, gray: { light: "#10245EBF", dark: "#EAF0FFB8" }, accent: { light: "#2453D6", dark: "#8FB0FF" }, muted: { light: "#10245EB0", dark: "#EAF0FF9E" } });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // the count goes down at midnight, with no code that runs then
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, L = ctx.locale, root = { ...base, align: "leading", spacing: 0 };
    const p = payInfo(ctx);
    if (!p) return VStack({ ...root, align: "center", spacing: 8 }, Spacer(), Icon("calendar-dots", { font: 44, style: "duotone", color: ink, fill: accent }), second("Set your pay schedule", 15), Spacer());
    const { next, total, passed, left, later, today } = p;
    const day = (d, o) => sayDay(d, L, o), short = d => day(d), long = d => day(d, { weekday: "long", month: "long", day: "numeric" });
    // The motif: a punch card, 1 hole for each day of the pay period. Days so far are punched, today has a ring.
    const fitHoles = (w, hMax) => { let best = { cols: total, size: 0 };
      for (let c = total; c >= 1; c--) { const s = Math.min(w / c, hMax / Math.ceil(total / c), 24); if (s > best.size + 0.01) best = { cols: c, size: s }; }
      return { cols: best.cols, size: Math.floor(best.size), rows: Math.ceil(total / best.cols) }; };
    const holes = (w, hMax) => { const { cols, size, rows } = fitHoles(w, hMax), best = { cols };
      return Dots({ data: Array.from({ length: total }, (_, k) => (k < passed ? 1 : 0)), columns: best.cols, gap: 0.3, shape: "circle", color: accent, empty: { color: ink, opacity: 0.16 }, today: passed - 1,
        width: best.cols * size, height: rows * size, label: "Day " + passed + " of " + total + " of the pay period" }); };
    const hero = (font, date) => VStack({ align: "leading", spacing: 2 },
      second(left ? "Payday in" : "Payday", 15),
      t(left ? count(left, "day") : "Today", font, "bold", { privacy: true, accentable: true, contentTransition: "numericText", color: left ? ink : accent }),
      second(date, 15, { privacy: true, padding: { top: 4 } }));
    const periodLine = HStack({ spacing: 8, height: 20 }, second("Pay period", 15, LEFT), t("Day " + passed + " of " + total, 15, "semibold", { contentTransition: "numericText" }));

    if (f === "small") return VStack(root, hero(28, short(next)), Spacer({ minLength: 8 }), holes(122, 28));
    if (f === "medium") return HStack({ ...root, align: "top", spacing: 16 },
      VStack({ align: "leading", spacing: 0, width: 150, maxHeight: "infinity", frameAlign: "topLeading" }, hero(34, short(next)), Spacer({ minLength: 8 }), holes(150, 26)),
      VStack({ ...FULL, margin: { vertical: -4 } }, List({ id: "paydays", spacing: 0 },
        later.slice(0, 3).map(d => VStack({ align: "leading", spacing: 4, height: Math.floor((H - 32) / 3), ...LEFT, frameAlign: "leading" },
          t(short(d), 13, "semibold", { privacy: true }), second(sayIn(d - today), 13))))));

    const row = h => d => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, t(short(d), 15, "semibold", { privacy: true, ...LEFT }), second(sayIn(d - today), 15, { fixedSize: true }));
    const months = w => { const first = partsOf(today), cols = Array.from({ length: 12 }, (_, i) => { const y = first.year + Math.floor((first.month - 1 + i) / 12), m = (first.month - 1 + i) % 12 + 1;
        return { y, m, n: p.all.filter(d => d >= today && partsOf(d).year === y && partsOf(d).month === m).length }; });
      const usual = Math.min(...cols.slice(1).map(c => c.n)), cw = Math.floor(w / 12), dot = 8;
      return VStack({ align: "leading", spacing: 6 }, second("Paydays ahead, by month", 15),
        HStack({ spacing: 0, align: "bottom" }, cols.map(c => VStack({ spacing: 4, width: cw },
          VStack({ spacing: 3, height: 5 * (dot + 3), frameAlign: "bottom" }, Array.from({ length: c.n }, () => Circle({ fill: c.n > usual ? accent : { color: ink, opacity: 0.45 }, width: dot, height: dot }))),
          t(day(dayAt(c.y, c.m, 1), { month: "narrow" }), 13, c.n > usual ? "semibold" : "regular", { color: c.n > usual ? ink : muted }))))); };
    const nextList = (n, h) => List({ id: "paydays", spacing: 0 }, Header({ height: 32 }, t(n === 3 ? "Next 3 paydays" : "Next paydays", 17, "semibold", { minScale: 0.8, ...LEFT })), later.slice(0, n).map(row(h)));

    if (f === "extraWide") { const colW = Math.floor((W - 72) / 2);
      return HStack({ ...root, align: "top", spacing: 32 },
        VStack({ align: "leading", spacing: 0, width: colW, maxHeight: "infinity", frameAlign: "top" }, hero(34, long(next)), Spacer({ minLength: 16 }), periodLine, VStack({ height: 8 }), holes(colW, 40), Spacer({ minLength: 16 }), months(colW)),
        VStack({ width: colW, maxHeight: "infinity", margin: { vertical: -4 } }, nextList(6, Math.floor((H - 32 - 32) / 6)))); }
    const xl = f === "extraLarge", n = xl ? 5 : 3, hf = fitHoles(W - 40, 44);
    // The rows fill what is left under the hero (85), the period line and holes, and in extraLarge the months (99).
    const rowH = Math.min(56, Math.floor((H - 36 - 85 - 16 - 20 - 8 - hf.rows * hf.size - 16 - (xl ? 99 + 16 : 0) - 32) / n));
    return VStack(root, hero(34, long(next)), VStack({ height: 16 }), periodLine, VStack({ height: 8 }), holes(W - 40, 44), VStack({ height: 16 }),
      xl ? months(W - 40) : null, xl ? VStack({ height: 16 }) : null,
      VStack({ ...FULL, margin: { bottom: -4 } }, nextList(n, rowH)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const p = payInfo(ctx);
      return p ? Gauge({ value: p.passed, min: 0, max: p.total, valueLabel: p.left ? String(p.left) : "Pay", label: "Payday", style: "circularCapacity", privacy: true }) : Icon("calendar-dots", { font: 20, label: "Pay schedule not set" }); },
    rectangular: ctx => { const p = payInfo(ctx);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(p && !p.left ? "Payday today" : "Payday", { font: 15, weight: "semibold", lineLimit: 1 }),
        p ? Text((p.left ? sayIn(p.left) + " · " : "") + sayDay(p.next, ctx.locale), { font: 15, lineLimit: 1, minScale: 0.6, privacy: true }) : Text("Set your schedule", { font: 15, lineLimit: 1 }),
        p ? Progress({ value: p.passed, total: p.total, privacy: true }) : null); },
    inline: ctx => { const p = payInfo(ctx); return Text(!p ? "Payday not set" : p.left ? "Payday " + sayIn(p.left) : "Payday today", { lineLimit: 1, minScale: 0.6, privacy: true }); },
  },
};
