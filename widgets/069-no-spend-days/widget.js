// No-Spend Days: tap on a day you spend nothing, and see your streak and the month as a stamp card. Tap again to take today back.
// Days are kept on the phone by their date only. A day you don't mark doesn't end the streak until it has passed.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden, label: o?.label }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined, label: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden, label: o?.label }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined, label: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const bestStreak = (markOf, first, today) => { let best = 0, run = 0; for (let day = first; day <= today; day++) { run = markOf(day) ? run + 1 : 0; best = Math.max(best, run); } return best; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Stamp card on mint: each day of the month is a circle, a no-spend day is stamped deep green with a check.
const GREEN = P("#1F7A3E", "#5FD38A"), ON = P("#FFFFFF", "#0F2416");
const { t, second, main, quiet, hero, box, root, ink } = system({ ground: P("#E6F4EA", "#0F2416"), well: P("#D2EBDA", "#173521"), ink: P("#12351F", "#E3F5E8"), gray: P("#12351FB8", "#E3F5E8B3"), accent: GREEN, muted: P("#12351F9E", "#E3F5E88C") });

const today = ctx => dayOf(ctx.now, ctx.timeZone);
const marked = (ctx, d) => !!ctx.state.days?.[d];
// Unmarked days read as "no mark" (undefined), so today still counts as open until it has passed.
const run = ctx => streak(d => marked(ctx, d) || undefined, today(ctx));
const best = ctx => { const keys = Object.keys(ctx.state.days ?? {}).map(Number); return keys.length ? bestStreak(d => marked(ctx, d), Math.min(...keys), today(ctx)) : 0; };
const inMonth = (ctx, year, month) => Object.keys(ctx.state.days ?? {}).filter(k => { const p = partsOf(+k); return p.year === year && p.month === month; }).length;
// The month as stamps: filled with a check for a marked day, a ring for today, faint for the days to come.
const card = (ctx, w, numbers) => { const d0 = today(ctx), { year, month } = partsOf(d0), weeks = monthGrid(year, month), gap = numbers ? 8 : 3, vgap = numbers ? (numbers <= 24 ? 5 : 8) : 3, c = Math.floor(Math.min((w - 6 * gap) / 7, numbers ? numbers : 15));
  const stamp = cell => { const on = marked(ctx, cell.day), fut = cell.day > d0;
    if (!cell.inMonth) return Circle({ fill: "clear", width: c, height: c });
    return ZStack({ width: c, height: c }, Circle({ fill: on ? GREEN : { color: ink, opacity: fut ? 0.06 : 0.13 }, width: c, height: c, border: cell.day === d0 && !on ? { color: GREEN, width: 2 } : undefined, accentable: on }),
      numbers ? (on ? Icon("check", { font: 13, weight: "bold", color: ON }) : t(String(cell.n), 13, cell.day === d0 ? "bold" : "regular", { color: fut ? { color: ink, opacity: 0.72 } : ink })) : null); };
  return ZStack({ label: count(inMonth(ctx, year, month), "no-spend day") + " in " + sayDay(d0, ctx.locale, { month: "long" }) }, VStack({ spacing: vgap },
    numbers ? HStack({ spacing: gap }, weekdayLabels(ctx.locale).map(l => t(l, 13, "regular", { color: { color: ink, opacity: 0.7 }, width: c, textAlign: "center" }))) : null,
    weeks.map(row => HStack({ spacing: gap }, row.map(stamp))))); };
