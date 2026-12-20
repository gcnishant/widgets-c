// Habit Week: a 7-day punch card for up to three habits. Tap a circle to mark that day done, tap again to clear it.
// Your habits, up to three. Change these to your own.
const HABITS = ["Read", "Walk", "Stretch"];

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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// Punch card: pale lilac card, violet punches for done days, soft wells for open ones.
const GROUND = P("#F3F1FA", "#13111F"), WELL = P("#DDD8F0", "#2A2545"), INK = P("#241E3D", "#ECE9FA"), GRAY = P("#241E3DB3", "#ECE9FAB3"), MUTED = P("#241E3D9E", "#ECE9FA8C"), PUNCH = P("#5B4BC4", "#9C8FFF");
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, tint: PUNCH, color: INK, lineGap: 3, padding: 4, design: "rounded", ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const done = (ctx, h, d) => !!ctx.state.log[d]?.[h];
// The log keeps 60 days. A streak can run longer, so when old days leave the log, carry keeps each habit's run of done days
// that ended on the day before the oldest kept day: { from: that oldest kept day, n: { habit: days } }.
const KEEP = 60;
const runOf = (ctx, h) => { const c = ctx.state.carry, d0 = todayOf(ctx), start = done(ctx, h, d0) ? d0 : d0 - 1;
  const n = streak(d => done(ctx, h, d) || undefined, d0);
  return n + (c && start - n === c.from - 1 ? c.n?.[h] ?? 0 : 0); };
const carried = (log, c, from) => { const keys = Object.keys(log).map(Number), last = keys.length ? Math.max(...keys) : -Infinity;
  let at = c ? c.from : keys.length ? Math.min(...keys) : from; const n = { ...(c?.n ?? {}) };
  for (; at < from; at++) { if (at > last) { HABITS.forEach(h => { n[h] = 0; }); break; } HABITS.forEach(h => { n[h] = log[at]?.[h] ? (n[h] ?? 0) + 1 : 0; }); }
  return { from: Math.max(from, c?.from ?? from), n }; };
const days7 = ctx => Array.from({ length: 7 }, (_, i) => todayOf(ctx) - 6 + i);
const todayCount = ctx => HABITS.filter(h => done(ctx, h, todayOf(ctx))).length;
const weekCount = (ctx, h) => days7(ctx).filter(d => done(ctx, h, d)).length;

// One punch: a solid violet circle with a check once done, a soft well while open; today's open one has a ring.
const punch = (ctx, h, d, size, cell, ring = true) => { const on = done(ctx, h, d), isToday = d === todayOf(ctx);
  return Button({ action: "mark", args: { habit: h, day: d }, label: (on ? "Done, " : "Not done, ") + h + ", " + sayDay(d, ctx.locale, { weekday: "long" }) }, ZStack({ width: cell, height: cell },
    Circle({ fill: on ? PUNCH : WELL, width: size, height: size, accentable: on }),
    ring && isToday && !on ? Circle({ stroke: PUNCH, lineWidth: 2, width: size, height: size }) : null,
    on ? Icon("check", { font: size >= 28 ? 17 : 13, weight: "bold", color: GROUND }) : null)); };
const letters = (ctx, cell) => HStack({ spacing: 0 }, days7(ctx).map(d => t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === todayOf(ctx) ? "bold" : "regular", { color: d === todayOf(ctx) ? INK : MUTED, width: cell, textAlign: "center" })));
// The card: a row for each habit, its name, its 7 punches, and in larger sizes the days done.
const card = (ctx, w, cell, size) => VStack({ align: "leading", spacing: 4, width: w },
  HStack({ spacing: 0, width: w }, Spacer({ minLength: 0 }), letters(ctx, cell)),
  HABITS.map(h => HStack({ spacing: 0, height: cell, width: w },
    t(h, 15, "semibold", { minScale: 0.8, ...LEFT }),
    HStack({ spacing: 0 }, days7(ctx).map(d => punch(ctx, h, d, size, cell))))));
// Today as 3 tiles: a large punch, the habit's name, and its days this week.
const tiles = (ctx, w) => { const tw = Math.floor((w - 16) / 3);
  return HStack({ spacing: 8, width: w }, HABITS.map(h => VStack({ spacing: 4, width: tw },
    punch(ctx, h, todayOf(ctx), 52, 56), t(h, 13, "semibold", { minScale: 0.8 }), t(weekCount(ctx, h) + " of 7", 13, "regular", { color: GRAY })))); };
