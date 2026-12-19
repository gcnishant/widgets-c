// Three Good Things: each evening, think of three good moments from the day and tap once for each. Nothing is written down, only the count.
// The stars fill as you add; the week shows which days had all three, with the streak of such days. A new day starts at midnight.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, label ? t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }) : null);
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, design: "rounded", ...FULL } }; };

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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GOAL = 3;
const { t, second, main, well, ink, muted, accent, root } = system({ ground: P("#E0C8FE", "#2E1C41"), well: P("#D5B2FF", "#3F2956"), ink: P("#261736", "#F5EEFF"), gray: P("#261736BF", "#F5EEFFB8"), accent: P("#5D258B", "#D7B6FF"), muted: P("#261736B8", "#F5EEFF9E") });
const FAINT = { color: P("#261736", "#F5EEFF"), opacity: 0.22 };

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const countOn = (ctx, day) => Math.min(GOAL, (ctx.state.log || {})[day] ?? 0);
const today = ctx => countOn(ctx, todayOf(ctx));
const hourOf = ctx => Number(new Intl.DateTimeFormat("en-US", { timeZone: ctx.timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(ctx.now)));
const when = ctx => hourOf(ctx) >= 17 ? "tonight" : "today";
const runOf = ctx => streak(d => countOn(ctx, d) >= GOAL || undefined, todayOf(ctx));   // undefined, not false: an unfinished today does not break the streak
const sayCount = ctx => { const n = today(ctx); return n >= GOAL ? "All three " + when(ctx) : n + " of 3 " + when(ctx); };

// the motif: three stars that light up, one for each good thing
const stars = (ctx, font, gap) => { const n = today(ctx);
  return HStack({ spacing: gap, label: n + " of 3 good things" }, [0, 1, 2].map(i => Icon("star", { font, style: "fill", color: i < n ? accent : FAINT, accentable: i < n, effect: { value: n } }))); };
const add = (ctx, o = {}, word = "Add one") => main(word, "add", null, { icon: "plus", hidden: today(ctx) >= GOAL, ...o });
const undo = (ctx, o = {}) => Button({ action: "undo", hidden: today(ctx) === 0 }, Icon("arrow-bend-up-left", { label: "Undo", font: 17, weight: "semibold", color: ink, width: 40, height: 40, border: { color: { color: ink, opacity: 0.3 }, width: 1 }, clip: "circle", ...o }));
// the week: a square for each day, as full as its count
const week = (ctx, w) => { const t0 = todayOf(ctx), days = Array.from({ length: 7 }, (_, i) => t0 - 6 + i);
  return VStack({ spacing: 6, width: w }, Dots({ data: days.map(d => countOn(ctx, d) / GOAL), columns: 7, gap: 0.35, shape: "rounded", color: accent, empty: FAINT, today: 6, width: w, height: w / (7 + 6 * 0.35), label: "This week, " + days.filter(d => countOn(ctx, d) >= GOAL).length + " days with all three" }),
    HStack({ spacing: 0, width: w }, days.map(d => t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === t0 ? "semibold" : "regular", { color: d === t0 ? ink : muted, maxWidth: "infinity" })))); };
const streakLine = ctx => { const r = runOf(ctx), full = Array.from({ length: 7 }, (_, i) => countOn(ctx, todayOf(ctx) - i)).filter(n => n >= GOAL).length;
  return second((r ? r + (r === 1 ? " day" : " days") + " in a row" : "No streak yet") + " · " + full + " of 7 days full", 15, LEFT); };
const month = (ctx, w) => { const t0 = todayOf(ctx), first = t0 - 27, data = Array.from({ length: 28 }, (_, i) => countOn(ctx, first + i) / GOAL);
  return VStack({ align: "leading", spacing: 8, ...LEFT }, t("Last 4 weeks", 17, "semibold"), Dots({ data, columns: 7, gap: 0.35, shape: "rounded", color: accent, empty: FAINT, today: 27, width: w, height: w * (4 + 3 * 0.35) / (7 + 6 * 0.35) })); };

