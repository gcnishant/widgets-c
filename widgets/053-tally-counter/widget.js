// Tally Counter: tap +1 to count anything (laps, cups, people). Undo takes back the last tap or reset, Reset keeps the old total in a short list.
// The widget makes no web requests. The motif is a hand clicker: the count sits in 4 digit wheels.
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

const P = (light, dark) => ({ light, dark });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, main, quiet, well, ink, muted, accent, root } = system({ ground: P("#FEC4BE", "#431614"), well: P("#FFABA3", "#572220"), ink: P("#371210", "#FFEDEB"), gray: P("#371210BF", "#FFEDEBB8"), accent: P("#8A0314", "#FFB0A9"), muted: P("#371210B8", "#FFEDEB9E") });
const MAX = 9999;

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const tapsOn = (ctx, day) => (ctx.state.log || {})[day] ?? 0;
const n = ctx => ctx.state.count ?? 0;
const plural = (k, one, many = one + "s") => k + " " + (k === 1 ? one : many);

// the clicker window: 4 digit wheels, the leading zeros faint
const wheels = (k, w, font) => { const s = String(Math.min(k, MAX)).padStart(4, "0"), lead = 4 - String(Math.min(k, MAX)).length, cw = (w - 3 * 6) / 4;
  return HStack({ spacing: 6, label: "Count " + k }, [...s].map((d, i) => ZStack({ width: cw, height: font * 1.5, background: well, cornerRadius: 10 },
    t(d, font, "bold", { color: i < lead ? muted : ink, contentTransition: "numericText", accentable: i >= lead })))); };
const plus = (o = {}) => main("Count", "add", null, { icon: "plus", ...o });
// the clicker's own big round button, for medium
const knob = d => Button({ action: "add" }, ZStack({ width: d, height: d }, Circle({ fill: accent }), Circle({ fill: { color: "#FFFFFF", opacity: 0.18 }, width: d * 0.72, height: d * 0.72 }), Icon("plus", { label: "Count", font: 34, weight: "bold", color: P("#FFFFFF", "#431614") })));
const undo = (ctx, o = {}) => Button({ action: "undo", hidden: !(ctx.state.undo || []).some(u => u.day === todayOf(ctx)) }, Icon("arrow-bend-up-left", { label: "Undo", font: 17, weight: "semibold", color: ink, width: 40, height: 40, border: { color: { color: ink, opacity: 0.3 }, width: 1 }, clip: "circle", ...o }));
const reset = ctx => quiet("Reset", "reset", null, { icon: "arrow-counter-clockwise", hidden: n(ctx) === 0 });

// taps by day, this week: a dot on the base line for no taps, a bar for some
function week(ctx, h) {
  const today = todayOf(ctx), days = Array.from({ length: 7 }, (_, i) => today - 6 + i), top = Math.max(1, ...days.map(d => tapsOn(ctx, d)));
  return HStack({ spacing: 0, ...LEFT }, days.map((d, i) => { const v = tapsOn(ctx, d);
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 6, width: 32 },
      ZStack({ align: "bottom", width: 14, height: h }, Capsule({ fill: v > 0 || d === today ? accent : { color: ink, opacity: 0.22 }, width: 14, height: Math.max(14, v / top * h) })),
      t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "semibold" : "regular", { color: d === today ? ink : muted, label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + plural(v, "tap") }))]; })); }
const past = (ctx, rows) => { const list = (ctx.state.past || []).slice(0, rows);
  return VStack({ align: "leading", spacing: 0, ...LEFT }, t("Saved counts", 17, "semibold", { height: 32, ...LEFT }),
    list.length ? list.map(p => HStack({ spacing: 8, height: 36, ...LEFT }, t(p.n, 15, "semibold", { width: 64, ...LEFT }), second(sayDay(p.day, ctx.locale), 15, LEFT)))
      : second("Reset keeps the count here", 15, { height: 36, ...LEFT })); };
// a breakdown of the taps: today, the last 7 days, the busiest day
const stats = ctx => { const today = todayOf(ctx), w = Array.from({ length: 7 }, (_, i) => tapsOn(ctx, today - i)), stat = (name, v) => VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, second(name, 13), t(v, 15, "semibold"));
  return HStack({ spacing: 8, ...LEFT }, stat("Today", tapsOn(ctx, today)), stat("7 days", w.reduce((a, b) => a + b, 0)), stat("Busiest day", Math.max(...w))); };
