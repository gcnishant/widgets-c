// Box Breathing: 4 rounds of in 4 s, hold 4 s, out 4 s, hold 4 s. Timeline entries move the phase on without taps.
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark });
const PALETTE = { ground: P("#99EBAA", "#042F12"), well: P("#7CDD93", "#0D401E"), ink: P("#04270F", "#E7F7E9"), gray: P("#04270FBF", "#E7F7E9B8"), accent: P("#005725", "#86DF9A"), muted: P("#04270FB8", "#E7F7E99E") };
const PHASE = 4000, ROUNDS = 4, TOTAL = PHASE * 4 * ROUNDS, KEEP = 35;
const WORDS = ["Breathe in", "Hold", "Breathe out", "Hold"], SHORT = ["In", "Hold", "Out", "Hold"];

// The session now: idle, running (with its phase) or done (finished, not yet folded into the log)
const runOf = ctx => {
  const s = ctx.state, start = s.start || 0, el = ctx.now - start;
  if (!start || el < 0) return { idle: true };
  if (el >= TOTAL) return { done: dayOf(start + TOTAL, ctx.timeZone) === dayOf(ctx.now, ctx.timeZone), idle: true, pending: dayOf(start + TOTAL, ctx.timeZone) };
  const k = Math.floor(el / PHASE), ps = start + k * PHASE;
  return { on: true, k, phase: k % 4, round: Math.floor(k / 4) + 1, ps, pe: ps + PHASE };
};
const doneOn = (ctx, day) => { const r = runOf(ctx); return (ctx.state.log?.[day] || 0) + (r.pending === day ? 1 : 0); };
const fold = ctx => {
  const s = ctx.state; s.log = s.log || {};
  if (s.start && ctx.now >= s.start + TOTAL) { const d = dayOf(s.start + TOTAL, ctx.timeZone); s.log[d] = (s.log[d] || 0) + 1; s.start = 0; }
  const today = dayOf(ctx.now, ctx.timeZone);
  for (const key of Object.keys(s.log)) if (+key < today - KEEP) delete s.log[key];
};

