// Workout Streak: tap on the days you train and see your streak.
const KEEP = 400, MARKS = [7, 14, 30, 60, 100, 200, 365, 500, 1000];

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
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };

// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const GROUND = "#121214", WELL = "#232326", INK = "#FFFFFF", ACCENT = "#F4CE23", TRACK = "#353537";   // the ink at 15% on the ground, solid so that the rail and the days do not show through each other
const { t, second, root } = system({ ground: { light: GROUND, dark: GROUND }, well: { light: WELL, dark: WELL }, ink: { light: INK, dark: INK }, gray: { light: "#FFFFFFB3", dark: "#FFFFFFB3" }, accent: { light: ACCENT, dark: ACCENT }, muted: { light: "#FFFFFF8C", dark: "#FFFFFF8C" } });
const pad = n => String(n).padStart(2, "0");
const dkey = day => { const q = partsOf(day); return q.year + "-" + pad(q.month) + "-" + pad(q.n); };
// The list keeps the last KEEP days. Streaks can run longer, so when days leave the list, carry keeps what they held:
// { from: the oldest day the list can hold, n: the run of training days that ended the day before it, best: the best run before it }.
const carried = (s, from) => { const c = s.carry, list = (s.days || []).map(k => dayOf(k)).filter(x => !isNaN(x)), set = new Set(list);
  const last = list.length ? Math.max(...list) : -Infinity;
  let at = c ? c.from : list.length ? Math.min(...list) : from, n = c?.n ?? 0, best = c?.best ?? 0;
  for (; at < from; at++) { if (at > last) { n = 0; break; } n = set.has(at) ? n + 1 : 0; best = Math.max(best, n); }
  return { from: Math.max(from, c?.from ?? from), n, best }; };
const setDay = (s, day, on, today) => { const k = dkey(day), list = (s.days || []).filter(x => x !== k); if (on) list.push(k);
  s.carry = carried({ ...s, days: list }, today - KEEP); s.days = list.filter(x => dayOf(x) >= s.carry.from).sort(); };

const info = ctx => {
  const list = ctx.state.days || [], set = new Set(list), today = dayOf(ctx.now, ctx.timeZone);
  const on = day => set.has(dkey(day)), markOf = day => (on(day) ? true : undefined);
  const c = ctx.state.carry, start = on(today) ? today : today - 1;
  let n = streak(markOf, today); if (c && start - n === c.from - 1) n += c.n;
  // The best run: the carried best, then the runs in the list, the first of them going on from the carried run.
  let best = c ? Math.max(c.best, c.n) : 0, run = c ? c.n : 0;
  for (let day = c ? c.from : list.length ? Math.min(today, dayOf(list[0])) : today; day <= today; day++) { run = on(day) ? run + 1 : 0; best = Math.max(best, run); }
  const done = on(today);
  return { today, on, n, done, has: list.length > 0 || !!c?.best, best: Math.max(n, best),
    marks: MARKS.filter(m => m > n).slice(0, 3).map(m => ({ m, day: today + (m - n) - (done ? 0 : 1) })) };
};