const label = ctx => second(plural(tapsOn(ctx, todayOf(ctx)), "tap") + " today", 15, LEFT);

widget = {
  layout: 2,
  initialState: { count: 0, undo: [], log: {}, past: [] },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    add(ctx) { const s = ctx.state, d = todayOf(ctx); if (n(ctx) >= MAX) return;
      s.undo = [...(s.undo || []).filter(u => u.day === d), { count: n(ctx), day: d }].slice(-20); s.count = n(ctx) + 1;   // Undo reaches back only within today
      s.log = { ...(s.log || {}), [d]: tapsOn(ctx, d) + 1 }; for (const k of Object.keys(s.log)) if (+k < d - 30) delete s.log[k]; },
    undo(ctx) { const s = ctx.state; s.undo = (s.undo || []).filter(u => u.day === todayOf(ctx)); const last = s.undo.pop(); if (!last) return;
      if (last.reset) { s.past = (s.past || []).slice(1); if (last.dropped) s.past.push(last.dropped); }
      else if (s.log?.[last.day] > 0) s.log[last.day] -= 1;
      s.count = last.count; },
    reset(ctx) { const s = ctx.state; if (!n(ctx)) return;
      const d = todayOf(ctx), all = [{ n: n(ctx), day: d }, ...(s.past || [])];
      s.past = all.slice(0, 12); s.undo = [...(s.undo || []).filter(u => u.day === d), { count: n(ctx), reset: true, day: d, dropped: all[12] || null }].slice(-20); s.count = 0; },
  },
  render(ctx) {
    const f = ctx.family, k = n(ctx), col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, second("Tally"), Spacer({ minLength: 4 }), wheels(k, 122, 28), Spacer({ minLength: 8 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, main("Add", "add", null, { icon: "plus", maxWidth: "infinity", padding: { horizontal: 10 } }), undo(ctx)));
    const top = (w, font) => [HStack({ spacing: 8, ...LEFT }, t("Tally", 17, "semibold"), Spacer(), reset(ctx)), Spacer({ minLength: 8, maxHeight: 12 }), wheels(k, w, font), Spacer({ minLength: 8, maxHeight: 12 }), label(ctx)];
    const buttons = HStack({ spacing: 8, margin: { horizontal: -4 } }, plus({ maxWidth: "infinity" }), undo(ctx));
    if (f === "medium") return HStack({ ...root, align: "center", spacing: 16 },
      VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, HStack({ spacing: 8 }, second("Tally", 15, LEFT), Button({ action: "reset", hidden: n(ctx) === 0 }, Icon("arrow-counter-clockwise", { label: "Reset", font: 17, color: ink, width: 32, height: 32 })), undo(ctx, { width: 32, height: 32 })), Spacer({ minLength: 4 }), wheels(k, 186, 34), Spacer({ minLength: 6 }), label(ctx)),
      knob(100));
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, top(335, 48), Spacer({ minLength: 16 }), buttons),
      VStack({ align: "leading", spacing: 0, ...FULL }, t("This week", 17, "semibold", { height: 32, ...LEFT }), week(ctx, 56), Spacer({ minLength: 16 }), past(ctx, 3), Spacer()));
    const big = f === "extraLarge";
    return VStack(col, top(302, 48), Spacer({ minLength: 16, maxHeight: 16 }), buttons, Spacer({ minLength: 16, maxHeight: 20 }),
      t("This week", 17, "semibold", { height: 32, ...LEFT }), week(ctx, big ? 72 : 40), big ? [Spacer({ minLength: 16, maxHeight: 20 }), stats(ctx), Spacer({ minLength: 16, maxHeight: 20 }), past(ctx, 4)] : null, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("plus-circle", { font: 15 }), Text(String(n(ctx)), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Tally", { font: 15, weight: "semibold" }),
      Text(String(n(ctx)), { font: 15, lineLimit: 1, minScale: 0.6 }), Text(plural(tapsOn(ctx, todayOf(ctx)), "tap") + " today", { font: 15, color: "secondary", lineLimit: 1 })),
    inline: ctx => Text("Tally " + n(ctx)),
  },
  control: ctx => ({ title: "Add one", value: "Count " + Math.min(n(ctx), MAX), icon: "plus", action: "add" }),
};