const weekLine = ctx => second(HABITS.map(h => weekCount(ctx, h)).reduce((a, b) => a + b, 0) + " of " + HABITS.length * 7 + " marks this week", 15, LEFT);
const hero = (ctx, font) => VStack({ align: "leading", spacing: 2, ...LEFT }, second("Habits today"), t(todayCount(ctx) + " of " + HABITS.length, font, "bold", { color: todayCount(ctx) === HABITS.length ? PUNCH : INK, accentable: true, contentTransition: "numericText", ...LEFT }));
// The last 4 weeks: a row of dots for each habit, the streak beside it.
const month = (ctx, w) => { const d0 = todayOf(ctx);
  return VStack({ align: "leading", spacing: 14, width: w }, HStack({ maxWidth: "infinity" }, t("Last 4 weeks", 15, "semibold"), Spacer(), second("streak", 13)),
    HABITS.map(h => { const run = runOf(ctx, h);
      return HStack({ spacing: 12, height: 20, ...LEFT }, t(h, 13, "regular", { color: GRAY, width: 64, frameAlign: "leading" }),
        Dots({ data: Array.from({ length: 28 }, (_, i) => (done(ctx, h, d0 - 27 + i) ? 1 : 0)), columns: 28, gap: 0.3, color: PUNCH, empty: WELL, today: 27, maxWidth: "infinity", height: 8, label: "Last 4 weeks of " + "this habit" }),
        t(count(run, "day"), 13, "semibold", { width: 56, textAlign: "trailing", frameAlign: "trailing" })); })); };

widget = {
  layout: 2,
  initialState: { log: {}, carry: null },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    mark(ctx, a) { const d = todayOf(ctx); if (!HABITS.includes(a?.habit) || !(a.day <= d && a.day > d - 7)) return;
      ctx.state.carry = carried(ctx.state.log, ctx.state.carry, d - KEEP + 1);
      const log = Object.fromEntries(Object.entries(ctx.state.log).filter(([k]) => +k > d - KEEP)), day = { ...(log[a.day] ?? {}) };
      if (day[a.habit]) delete day[a.habit]; else day[a.habit] = true;
      log[a.day] = day; ctx.state.log = log; },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, d0 = todayOf(ctx);
    const BASE = { ...ROOT, align: "leading", spacing: 0 };
    if (f === "small") return VStack({ ...BASE, padding: { horizontal: 4, bottom: 4 } }, List({ id: "habits", spacing: 0 }, Header({ height: 32 }, t("Habits", 15, "semibold", LEFT)),
      HABITS.map(h => { const on = done(ctx, h, d0);
        return VStack({ align: "leading", spacing: 0, height: H - 68, maxWidth: "infinity" },
          HStack({ maxWidth: "infinity" }, t(h, 15, "semibold", { minScale: 0.8, ...LEFT }), t(weekCount(ctx, h) + " of 7", 13, "regular", { color: GRAY })),
          Spacer({ minLength: 6 }),
          Dots({ data: days7(ctx).map(d => (done(ctx, h, d) ? 1 : 0)), columns: 7, gap: 0.4, color: PUNCH, empty: WELL, today: 6, width: 122, height: 14, label: "This week" }),
          Spacer({ minLength: 8 }),
          Button({ action: "mark", args: { habit: h, day: d0 }, label: on ? "Undo today, " + h : "Done today, " + h }, HStack({ spacing: 6, height: 36, maxWidth: "infinity", clip: "capsule", background: on ? undefined : INK, border: on ? { color: { color: INK, opacity: 0.25 }, width: 1 } : undefined },
            Icon(on ? "arrow-bend-up-left" : "check", { font: 17, weight: "semibold", color: on ? INK : GROUND }), t(on ? "Undo" : "Done", 15, "semibold", { color: on ? INK : GROUND, padding: { trailing: 4 } })))); })));
    if (f === "medium") return HStack({ ...ROOT, spacing: 12, align: "center" }, VStack({ align: "leading", spacing: 4, width: 96 }, hero(ctx, 28), second("today", 15, LEFT)), tiles(ctx, W - 40 - 108));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...ROOT, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, hero(ctx, 34), Spacer({ minLength: 16 }), card(ctx, col, 36, 30), Spacer({ minLength: 16 }), weekLine(ctx)),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, month(ctx, col), Spacer({ minLength: 0 }))); }
    const big = f === "extraLarge";
    return VStack(BASE, hero(ctx, 34), Spacer({ minLength: 16 }), card(ctx, W - 40, 32, 28), Spacer({ minLength: 16 }), weekLine(ctx),
      big ? [Spacer({ minLength: 16 }), month(ctx, W - 40)] : null, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: todayCount(ctx), min: 0, max: HABITS.length, valueLabel: String(todayCount(ctx)), label: "Habits", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Habits", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(todayCount(ctx) + " of " + HABITS.length + " today", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(HABITS.filter(h => !done(ctx, h, todayOf(ctx))).join(", ") || "All done", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text("Habits " + todayCount(ctx) + " of " + HABITS.length + " today", { lineLimit: 1, minScale: 0.6 }),
  },
};
