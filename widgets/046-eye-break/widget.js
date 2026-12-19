// Eye Break: the 20-20-20 habit. Start a 20 minute timer; when it ends, look about 20 feet (6 m) away for 20 seconds and tap Done.
// It can't ring or notify: it only shows the time on the Home Screen.
const WORK = 20;        // minutes between breaks
const AWAY = 20;        // seconds to look away
const TODAY_SLOTS = 12; // dots for today's breaks

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Far horizon: a low line across the pink sky, a sun dot that travels along it as the 20 minutes pass.
const { ground, well, ink, gray, accent, muted, t, second, main, quiet, box, root } = system({ ground: P("#FFBFDC", "#3E162B"), well: P("#FFA3CF", "#53223B"), ink: P("#331123", "#FFECF4"), gray: P("#331123BF", "#FFECF4B8"), accent: P("#800953", "#FFA9D2"), muted: P("#331123B8", "#FFECF49E") });

const MIN = 60000;
const phase = ctx => { const s = ctx.state.start; if (s == null || ctx.now > s + (WORK + 60) * MIN) return "idle"; return ctx.now < s + WORK * MIN ? "run" : "due"; };
const today = ctx => ctx.state.log?.[dayOf(ctx.now, ctx.timeZone)] ?? 0;
const away = ctx => (ctx.units?.system === "metric" ? "6 m" : "20 ft");
const words = ctx => { const p = phase(ctx), n = today(ctx);
  if (p === "run") return { label: "Next break in", line: "Then look " + away(ctx) + " away" };
  if (p === "due") return { label: "Break time", hero: "Look " + away(ctx) + " away", line: "for " + AWAY + " seconds, then Done" };
  return { label: "Eye break", hero: "Ready", line: "Every " + WORK + " minutes" }; };
const heroOf = (ctx, font, o = {}) => { const p = phase(ctx), w = words(ctx), s = ctx.state.start;
  return p === "run" ? Text({ timerInterval: [Math.min(ctx.now, s + WORK * MIN - 1000), s + WORK * MIN], countsDown: true, font, weight: "bold", color: ink, monospacedDigit: true, lineLimit: 1, minScale: 0.7, accentable: true, ...o })
    : t(w.hero, p === "due" && font > 28 ? 28 : font, "bold", { minScale: 0.7, accentable: true, contentTransition: "numericText", ...o }); };
const mainBtn = (ctx, h, o = {}) => { const p = phase(ctx);
  return p === "run" ? main("Stop", "stop", {}, { icon: "stop", height: h, maxWidth: "infinity", ...o }) : p === "due" ? main("Done", "done", {}, { icon: "check", height: h, maxWidth: "infinity", ...o })
    : main("Start", "start", {}, { icon: "play", height: h, maxWidth: "infinity", ...o }); };
// The horizon: a line, the sun on it. Its place is the share of the 20 minutes that has passed.
const horizon = (ctx, w, h) => { const p = phase(ctx), f = p === "idle" ? 0 : p === "due" ? 1 : Math.min(1, (ctx.now - ctx.state.start) / (WORK * MIN)), d = Math.min(28, h * 0.45);
  return ZStack({ align: "topLeading", width: w, height: h, label: p === "idle" ? "Timer not running" : Math.round(f * 100) + "% of the way to the break" },
    Capsule({ fill: { color: ink, opacity: 0.2 }, width: w, height: 4, offset: { y: h * 0.72 - 2 } }),
    Capsule({ fill: accent, width: Math.max(4, f * w), height: 4, offset: { y: h * 0.72 - 2 }, accentable: true }),
    Circle({ fill: accent, width: d, height: d, offset: { x: f * (w - d), y: h * 0.72 - d / 2 }, opacity: p === "idle" ? 0.35 : 1 })); };
const dotsToday = (ctx, w) => Dots({ data: Array.from({ length: TODAY_SLOTS }, (_, i) => (i < today(ctx) ? 1 : 0)), columns: TODAY_SLOTS, gap: 0.45, color: accent, empty: { color: ink, opacity: 0.15 }, width: w, label: count(today(ctx), "break") + " today" });
const weekCols = (ctx, w, ch = 56) => { const d0 = dayOf(ctx.now, ctx.timeZone), days = Array.from({ length: 7 }, (_, i) => d0 - 6 + i), vals = days.map(d => ctx.state.log?.[d] ?? 0), top = Math.max(6, ...vals), cw = 14, sum = vals.reduce((a, b) => a + b, 0);
  return box({ width: w, spacing: 8, cornerRadius: "concentric" }, HStack({ maxWidth: "infinity" }, t("Last 7 days", 15, "semibold"), Spacer(), second(count(sum, "break"), 15)),
    ZStack({ label: count(sum, "break") + " in the last 7 days, " + vals[6] + " today" }, HStack({ spacing: 0, width: w - 24, align: "bottom" }, days.map((d, i) => VStack({ spacing: 4, maxWidth: "infinity" },
      ZStack({ align: "bottom", width: cw, height: ch }, Capsule({ fill: vals[i] > 0 ? accent : { color: ink, opacity: 0.25 }, width: cw, height: Math.max(cw, vals[i] / top * ch) })),
      t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, i === 6 ? "bold" : "regular", { color: i === 6 ? ink : muted })))))); };