widget = {
  layout: 2,
  initialState: { start: 0, log: {} },
  refreshMinutes: 720,
  actions: {
    toggle(ctx) { fold(ctx); ctx.state.start = ctx.state.start ? 0 : ctx.now; },
  },
  timeline(ctx) {
    const s = ctx.state, out = [];
    if (s.start) for (let k = 1; k <= TOTAL / PHASE; k++) { const at = s.start + k * PHASE; if (at > ctx.now) out.push({ at, state: {} }); }
    return [...out, ...midnights(ctx.now, 2)].sort((a, b) => a.at - b.at);
  },
  relevantNow(ctx) { return !!runOf(ctx).on; },
  control: ctx => ({ title: "Start or stop", value: doneOn(ctx, dayOf(ctx.now, ctx.timeZone)) + " today", icon: "timer", action: "toggle" }),
  lockScreen: {
    circular: ctx => { const r = runOf(ctx), n = doneOn(ctx, dayOf(ctx.now, ctx.timeZone));
      return r.on ? VStack({ spacing: 0 }, Text(SHORT[r.phase], { font: 13, weight: "semibold", lineLimit: 1 }), Text({ timerInterval: [r.ps, r.pe], countsDown: true, font: 15, monospacedDigit: true, lineLimit: 1, textAlign: "center" }))
        : VStack({ spacing: 0 }, Icon("wind", { font: 17, label: "Breathing" }), Text(String(n), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const r = runOf(ctx), n = doneOn(ctx, dayOf(ctx.now, ctx.timeZone));
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Box breathing", { font: 15, weight: "semibold", lineLimit: 1 }),
        r.on ? Text(WORDS[r.phase] + ", round " + r.round, { font: 15, lineLimit: 1, minScale: 0.6 }) : Text(count(n, "session") + " today", { font: 15, lineLimit: 1, minScale: 0.6 }),
        r.on ? Progress({ timerInterval: [r.ps, r.pe] }) : Text("4 rounds of 16 s", { font: 15, color: "secondary", lineLimit: 1 })); },
    inline: ctx => { const r = runOf(ctx);
      return r.on ? HStack(Text(WORDS[r.phase]), Text({ timerInterval: [r.ps, r.pe], countsDown: true })) : Text("Breathing: " + doneOn(ctx, dayOf(ctx.now, ctx.timeZone)) + " today"); },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, r = runOf(ctx), today = dayOf(ctx.now, ctx.timeZone), n = doneOn(ctx, today);
    const { t, second, main, root, accent, ink, gray, muted } = system(PALETTE), TRACK = { color: ink, opacity: 0.15 };
    const word = r.on ? WORDS[r.phase] : r.done ? "Session" : "Ready";
    const square = (S, inner) => {
      const T = Math.max(5, Math.round(S / 18)), G = 3, L = S - 2 * (T + G);
      const side = i => Capsule({ fill: r.done || (r.on && i === r.phase) ? accent : TRACK, width: i % 2 ? T : L, height: i % 2 ? L : T });
      return ZStack({ width: S, height: S, label: r.on ? WORDS[r.phase] + ", side " + (r.phase + 1) + " of 4" : r.done ? "All 4 sides done" : "Square of 4 sides" },
        VStack({ spacing: G, width: S, height: S }, side(0), HStack({ spacing: 0, width: S, height: L }, side(3), Spacer({ minLength: 0 }), side(1)), side(2)),
        VStack({ spacing: 2, width: L, height: L }, inner));
    };
    const timer = (font, o = {}) => r.on ? Text({ timerInterval: [r.ps, r.pe], countsDown: true, font, weight: "bold", monospacedDigit: true, lineLimit: 1, color: ink, textAlign: "center", ...o })
      : t(r.done ? "Done" : "4 s", font, "bold", { accentable: true, ...o });
    const inside = big => [t(word, 15, "semibold", { color: accent }), timer(big, { height: big * 1.2 }), second(r.on ? "Round " + r.round + (big > 28 ? " of " : "/") + ROUNDS : ROUNDS + " rounds", 15)];
    const go = o => main(r.on ? "Stop" : "Start", "toggle", null, { icon: r.on ? "stop" : "play", maxWidth: "infinity", ...o });
    const steps = VStack({ align: "leading", spacing: 4 }, WORDS.map((w, i) => {
      const now = r.on && r.phase === i;
      return HStack({ spacing: 6, height: 16 }, t(w, 13, now ? "semibold" : "regular", { color: now ? accent : gray, width: 92, frameAlign: "leading" }), t("4 s", 13, "regular", { color: muted }));
    }));
    const days = Array.from({ length: 7 }, (_, i) => today - 6 + i), counts = days.map(d => doneOn(ctx, d)), top = Math.max(3, ...counts), total = counts.reduce((a, b) => a + b, 0);
    const week = (h = 40) => VStack({ spacing: 6, maxWidth: "infinity", align: "leading" },
      HStack({ spacing: 8 }, second("Last 7 days", 15, { maxWidth: "infinity", frameAlign: "leading" }), t(count(total, "session"), 15, "semibold")),
      HStack({ spacing: 0, maxWidth: "infinity" }, days.map((d, i) => VStack({ spacing: 4, maxWidth: "infinity" },
        ZStack({ align: "bottom", width: 12, height: h }, Capsule({ fill: counts[i] > 0 || d === today ? accent : TRACK, width: 12, height: Math.max(12, counts[i] / top * h), label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + count(counts[i], "session") })),
        t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "semibold" : "regular", { color: d === today ? ink : muted })))));
    const month = h => { const back = Array.from({ length: 28 }, (_, i) => today - 27 + i), marks = back.map(d => Math.min(1, doneOn(ctx, d) / 3)), active = marks.filter(v => v > 0).length;
      return VStack({ spacing: 6, align: "leading", maxWidth: "infinity" },
        HStack({ spacing: 8 }, second("Last 4 weeks", 15, { maxWidth: "infinity", frameAlign: "leading" }), t(count(active, "day"), 15, "semibold")),
        Dots({ data: marks, columns: 7, gap: 0.3, shape: "rounded", color: accent, empty: TRACK, today: 27, height: h, width: h * 7 / 4, label: count(active, "day") + " with a session in 4 weeks" })); };
    const card = { ...root, spacing: 0, align: "leading" }, gap = Spacer({ minLength: 0 });
    const hero = (o = {}) => VStack({ align: "leading", spacing: 2, ...o }, second("Sessions today", 15), t(String(n), 34, "bold", { contentTransition: "numericText", accentable: true }));
    if (f === "small") return VStack(card,
      HStack({ spacing: 8, align: "top" }, square(52, [r.on ? Text({ timerInterval: [r.ps, r.pe], countsDown: true, font: 13, weight: "semibold", monospacedDigit: true, lineLimit: 1, color: ink, textAlign: "center" })
        : Icon(r.done ? "check" : "wind", { font: 17, color: accent, label: r.done ? "Done" : "Breathing" })]), gap,
        VStack({ align: "trailing", spacing: 4 }, t(String(n), 20, "bold", { contentTransition: "numericText", accentable: true }), second("today", 15))),
      gap, t(r.on ? WORDS[r.phase] : r.done ? "Session done" : "Box breathing", 17, "bold", { height: 21 }), gap, go({ height: 36, margin: { horizontal: -4, bottom: -4 } }));
    if (f === "medium") return HStack({ ...card, spacing: 16 }, square(122, inside(28)),
      VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, hero(), Spacer({ minLength: 8 }), go({ height: 36, padding: { leading: 16, trailing: 24 }, margin: { trailing: -4, bottom: -4 } })));
    const top4 = HStack({ spacing: 16, align: "top" }, square(156, inside(34)), VStack({ align: "leading", spacing: 12, maxWidth: "infinity" }, hero(), steps));
    const bar = r.on ? Progress({ timerInterval: [ctx.state.start, ctx.state.start + TOTAL], tint: accent }) : Progress({ value: r.done ? 1 : 0, total: 1, tint: accent });
    if (f === "extraWide") return HStack({ ...card, spacing: 32, align: "top" },
      VStack({ spacing: 0, align: "leading", maxWidth: "infinity", maxHeight: "infinity" }, top4, gap, go({ margin: { leading: -4, bottom: -4 } })),
      VStack({ spacing: 0, align: "leading", maxWidth: "infinity", maxHeight: "infinity" }, week(40), gap, month(124)));
    if (f === "extraLarge") return VStack(card, top4, Spacer({ minLength: 12 }), ZStack({ height: 8, maxWidth: "infinity" }, bar), Spacer({ minLength: 16 }), week(40), Spacer({ minLength: 16 }), month(124), gap, go({ margin: { horizontal: -4, bottom: -4 } }));
    return VStack(card, top4, gap, week(40), gap, go({ margin: { horizontal: -4, bottom: -4 } }));
  },
};
