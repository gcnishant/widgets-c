// Bedtime Countdown: live time left until the bedtime set here, then how long past it. "In bed" logs tonight, and the last nights show against the bedtime.
const BED = [22, 30];   // bedtime, 24-hour clock: 10:30 PM
const MORNING = 5;      // a night ends at 5 AM
const WIND = 4;         // the moon starts to rise this many hours before bedtime
const ON_TIME = 15;     // minutes after bedtime that still count as on time

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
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
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Moon rising: a fresh indigo night, a gold moon that climbs its arc as bedtime nears.
const { ground, well, ink, gray, accent, muted, t, second, main, box, root } = system({ ground: P("#2B2A9E", "#17165E"), well: P("#3B3AB8", "#25247A"), ink: "#FFFFFF", gray: "#FFFFFFC7", accent: "#FFD27A", muted: "#FFFFFFA6" });
const GOLD = "#FFD27A";

// Tonight: the evening that the clock belongs to (before 5 AM it is still last night), its bedtime and its key.
// A bedtime before MORNING (say 0:30) belongs to the evening before it, so it falls on the next calendar day.
const AFTER_MIDNIGHT = BED[0] * 60 + BED[1] < MORNING * 60 ? 1 : 0;
// The bedtime of the evening k nights before e, built on the local calendar so that a clock change between nights keeps the same time.
const bedOf = (e, k = 0) => new Date(e.getFullYear(), e.getMonth(), e.getDate() - k + AFTER_MIDNIGHT, BED[0], BED[1]).getTime();
const night = ctx => { const e = new Date(ctx.now - MORNING * 3600000), bed = bedOf(e);
  return { bed, key: dayOf(ctx.now - MORNING * 3600000, ctx.timeZone), end: new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1, MORNING).getTime() }; };
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units?.hours !== 24 }).format(new Date(ms));
const bedAt = ctx => clock(ctx, night(ctx).bed);
const late = (logged, bed) => { const m = Math.round((logged - bed) / 60000); return m <= ON_TIME ? "On time" : m < 60 ? m + " min late" : Math.floor(m / 60) + "h " + (m % 60) + "m late"; };
const mark = (ctx, key, bed) => { const v = ctx.state.beds?.[key]; return v == null ? 0 : (v - bed) / 60000 <= ON_TIME ? 1 : 0.4; };
const week = (ctx, n) => { const { key } = night(ctx), e = new Date(ctx.now - MORNING * 3600000); return Array.from({ length: n }, (_, i) => mark(ctx, key - (n - 1 - i), bedOf(e, n - 1 - i))); };
const onTimeLine = (ctx, n) => { const w = week(ctx, n); return w.filter(v => v === 1).length + " of " + n + " nights on time"; };
const state = ctx => { const { bed, key } = night(ctx), logged = ctx.state.beds?.[key];
  if (logged != null) return { kind: "in", label: "In bed", value: clock(ctx, logged), line: late(logged, bed), bed };
  if (ctx.now < bed) return { kind: "wait", label: "Bedtime in", line: "Bed at " + bedAt(ctx), bed };
  return { kind: "past", label: "Past bedtime", value: bedAt(ctx), line: "Time to sleep", bed }; };
const heroOf = (ctx, st, font) => st.kind !== "wait" ? t(st.value, font, "bold", { color: st.kind === "past" ? GOLD : ink, accentable: true, minScale: 0.7 })
  : Text({ timerInterval: [Math.min(ctx.now, st.bed - 1000), st.bed], countsDown: true, font, weight: "bold", color: ink, monospacedDigit: true, lineLimit: 1, minScale: 0.7, accentable: true });
const button = (ctx, st, h, o = {}) => main(st.kind === "in" ? "Undo" : "In bed", "inBed", {}, { icon: st.kind === "in" ? "arrow-bend-up-left" : "bed", height: h, maxWidth: "infinity", ...o });
// The arc of the night: the moon climbs from its low start toward the top right at bedtime.
const arc = (ctx, w, h, m) => { const { bed } = night(ctx), f = Math.max(0, Math.min(1, (ctx.now - (bed - WIND * 3600000)) / (WIND * 3600000)));
  const bx = 2 * (1 - f) * f * 0.3 + f * f * 0.85, by = (1 - f) * (1 - f) * 0.92 + 2 * (1 - f) * f * 0.05 + f * f * 0.12;
  return ZStack({ align: "topLeading", width: w, height: h, label: "The moon, " + Math.round(f * 100) + "% of the way to bedtime" },
    ZStack({ align: "topLeading", width: w - m, height: h - m, offset: { x: m / 2, y: m / 2 } }, Path({ d: [["M", 0, 0.92], ["Q", 0.3, 0.05, 0.85, 0.12]], stroke: { color: "#FFFFFF", opacity: 0.3 }, lineWidth: 3, lineCap: "round", dash: [2, 7], width: w - m, height: h - m })),
    Icon("moon", { font: Math.round(m / 1.2), style: "fill", color: GOLD, offset: { x: bx * (w - m), y: by * (h - m) }, accentable: true })); };
const labels = (ctx, n) => { const { key } = night(ctx); return Array.from({ length: n }, (_, i) => sayDay(key - (n - 1 - i), ctx.locale, { weekday: "narrow" })); };
const weekBlock = (ctx, w) => VStack({ align: "leading", spacing: 8, width: w },
  HStack({ maxWidth: "infinity" }, t("Last 7 nights", 15, "semibold"), Spacer(), second(onTimeLine(ctx, 7), 15)),
  HStack({ spacing: 0, width: w }, labels(ctx, 7).map(l => t(l, 13, "regular", { color: muted, maxWidth: "infinity", textAlign: "center" }))),
  Dots({ data: week(ctx, 7), columns: 7, gap: 0.9, color: GOLD, empty: { color: "#FFFFFF", opacity: 0.18 }, today: 6, width: w, label: onTimeLine(ctx, 7) }));