const tap = (ctx, o = {}, words = "No spend today") => marked(ctx, today(ctx)) ? quiet(words, "toggle", {}, { icon: "check", height: 40, label: "Today marked, tap to take it back", ...o }) : main(words, "toggle", {}, { icon: "coins", height: 40, label: "Mark today as a no-spend day", ...o });
// The last 6 months: a bar for each, its count of no-spend days.
const months = (ctx, w) => { const { year, month } = partsOf(today(ctx)), list = Array.from({ length: 6 }, (_, k) => { const m = month - 5 + k, y = year + Math.floor((m - 1) / 12), mm = ((m - 1) % 12 + 12) % 12 + 1; return { y, m: mm, n: inMonth(ctx, y, mm) }; });
  const top = Math.max(10, ...list.map(x => x.n)), cw = Math.floor((w - 24 - 5 * 12) / 6), h = 56;
  return box({ width: w, spacing: 8, cornerRadius: "concentric" }, HStack({ maxWidth: "infinity" }, t("Last 6 months", 15, "semibold"), Spacer(), second("No-spend days", 15)),
    ZStack({ label: list.map(x => sayDay(dayAt(x.y, x.m, 1), ctx.locale, { month: "long" }) + " " + x.n).join(", ") }, HStack({ spacing: 12, align: "bottom" }, list.map((x, k) => VStack({ spacing: 4, width: cw },
      t(String(x.n), 13, "semibold", { color: k === 5 ? GREEN : ink }),
      ZStack({ align: "bottom", width: cw, height: h }, Capsule({ fill: x.n ? (k === 5 ? GREEN : { color: ink, opacity: 0.35 }) : { color: ink, opacity: 0.15 }, width: Math.min(cw, 14), height: Math.max(Math.min(cw, 14), x.n / top * h) })),
      t(sayDay(dayAt(x.y, x.m, 1), ctx.locale, { month: "short" }), 13, "regular", { color: { color: ink, opacity: 0.7 } })))))); };

widget = {
  layout: 2,
  initialState: { days: {} },
  refreshMinutes: 720,
  actions: {
    toggle(ctx) { const d = today(ctx), m = { ...(ctx.state.days ?? {}) }; if (m[d]) delete m[d]; else m[d] = true;
      for (const k of Object.keys(m)) if (+k < d - 800) delete m[k]; ctx.state.days = m; },
    mark(ctx) { ctx.state.days = { ...(ctx.state.days ?? {}), [today(ctx)]: true }; },
  },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["mark"], medium: ["mark"], large: ["mark"], extraLarge: ["mark"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, d0 = today(ctx), { year, month } = partsOf(d0), n = run(ctx), m = inMonth(ctx, year, month), on = marked(ctx, d0);
    const COL = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const value = count(n, "day"), label = "No-spend streak", sub = m + " this month";
    if (f === "small") return VStack(COL, hero(label, value, 34, { minScale: 0.7 }), second(on ? "Today is marked" : sub, 13, LEFT), Spacer({ minLength: 6 }),
      on ? quiet("Undo today", "toggle", {}, { height: 36, maxWidth: "infinity", label: "Today marked, tap to take it back", margin: { horizontal: -4, bottom: -4 } }) : main("No spend", "toggle", {}, { height: 36, maxWidth: "infinity", label: "Mark today as a no-spend day", margin: { horizontal: -4, bottom: -4 } }));
    if (f === "medium") return HStack({ ...COL, spacing: 16 }, VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, hero(label, value, 34, { minScale: 0.7 }), second(sub, 15, LEFT), Spacer({ minLength: 6 }), tap(ctx, { maxWidth: "infinity", icon: undefined, margin: { leading: -4, bottom: -4 } }, "Mark today")),
      card(ctx, 132, false));
    const head = HStack({ align: "top", spacing: 8, maxWidth: "infinity" }, hero(label, value, 34, { minScale: 0.7 }), Spacer({ minLength: 0 }),
      VStack({ align: "trailing", spacing: 6 }, second(sub, 15), second("Best " + count(best(ctx), "day"), 15)));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...COL, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, head, Spacer({ minLength: 12 }), months(ctx, col), Spacer({ minLength: 12 }), tap(ctx, { maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } })),
        VStack({ spacing: 0, width: col, maxHeight: "infinity" }, card(ctx, col, 28), Spacer({ minLength: 0 }))); }
    if (f === "large") return VStack(COL, head, Spacer({ minLength: 12 }), HStack({ maxWidth: "infinity" }, card(ctx, W - 40, 24)), Spacer({ minLength: 12 }), tap(ctx, { maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }));
    return VStack(COL, head, Spacer({ minLength: 16 }), HStack({ maxWidth: "infinity" }, card(ctx, W - 40, 26)), Spacer({ minLength: 16 }), months(ctx, W - 40), Spacer({ minLength: 16 }), tap(ctx, { maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("coins", { font: 17, label: "No-spend streak" }), Text(String(run(ctx)), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const { year, month } = partsOf(today(ctx)); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("No-spend days", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(count(run(ctx), "day") + " in a row", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(count(inMonth(ctx, year, month), "day") + " this month", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => Text("No-spend streak: " + count(run(ctx), "day"), { lineLimit: 1, minScale: 0.6 }),
  },
  control: ctx => ({ title: "No spend today", value: run(ctx) + "-day streak", icon: "coins", action: "mark" }),
};