widget = {
  layout: 2,
  initialState: { days: [], carry: null },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    setToday(ctx, a) { const today = dayOf(ctx.now, ctx.timeZone); setDay(ctx.state, today, a?.value !== false, today); },
    flip(ctx, a) {
      const today = dayOf(ctx.now, ctx.timeZone), day = dayOf(a?.k, ctx.timeZone);
      if (!(day <= today) || day < Math.max(today - KEEP, ctx.state.carry?.from ?? -Infinity)) return;
      setDay(ctx.state, day, !(ctx.state.days || []).includes(dkey(day)), today);
    },
  },
  leftOut: { small: ["flip"], medium: ["flip"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, d = info(ctx), inner = W - 40, gap = Spacer({ minLength: 8 }), gap16 = Spacer({ minLength: 16 });
    const card = { ...root, design: "rounded", spacing: 0, align: "leading" };
    const value = (font = 34) => HStack({ align: "baseline", spacing: 4 }, t(d.n, font, "bold", { contentTransition: "numericText", accentable: true }), t(d.n === 1 ? "day" : "days", 15, "semibold"));
    const hero = (label = 15, font = 34) => VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second("Workout streak", label), value(font));
    // The motif: the last 7 days as links of a chain. Trained days back to back are joined; a missed day breaks the chain.
    const week = (w, dd, tap, letters = tap) => {
      const g = (w - 7 * dd) / 6, days = daysFrom(d.today - 6, 7), bh = Math.max(3, Math.round(dd / 3));
      const bridges = days.slice(0, 6).map((day, i) => box(i * (dd + g) + dd, (dd - bh) / 2, g, bh, Rectangle({ fill: ACCENT, hidden: !(d.on(day) && d.on(day + 1)) })));
      const link = day => { const on = d.on(day);
        const face = ZStack({ width: dd, height: dd, label: sayDay(day, ctx.locale, { weekday: "long" }) + (on ? ", trained" : ", not trained") },
          Circle({ fill: on ? ACCENT : TRACK }), dd >= 20 ? Icon("check", { font: dd >= 32 ? 17 : 13, weight: "bold", color: GROUND, hidden: !on }) : null);
        return tap ? Button({ action: "flip", args: { k: dkey(day) } }, face) : face; };
      const rail = box(dd / 2, (dd - bh) / 2, w - dd, bh, Rectangle({ fill: TRACK }));   // the line of the chain under all 7 days
      const chain = ZStack({ align: "topLeading", width: w, height: dd }, tap ? null : rail, bridges, HStack({ spacing: g }, days.map(link)));
      if (!letters) return chain;
      return VStack({ align: "leading", spacing: 4 }, HStack({ spacing: g }, days.map(day => t(sayDay(day, ctx.locale, { weekday: "narrow" }), 13, day === d.today ? "bold" : "regular", { color: day === d.today ? INK : "#FFFFFF8C", width: dd, textAlign: "center" }))), chain);
    };
    const todayBtn = (word = "Trained today", font = 15, o = {}) => Button({ action: "setToday", args: { value: !d.done } },
      HStack({ spacing: 6, height: 40, padding: { horizontal: 8 }, maxWidth: "infinity", clip: "capsule", background: d.done ? WELL : INK, ...o },
        Icon(d.done ? "check-circle" : "circle", { font: 17, weight: "semibold", color: d.done ? ACCENT : GROUND, label: d.done ? "Done" : "Not done", ...(d.done ? { style: "fill" } : {}) }),
        t(word, font, "semibold", { color: d.done ? INK : GROUND, padding: { trailing: 4 } })));
    const marks = h => VStack({ align: "leading", spacing: 6, height: h, maxWidth: "infinity", frameAlign: "topLeading" }, second("Streak marks if you train each day", 13),
      d.marks.map(x => HStack({ spacing: 8, maxWidth: "infinity" }, t(count(x.m, "day"), 15, "semibold"), Spacer(), second(sayDay(x.day, ctx.locale), 15))));
    const rules = h => VStack({ align: "leading", spacing: 6, height: h, maxWidth: "infinity", frameAlign: "topLeading" }, second("How the streak counts", 13),
      second("Each day you train adds 1", 15), second("A day with no workout ends it", 15), second("Today stays open until midnight", 15));
    const grid = (h, weeks, w) => { const firstDay = weekOf(d.today, 0)[0] - 7 * (weeks - 1);
      return VStack({ align: "leading", spacing: 6, height: h, maxWidth: "infinity", frameAlign: "topLeading" },
        HStack({ maxWidth: "infinity" }, second("Last " + weeks + " weeks", 13), Spacer(), second(count(daysFrom(firstDay, weeks * 7).filter(day => day <= d.today && d.on(day)).length, "workout"), 13)),
        Dots({ data: daysFrom(firstDay, weeks * 7).map(day => (day <= d.today && d.on(day) ? 1 : 0)), rows: 7, gap: 0.3, shape: "rounded", color: ACCENT, today: d.today - firstDay, width: w, label: "Workout days of the last " + weeks + " weeks" })); };
    const best = VStack({ align: "trailing", spacing: 2 }, second("Best", 15), t(count(d.best, "day"), 20, "bold"));
    const line = second(d.done ? "Today counted" : d.n > 0 ? "Today still open" : "Starts with your next workout", 15, { padding: { top: 6 } });
    const top = () => HStack({ spacing: 8, align: "top", maxWidth: "infinity" }, VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, hero(), line), best);
    const button = HStack({ maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, todayBtn());
    if (f === "small") return VStack(card, second("Workout streak", 13), value(), gap, week(inner, 10, false), Spacer({ minLength: 8 }),
      HStack({ maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, todayBtn("Trained", 13, { height: 36 })));
    if (f === "medium") return VStack(card,
      HStack({ spacing: 8, align: "top", maxWidth: "infinity" }, hero(15, 28),
        VStack({ align: "trailing", spacing: 4, width: 166, margin: { top: -4, trailing: -4 } }, todayBtn("Trained today", 15, { width: 166 }), second("Best " + count(d.best, "day"), 13, { padding: { trailing: 4 } }))),
      gap, week(inner, 32, false));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...card, spacing: 32, align: "top" },
        VStack({ spacing: 0, align: "leading", ...FULL }, top(), gap16, week(col, 36, true), gap, button),
        VStack({ spacing: 0, align: "leading", ...FULL }, d.has ? grid(112, 26, col) : rules(112), gap16, marks(88), Spacer())); }
    if (f === "extraLarge") return VStack(card, top(), gap16, week(inner, 40, true), gap16, d.has ? grid(130, 20, inner) : rules(130), gap16, marks(88), gap, button);
    return VStack(card, top(), gap16, week(inner, 36, true), gap16, d.has ? grid(96, 30, inner) : marks(96), gap, button);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("barbell", { font: 17, label: "Workout streak" }), Text(String(info(ctx).n), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const d = info(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Workout streak", { font: 15, weight: "semibold", lineLimit: 1 }), Text(count(d.n, "day"), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(d.done ? "Trained today" : "Not yet today", { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => Text("Workout streak: " + count(info(ctx).n, "day"), { lineLimit: 1, minScale: 0.6 }),
  },
  control: ctx => { const d = info(ctx); return { title: "Log workout", value: d.done ? "Trained today" : count(d.n, "day"), icon: "barbell", action: "setToday", args: { value: true } }; },
};