widget = {
  layout: 2,
  initialState: { log: {} },
  refreshMinutes: 360,
  timeline(ctx) { const d = new Date(ctx.now), out = midnights(ctx.now); const eve = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 17).getTime(); if (eve > ctx.now) out.unshift({ at: eve + 1000, state: {} }); return out; },
  actions: {
    add(ctx) { const d = todayOf(ctx), log = { ...(ctx.state.log || {}) }; log[d] = Math.min(GOAL, (log[d] ?? 0) + 1);
      for (const k of Object.keys(log)) if (+k < d - 400) delete log[k]; ctx.state.log = log; },
    undo(ctx) { const d = todayOf(ctx), log = { ...(ctx.state.log || {}) }; if ((log[d] ?? 0) > 0) log[d] -= 1; ctx.state.log = log; },
  },
  render(ctx) {
    const f = ctx.family, col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, second("Good things"), Spacer({ minLength: 6, maxHeight: 6 }), stars(ctx, 28, 6), Spacer({ minLength: 4, maxHeight: 6 }), t(sayCount(ctx), 15, "semibold", { minScale: 0.8, ...LEFT }), Spacer({ minLength: 8 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, add(ctx, { height: 36, maxWidth: "infinity", padding: { horizontal: 10 } }, "Add"), undo(ctx, { width: 36, height: 36 })));
    if (f === "medium") return HStack({ ...root, spacing: 16 },
      VStack({ align: "leading", spacing: 0, ...FULL }, second("Three good things"), Spacer({ minLength: 6, maxHeight: 8 }), stars(ctx, 34, 8), Spacer({ minLength: 6 }), t(sayCount(ctx), 20, "bold", { minScale: 0.8, ...LEFT })),
      VStack({ align: "trailing", spacing: 8, width: 124, maxHeight: "infinity", margin: { trailing: -4 } }, undo(ctx, { width: 32, height: 32 }), Spacer({ minLength: 0 }), add(ctx, { maxWidth: "infinity" })));
    const top = [HStack({ spacing: 12, ...LEFT }, VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, second("Three good things"), t(sayCount(ctx), 28, "bold", { minScale: 0.7, accentable: true })), stars(ctx, 28, 4)),
      Spacer({ minLength: 12, maxHeight: 16 }), HStack({ spacing: 8, margin: { horizontal: -4 } }, add(ctx, { maxWidth: "infinity" }), undo(ctx))];
    const weekBlock = (w) => [t("This week", 17, "semibold", { height: 32, ...LEFT }), week(ctx, w), Spacer({ minLength: 8, maxHeight: 12 }), streakLine(ctx)];
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, top, Spacer({ minLength: 16 }), weekBlock(335)),
      VStack({ align: "leading", spacing: 0, ...FULL }, month(ctx, 260), Spacer({ minLength: 0 })));
    const big = f === "extraLarge";
    if (!big) return VStack(col, top, Spacer({ minLength: 16, maxHeight: 20 }), month(ctx, 200), Spacer({ minLength: 8, maxHeight: 12 }), streakLine(ctx), Spacer({ minLength: 0 }));
    return VStack(col, top, Spacer({ minLength: 16, maxHeight: 20 }), weekBlock(302), Spacer({ minLength: 16, maxHeight: 20 }), month(ctx, 302), Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: today(ctx), max: GOAL, valueLabel: String(today(ctx)), label: "Good things", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Good things", { font: 15, weight: "semibold" }),
      Text(today(ctx) + " of 3 " + when(ctx), { font: 15, lineLimit: 1 }), Progress({ value: today(ctx), total: GOAL })),
    inline: ctx => Text(today(ctx) + " of 3 good things"),
  },
  control: ctx => ({ title: "Good thing", value: today(ctx) + " of 3", icon: "star", action: "add" }),
};