widget = {
  layout: 2,
  initialState: { start: null, log: {} },
  refreshMinutes: 60,
  actions: {
    start(ctx) { ctx.state.start = ctx.now; },
    stop(ctx) { ctx.state.start = null; },
    done(ctx) { const d = dayOf(ctx.now, ctx.timeZone), log = { ...(ctx.state.log ?? {}) }; log[d] = (log[d] ?? 0) + 1;
      ctx.state.log = Object.fromEntries(Object.entries(log).filter(([k]) => +k > d - 60)); ctx.state.start = ctx.now; },
    toggle(ctx) { const p = phase(ctx); if (p === "idle") widget.actions.start(ctx); else if (p === "run") widget.actions.stop(ctx); else widget.actions.done(ctx); },
  },
  timeline(ctx) { const s = ctx.state.start, out = [];
    if (s != null) { for (let m = 2; m <= WORK; m += 2) if (s + m * MIN > ctx.now) out.push({ at: s + m * MIN + 500, state: {} }); if (s + (WORK + 60) * MIN > ctx.now) out.push({ at: s + (WORK + 60) * MIN + 500, state: {} }); }
    const n = new Date(ctx.now); out.push({ at: new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1).getTime() + 1000, state: {} });
    return out.sort((a, b) => a.at - b.at); },
  relevantNow(ctx) { return phase(ctx) === "due"; },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, w = words(ctx), p = phase(ctx);
    const COL = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const stop = (o = {}) => quiet("Stop", "stop", {}, { hidden: p !== "due", ...o });
    if (f === "small") return VStack(COL, second(w.label, 15), heroOf(ctx, p === "due" ? 17 : 28, p === "due" ? { lineLimit: 2 } : {}), second(w.line, 13, { lineLimit: 2, minScale: 0.9 }), Spacer({ minLength: 8 }),
      mainBtn(ctx, 36, { margin: { horizontal: -4, bottom: -4 } }));
    const top = width => VStack({ align: "leading", spacing: 4, width }, second(w.label, 15), heroOf(ctx, 34), second(w.line, 15, { minScale: 0.8 }));
    if (f === "medium") return HStack({ ...root, design: "rounded", spacing: 16 },
      VStack({ align: "leading", spacing: 0, width: 160, maxHeight: "infinity" }, second(w.label, 15), heroOf(ctx, 28), second(w.line, 15, { minScale: 0.7 }), Spacer({ minLength: 8 }), mainBtn(ctx, 36, { margin: { leading: -4, bottom: -4 } })),
      VStack({ spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, Spacer(), horizon(ctx, W - 40 - 176, 56), Spacer({ minLength: 4 }),
        p === "due" ? stop({ margin: { bottom: -4 } }) : second(count(today(ctx), "break") + " today", 13, { height: 32 })));
    const buttons = HStack({ spacing: 8, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, mainBtn(ctx, 44), stop({ height: 44 }));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, design: "rounded", spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(col), Spacer({ minLength: 12 }), horizon(ctx, col, 72), Spacer({ minLength: 12 }), buttons),
        VStack({ align: "leading", spacing: 12, width: col, maxHeight: "infinity" }, HStack({ maxWidth: "infinity" }, t("Today", 15, "semibold"), Spacer(), second(count(today(ctx), "break"), 15)), dotsToday(ctx, col), Spacer({ minLength: 4 }), weekCols(ctx, col, 140))); }
    return VStack(COL, top(W - 40), Spacer({ minLength: 12 }), horizon(ctx, W - 40, 72), Spacer({ minLength: 12 }),
      HStack({ maxWidth: "infinity" }, t("Today", 15, "semibold"), Spacer(), second(count(today(ctx), "break"), 15)), Spacer({ minLength: 8 }), dotsToday(ctx, W - 40), Spacer({ minLength: 16 }),
      f === "extraLarge" ? weekCols(ctx, W - 40, 120) : null, f === "extraLarge" ? Spacer({ minLength: 16 }) : null, buttons);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const p = phase(ctx), s = ctx.state.start; return VStack({ spacing: 2 }, Icon("eye", { font: 15, style: "fill", label: words(ctx).label }),
      p === "run" ? Text({ timerInterval: [Math.min(ctx.now, s + WORK * MIN - 1000), s + WORK * MIN], countsDown: true, font: 13, monospacedDigit: true, lineLimit: 1, minScale: 0.6, textAlign: "center" }) : Text(p === "due" ? "Now" : String(today(ctx)), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const p = phase(ctx), w = words(ctx), s = ctx.state.start; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(p === "idle" ? "Eye break" : w.label, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      p === "run" ? Text({ timerInterval: [Math.min(ctx.now, s + WORK * MIN - 1000), s + WORK * MIN], countsDown: true, font: 15, monospacedDigit: true, lineLimit: 1 }) : Text(p === "due" ? "Look " + away(ctx) + " away" : "Not running", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(count(today(ctx), "break") + " today", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const p = phase(ctx), s = ctx.state.start; return p === "run" ? HStack(Text("Eye break"), Text({ timerInterval: [Math.min(ctx.now, s + WORK * MIN - 1000), s + WORK * MIN], countsDown: true })) : Text(p === "due" ? "Eye break now" : count(today(ctx), "eye break") + " today", { lineLimit: 1, minScale: 0.6 }); },
  },
  control: ctx => { const p = phase(ctx); return { title: "Start or stop", value: p === "run" ? "Until " + formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units?.hours !== 24 }).format(new Date(ctx.state.start + WORK * MIN)) : p === "due" ? "Look away" : "Not running", icon: "timer", action: "toggle" }; },
};