const monthBlock = (ctx, w) => { const logs = Object.values(ctx.state.beds ?? {}).slice(-28), avg = logs.length ? logs.reduce((a, v) => { const d = new Date(v), m = d.getHours() * 60 + d.getMinutes(); return a + (m < MORNING * 60 ? m + 1440 : m); }, 0) / logs.length : null;
  return box({ width: w, spacing: 8, cornerRadius: "concentric" }, HStack({ maxWidth: "infinity" }, t("Last 4 weeks", 15, "semibold"), Spacer(), second(onTimeLine(ctx, 28).replace(" nights", ""), 15)),
    Dots({ data: week(ctx, 28), columns: 14, gap: 0.5, color: GOLD, empty: { color: "#FFFFFF", opacity: 0.18 }, today: 27, width: w - 24, label: onTimeLine(ctx, 28) }),
    second(avg == null ? "Your average time in bed shows here" : "Average in bed " + clock(ctx, new Date(2026, 0, 1, 0, Math.round(avg)).getTime()), 13)); };

widget = {
  layout: 2,
  initialState: { beds: {} },
  refreshMinutes: 360,
  actions: {
    inBed(ctx, a) { const { key } = night(ctx), b = { ...(ctx.state.beds ?? {}) };
      if (b[key] != null) { if (a?.only) return; delete b[key]; } else b[key] = ctx.now;
      ctx.state.beds = Object.fromEntries(Object.entries(b).sort((x, y) => x[0] - y[0]).slice(-60)); },
  },
  timeline(ctx) { const out = [], step = 30 * 60000, start = Math.ceil(ctx.now / step) * step;
    for (let i = 0; i < 48; i++) out.push({ at: start + i * step + 1000, state: {} });
    const { bed, end } = night(ctx); [bed, end, bedOf(new Date(ctx.now - MORNING * 3600000), -1)].forEach(at => { if (at > ctx.now) out.push({ at: at + 500, state: {} }); });
    return out.sort((a, b) => a.at - b.at).slice(0, 56); },
  relevantNow(ctx) { const st = state(ctx); return st.kind !== "in" && ctx.now > st.bed - 3600000 && ctx.now < st.bed + 2 * 3600000; },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, st = state(ctx);
    const COL = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const top = w => VStack({ align: "leading", spacing: 4, width: w }, second(st.label, 15), heroOf(ctx, st, 28), second(st.line, 15, { minScale: 0.8 }));
    if (f === "small") return VStack(COL,
      HStack({ spacing: 4, maxWidth: "infinity" }, second(st.label, 15, LEFT), Icon("moon", { font: 17, style: "fill", color: GOLD })),
      heroOf(ctx, st, 28), second(st.line, 15, { minScale: 0.7 }), Spacer({ minLength: 8 }), button(ctx, st, 36, { margin: { horizontal: -4, bottom: -4 } }));
    if (f === "medium") return HStack({ ...root, design: "rounded", spacing: 12 },
      VStack({ align: "leading", spacing: 0, width: 156, maxHeight: "infinity" }, top(156), Spacer({ minLength: 8 }), button(ctx, st, 36, { margin: { leading: -4, bottom: -4 } })),
      VStack({ spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, Spacer(), arc(ctx, W - 40 - 168, H - 60, 34), Spacer()));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, design: "rounded", spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, HStack({ spacing: 12 }, top(col - 132), arc(ctx, 120, 104, 40)), Spacer({ minLength: 12 }), weekBlock(ctx, col), Spacer({ minLength: 12 }), button(ctx, st, 44, { margin: { horizontal: -4, bottom: -4 } })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, monthBlock(ctx, col), Spacer())); }
    return VStack(COL, HStack({ spacing: 12, align: "top" }, top(W - 40 - 132), arc(ctx, 120, 104, 40)), Spacer({ minLength: 16 }),
      weekBlock(ctx, W - 40), Spacer({ minLength: 16 }), f === "extraLarge" ? monthBlock(ctx, W - 40) : null, f === "extraLarge" ? Spacer({ minLength: 16 }) : null,
      button(ctx, st, 44, { margin: { horizontal: -4, bottom: -4 } }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const st = state(ctx); return VStack({ spacing: 2 }, Icon(st.kind === "in" ? "check" : "moon", { font: 15, style: "fill", label: st.label }),
      st.kind === "wait" ? Text({ timerInterval: [Math.min(ctx.now, st.bed - 1000), st.bed], countsDown: true, font: 13, monospacedDigit: true, lineLimit: 1, minScale: 0.6, textAlign: "center" }) : Text(st.kind === "in" ? "In bed" : "Late", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const st = state(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(st.label, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      st.kind !== "wait" ? Text(st.value, { font: 15, lineLimit: 1, minScale: 0.6 }) : Text({ timerInterval: [Math.min(ctx.now, st.bed - 1000), st.bed], countsDown: true, font: 15, monospacedDigit: true, lineLimit: 1 }),
      Text(st.line, { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const st = state(ctx); return st.kind === "wait" ? HStack(Text("Bed in"), Text({ timerInterval: [Math.min(ctx.now, st.bed - 1000), st.bed], countsDown: true })) : Text(st.kind === "in" ? "In bed " + st.value : "Past bedtime", { lineLimit: 1, minScale: 0.6 }); },
  },
  control: ctx => ({ title: "In bed", value: ctx.state.beds?.[night(ctx).key] != null ? "Logged" : "Bed " + bedAt(ctx), icon: "bed", action: "inBed", args: { only: true } }),
};
