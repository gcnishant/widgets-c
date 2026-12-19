// Fast Timer: counts the time fasted live, with the time left to a fixed goal and a ring that fills.
// It only counts and shows: no advice, no calories, no weight.
const GOAL_HOURS = 16;          // the goal of each fast, in hours
const KEEP = 7;                 // how many past fasts are kept (start, end)
const UNDO_MINUTES = 60;        // how long the last tap can be undone
const STEP = 30 * 60000;        // the ring moves on every 30 minutes
const H = 3600000, GOAL = GOAL_HOURS * H, AHEAD = 6 * H;   // timeline pictures are made 6 hours ahead, then made anew at each reload

// from start.js / parts.js, as they are
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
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

// the look: deep purple night, white ink, a soft pink ring
const P = (light, dark) => ({ light, dark });
const S = system({ ground: P("#6B2AA0", "#451B69"), well: P("#571F84", "#331150"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: P("#FFC9E1", "#FFC9E1"), muted: P("#FFFFFFBF", "#FFFFFF9E") });
const { t, second, pair, box, root, ink, gray, accent } = S;
const TRACK = { color: "#FFFFFF", opacity: 0.18 };

const loc = ctx => { const l = String(ctx.locale || "en-US").split("@")[0].replace(/_/g, "-"); try { return Intl.DateTimeFormat.supportedLocalesOf([l]).length ? l : "en-US"; } catch (e) { return "en-US"; } };
const clockOf = (ctx, ms) => formatOf(loc(ctx), { hour: "numeric", minute: "2-digit", hourCycle: ctx.units?.hours === 24 ? "h23" : "h12", timeZone: ctx.timeZone }).format(new Date(ms));
const lengthOf = ms => { const m = Math.max(0, Math.floor(ms / 60000)), h = Math.floor(m / 60); return h ? h + " h " + String(m % 60).padStart(2, "0") + " min" : m + " min"; };
const shareOf = ctx => (ctx.state.start ? Math.min(1, Math.max(0, (ctx.now - ctx.state.start) / GOAL)) : 0);
const canUndo = ctx => !!ctx.state.undo && ctx.state.undo.until > ctx.now;
const pastOf = ctx => (Array.isArray(ctx.state.past) ? ctx.state.past : []);

widget = {
  layout: 2,
  initialState: { start: 0, past: [], undo: null },
  refreshMinutes: 60,
  actions: {
    start(ctx) {
      const s = ctx.state;
      if (s.start) return;   // already fasting: a late press of the control changes nothing
      s.undo = { start: 0, past: pastOf(ctx).slice(), until: ctx.now + UNDO_MINUTES * 60000 };
      s.start = ctx.now;
    },
    end(ctx) {
      const s = ctx.state;
      if (!s.start) return;  // not fasting: nothing to end
      s.undo = { start: s.start, past: pastOf(ctx).slice(), until: ctx.now + UNDO_MINUTES * 60000 };
      s.past = [[s.start, ctx.now], ...pastOf(ctx)].slice(0, KEEP);
      s.start = 0;
    },
    undo(ctx) {
      const s = ctx.state, u = s.undo;
      if (!u || u.until <= ctx.now) { s.undo = null; return; }
      s.start = u.start; s.past = u.past; s.undo = null;
    },
  },
  timeline(ctx) {
    const s = ctx.state, at = [];
    if (s.start) {
      const goalAt = s.start + GOAL;
      for (let k = Math.floor((ctx.now - s.start) / STEP) + 1; s.start + k * STEP <= goalAt; k++) at.push(s.start + k * STEP);
      at.push(goalAt + H);
    }
    if (canUndo(ctx)) at.push(s.undo.until + 1000);
    return [...new Set(at)].filter(x => x > ctx.now && x <= ctx.now + AHEAD).sort((a, b) => a - b).slice(0, 60).map(x => ({ at: x, state: {} }));
  },
  relevantNow(ctx) { const s = ctx.state; return !!s.start && ctx.now >= s.start + GOAL - STEP && ctx.now < s.start + GOAL + H; },

  render(ctx) {
    const f = ctx.family, s = ctx.state, past = pastOf(ctx), fasting = !!s.start, goalAt = s.start + GOAL, reached = fasting && ctx.now >= goalAt;
    const card = { ...root, design: "rounded", spacing: 0, align: "leading" }, gap = Spacer({ minLength: 0 });
    const lead = { maxWidth: "infinity", frameAlign: "leading" };

    const ring = (d, lw, center) => { const p = shareOf(ctx); return ZStack({ width: d, height: d, label: fasting ? Math.round(p * 100) + " percent of the " + GOAL_HOURS + " hour goal" : "Empty ring, no fast running" },
      Circle({ stroke: TRACK, lineWidth: lw, padding: lw / 2 }),
      Circle({ stroke: accent, lineWidth: lw, lineCap: "round", trim: [0, Math.max(p, 0.001)], rotation: -90, padding: lw / 2, accentable: true }),
      center ?? null); };
    const center = VStack({ spacing: 6 }, t(GOAL_HOURS + " h", 20, "bold"), second("goal", 15));
    const label = second(fasting ? "Fasting" : "Not fasting", 15, lead);
    const time = font => fasting
      ? Text({ date: s.start, style: "timer", font, weight: "bold", monospacedDigit: true, color: ink, lineLimit: 1, minScale: 0.7, accentable: true, height: font * 1.2, ...lead })
      : t("0:00:00", font, "bold", { accentable: true, height: font * 1.2, ...lead });
    const left = short => !fasting
      ? second(short || !past.length ? "Goal " + GOAL_HOURS + " h" : "Last " + lengthOf(past[0][1] - past[0][0]), 15, lead)
      : reached ? second(short ? "Goal reached" : GOAL_HOURS + " h goal reached", 15, lead)
      : HStack({ spacing: 4, ...lead }, Text({ timerInterval: [s.start, goalAt], countsDown: true, fixedSize: true, textAlign: "trailing", monospacedDigit: true, font: 15, color: gray }), second("left", 15));
    const go = (h, short, o = {}) => S.main(fasting ? (short ? "End" : "End fast") : short ? "Start" : "Start fast", fasting ? "end" : "start", {}, { height: h, maxWidth: "infinity", padding: { horizontal: short ? 8 : 12 }, ...o });
    const undo = d => S.round("arrow-bend-up-left", "Undo", "undo", {}, { hidden: !canUndo(ctx), color: ink, width: d, height: d, border: { color: { color: "#FFFFFF", opacity: 0.35 }, width: 1 }, clip: "circle" });
    const controls = (h, short, margin) => HStack({ spacing: 8, margin }, go(h, short), undo(h));

    // the hero column beside the ring
    const column = (h, margin) => VStack({ align: "leading", spacing: 0, ...FULL }, label, time(28), Spacer({ minLength: 4, maxHeight: 4 }), left(false), gap, controls(h, false, margin));

    // past fasts, newest first
    const row = h => ([a, b]) => HStack({ spacing: 8, height: h, maxWidth: "infinity" },
      t(sayDay(dayOf(a, ctx.timeZone), loc(ctx)) + " · " + clockOf(ctx, a), 15, "regular", lead),
      t(lengthOf(b - a), 15, "semibold", { monospacedDigit: true, fixedSize: true }));
    const list = h => List({ id: "fasts", spacing: 0 },
      Header({ height: 32 }, t("Last " + count(past.length, "fast"), 17, "semibold", { ...lead, minScale: 0.8 })),
      past.map(row(h)));
    // day 1: the goal, or the times of the fast that runs, in place of the list
    const facts = o => box({ maxWidth: "infinity", cornerRadius: "concentric", ...o }, HStack({ spacing: 16, align: "top" },
      fasting ? pair("Started", clockOf(ctx, s.start)) : pair("Goal", GOAL_HOURS + " hours"),
      fasting ? pair("Goal at", clockOf(ctx, goalAt)) : pair("Kept", "Last " + KEEP + " fasts")));
    const history = h => (past.length ? list(h) : facts({ maxHeight: "infinity" }));

    // the last fasts as bars, oldest at the left; a full bar is the goal or the longest fast
    const bars = (w, h) => {
      const shown = past.slice(0, KEEP).reverse(), top = Math.max(GOAL, ...shown.map(([a, b]) => b - a)), cw = (w - 8 * (KEEP - 1)) / KEEP, bh = h - 16 - 4 - 16 - 4, bw = 12;
      const slots = Array.from({ length: KEEP }, (_, i) => shown[i - (KEEP - shown.length)] ?? null);
      return VStack({ spacing: 4, height: h, ...lead, align: "leading" }, second("Length of the last fasts", 13, lead),
        HStack({ spacing: 8, height: bh, align: "bottom" }, slots.map(p => ZStack({ align: "bottom", width: cw, height: bh },
          Capsule({ fill: p ? accent : TRACK, width: bw, height: p ? Math.max(bw, (p[1] - p[0]) / top * bh) : bw, accentable: !!p })))),
        HStack({ spacing: 8 }, slots.map(p => t(p ? sayDay(dayOf(p[0], ctx.timeZone), loc(ctx), { weekday: "short" }) : " ", 13, "regular", { color: S.muted, width: cw, textAlign: "center", frameAlign: "center" }))));
    };
    // the quarters of the goal, with the clock time of each in the fast that runs
    const steps = () => HStack({ spacing: 8, align: "top", ...lead }, [0.25, 0.5, 0.75, 1].map(q => pair(Math.round(GOAL_HOURS * q * 10) / 10 + " h", fasting ? clockOf(ctx, s.start + q * GOAL) : "–", 13)));

    if (f === "small") return VStack({ ...card },
      HStack({ spacing: 8, height: 28 }, label, ring(28, 5)),
      time(28), left(true), Spacer({ minLength: 8 }), controls(36, true, { horizontal: -4, bottom: -4 }));
    if (f === "medium") return HStack({ ...card, spacing: 16 }, ring(122, 12, center), column(36, { trailing: -4, bottom: -4 }));
    const TOP = 130;
    if (f === "extraWide") {
      const col = (ctx.width - 40 - 32) / 2, d = 170;
      return HStack({ ...card, spacing: 32, align: "top" },
        VStack({ spacing: 16, width: col, maxHeight: "infinity", align: "leading" }, HStack({ spacing: 16, height: d }, ring(d, 16, center), column(40)), steps(), bars(col, ctx.height - 40 - d - 16 - 36 - 16)),
        VStack({ width: col, maxHeight: "infinity" }, history((ctx.height - 40 - 32) / KEEP)));
    }
    const top = HStack({ spacing: 16, height: TOP }, ring(TOP, 14, center), column(40, { trailing: -4 }));
    if (f === "extraLarge") return VStack({ ...card, spacing: 16 }, top, steps(), bars(ctx.width - 40, 96), history((ctx.height - 40 - TOP - 16 - 36 - 16 - 96 - 16 - 32) / 5));
    return VStack({ ...card, spacing: 16 }, top, history((ctx.height - 40 - TOP - 16 - 32) / 4));
  },

  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: shareOf(ctx), min: 0, max: 1, label: "Fast", valueLabel: ctx.state.start ? Math.floor(Math.max(0, ctx.now - ctx.state.start) / H) + "h" : "0h", style: "circularCapacity" }),
    rectangular: ctx => { const s = ctx.state; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(s.start ? "Fasting" : "Not fasting", { font: 15, weight: "semibold", lineLimit: 1 }),
      s.start ? Text({ date: s.start, style: "timer", font: 15, monospacedDigit: true, lineLimit: 1 }) : Text("Goal " + GOAL_HOURS + " h", { font: 15, lineLimit: 1 }),
      s.start ? Progress({ timerInterval: [s.start, s.start + GOAL] }) : Progress({ value: 0, total: 1 })); },
    inline: ctx => (ctx.state.start ? HStack(Text("Fasted"), Text({ date: ctx.state.start, style: "timer" })) : Text("Not fasting")),
  },
  control: ctx => (ctx.state.start
    ? { title: "End fast", value: "Since " + clockOf(ctx, ctx.state.start), icon: "stop", action: "end" }
    : { title: "Start fast", value: "Not fasting", icon: "timer", action: "start" }),
};
