// Laundry Timer: a wash countdown and a dry countdown, each started with a preset time. Stop ends one early.
// The time left runs live on the Home Screen. The widget can't ring or notify you: for an alert, use the Clock or Reminders app.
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

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const PINK = "#FFC9E1";
const { t, second, main, quiet, well, ink, muted, root } = system({ ground: P("#6B2AA0", "#451B69"), well: P("#571F84", "#331150"), ink: "#FFFFFF", gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: PINK, muted: P("#FFFFFFBF", "#FFFFFF9E") });
const MIN = 60000;
const KINDS = { wash: { name: "Wash", icon: "washing-machine", presets: [30, 45, 60], start: 45 }, dry: { name: "Dry", icon: "t-shirt", presets: [45, 60, 75], start: 60 } };

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const run = (ctx, k) => (ctx.state.runs || {})[k] || null;                          // {start, end} or null
const phase = (ctx, k) => { const r = run(ctx, k); return !r || (ctx.now >= r.end && dayOf(r.end, ctx.timeZone) < todayOf(ctx)) ? "idle" : ctx.now < r.end ? "running" : "done"; };   // a run that ended before today counts as idle
const clock = (ctx, ms) => new Intl.DateTimeFormat(ctx.locale, { timeZone: ctx.timeZone, hour: "numeric", minute: "2-digit", hour12: ctx.units?.hours === 12 }).format(new Date(ms));
const loads = (ctx, k) => ((ctx.state.log || {})[todayOf(ctx)] || {})[k] || 0;
const live = (r, font, o = {}) => Text({ timerInterval: [r.start, r.end], countsDown: true }, { font, weight: "bold", color: ink, monospacedDigit: true, lineLimit: 1, fixedSize: true, ...o });
// what the one button of small does next: start a wash, stop it, start the dry, stop it
const nextStep = ctx => { const w = phase(ctx, "wash"), d = phase(ctx, "dry");
  if (d === "running") return { kind: "dry", stop: true }; if (w === "running") return { kind: "wash", stop: true };
  if (w === "done" && (d === "idle" || run(ctx, "dry").start < run(ctx, "wash").end)) return { kind: "dry" }; return { kind: "wash" }; };   // a dry from before this wash does not count

// the motif: the round door of the machine, a ring that empties as the time runs out, the time left inside it
function door(ctx, k, d, inside) { const r = run(ctx, k), p = phase(ctx, k), ring = Math.max(6, d / 10);
  return ZStack({ width: d, height: d, label: KINDS[k].name + (p === "running" ? ", running" : p === "done" ? ", done" : ", not started") },
    Circle({ fill: well }),
    p === "running" ? Progress({ timerInterval: [r.start, r.end], countsDown: true, style: "circular", tint: PINK, width: d - ring, height: d - ring }) : Circle({ stroke: p === "done" ? PINK : { color: "#FFFFFF", opacity: 0.25 }, lineWidth: ring, width: d - ring, height: d - ring }),
    p === "running" && inside ? live(r, 20) : p === "done" ? Icon("check", { font: d >= 100 ? 34 : 17, weight: "bold", color: PINK }) : Icon(KINDS[k].icon, { font: d >= 100 ? 34 : 17, color: "#FFFFFF", style: "duotone", fill: PINK })); }
const status = (ctx, k) => { const r = run(ctx, k), p = phase(ctx, k);
  return p === "running" ? "Ends " + clock(ctx, r.end) : p === "done" ? (r.stopped ? "Stopped " : "Done ") + clock(ctx, r.end) : "Not started"; };
// presets when idle or done, Stop while it runs: both in 1 slot of 32
const controls = (ctx, k, w) => { const p = phase(ctx, k), gap = 6, cw = (w - gap * 2) / 3;
  return p === "running" ? quiet("Stop", "stop", { kind: k }, { icon: "stop", width: w, label: KINDS[k].name })
    : HStack({ spacing: gap, width: w }, KINDS[k].presets.map(m => Button({ action: "start", args: { kind: k, min: m } }, t(m + "m", 15, "semibold", { width: cw, height: 32, border: { color: { color: "#FFFFFF", opacity: 0.35 }, width: 1 }, clip: "capsule", label: "Start " + KINDS[k].name.toLowerCase() + ", " + m + " minutes" })))); };
// the big number of a timer: the live time left, or Ready, or Done
const hero = (ctx, k, font) => { const p = phase(ctx, k); return p === "running" ? live(run(ctx, k), font) : t(p === "done" ? (run(ctx, k).stopped ? "Stopped" : "Done") : "Ready", font, "bold", { color: p === "done" ? PINK : ink, minScale: 0.8 }); };
const column = (ctx, k, w, d) => VStack({ align: "leading", spacing: 8, width: w }, VStack({ align: "leading", spacing: 2 }, t(KINDS[k].name, 15, "semibold"), hero(ctx, k, 28)), door(ctx, k, d, false), second(status(ctx, k), 15, { minScale: 0.9, maxWidth: "infinity", frameAlign: "leading" }), controls(ctx, k, w));
const today = ctx => second("Today: " + loads(ctx, "wash") + (loads(ctx, "wash") === 1 ? " wash" : " washes") + ", " + loads(ctx, "dry") + (loads(ctx, "dry") === 1 ? " dry" : " dries"), 15, LEFT);
const lastLoad = ctx => { const x = (ctx.state.past || [])[0]; return second(x ? "Last: " + KINDS[x.kind].name.toLowerCase() + " " + x.min + " min, " + sayDay(dayOf(x.start, ctx.timeZone), ctx.locale, { weekday: "short" }) + " " + clock(ctx, x.start) : "No loads yet", 15, { minScale: 0.8, ...LEFT }); };
const history = (ctx, rows) => { const list = (ctx.state.past || []).slice(0, rows);
  return VStack({ align: "leading", spacing: 0, ...LEFT }, t("Recent loads", 17, "semibold", { height: 32, ...LEFT }),
    list.length ? list.map(x => HStack({ spacing: 8, height: 32, ...LEFT }, t(KINDS[x.kind].name, 15, "semibold", { width: 56, frameAlign: "leading" }), second(x.min + " min", 15, { width: 64, frameAlign: "leading" }), second(sayDay(dayOf(x.start, ctx.timeZone), ctx.locale, { weekday: "short" }) + " " + clock(ctx, x.start), 15, LEFT)))
      : second("Your loads show here", 15, { height: 32, ...LEFT })); };

// the preset times and what they suit, for extra large
const presets = () => VStack({ align: "leading", spacing: 0, ...LEFT }, t("Preset times", 17, "semibold", { height: 32, ...LEFT }),
  [["Wash", "30m quick, 45m normal, 60m heavy"], ["Dry", "45m light, 60m normal, 75m heavy"]].map(([k, v]) => HStack({ spacing: 8, height: 32, ...LEFT }, t(k, 15, "semibold", { width: 56, frameAlign: "leading" }), second(v, 15, { minScale: 0.8, ...LEFT }))));

widget = {
  layout: 2,
  initialState: { runs: {}, log: {}, past: [] },
  refreshMinutes: 360,
  timeline(ctx) { const out = midnights(ctx.now); for (const k of ["wash", "dry"]) { const r = run(ctx, k); if (r && r.end > ctx.now) out.push({ at: r.end + 1000, state: {} }, { at: r.end + 30 * MIN, state: {} }); } return out.sort((a, b) => a.at - b.at); },
  relevantNow(ctx) { return ["wash", "dry"].some(k => { const r = run(ctx, k); return r && ctx.now < r.end + 30 * MIN; }); },
  actions: {
    start(ctx, args) { const k = KINDS[args?.kind] ? args.kind : "wash", m = Math.min(240, Math.max(1, +args?.min || KINDS[k].start)), d = todayOf(ctx);
      ctx.state.runs = { ...(ctx.state.runs || {}), [k]: { start: ctx.now, end: ctx.now + m * MIN } };
      const log = { ...(ctx.state.log || {}) }; log[d] = { ...(log[d] || {}), [k]: ((log[d] || {})[k] || 0) + 1 }; for (const x of Object.keys(log)) if (+x < d - 14) delete log[x]; ctx.state.log = log;
      ctx.state.past = [{ kind: k, min: m, start: ctx.now }, ...(ctx.state.past || [])].slice(0, 8); },
    stop(ctx, args) { const k = KINDS[args?.kind] ? args.kind : "wash", r = run(ctx, k); if (r && ctx.now < r.end) ctx.state.runs = { ...ctx.state.runs, [k]: { start: r.start, end: ctx.now, stopped: true } };
      const past = [...(ctx.state.past || [])], i = past.findIndex(x => x.kind === k && x.start === r.start); if (i >= 0) { past[i] = { ...past[i], min: Math.max(1, Math.round((ctx.now - r.start) / MIN)) }; ctx.state.past = past; } },
    step(ctx) { const s = nextStep(ctx); if (s.stop) widget.actions.stop(ctx, { kind: s.kind }); else widget.actions.start(ctx, { kind: s.kind, min: KINDS[s.kind].start }); },
  },
  render(ctx) {
    const f = ctx.family, col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") { const st = nextStep(ctx), k = st.kind;
      return VStack(col, HStack({ spacing: 6, ...LEFT }, Icon(KINDS[k].icon, { font: 17, color: "#FFFFFF" }), t(KINDS[k].name, 15, "semibold", LEFT)), Spacer({ minLength: 4, maxHeight: 4 }), hero(ctx, k, 28),
        Spacer({ minLength: 8 }), VStack({ margin: { horizontal: -4, bottom: -4 } }, main(st.stop ? "Stop" : KINDS[k].name + " " + KINDS[k].start + "m", st.stop ? "stop" : "start", { kind: k, min: KINDS[k].start }, { icon: st.stop ? "stop" : "play", height: 36, maxWidth: "infinity", padding: { horizontal: 8 } }))); }
    if (f === "medium") return VStack({ ...root, spacing: 8 }, ["wash", "dry"].map(k => HStack({ spacing: 8, maxWidth: "infinity", maxHeight: "infinity" },
      door(ctx, k, 52, false), VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, t(KINDS[k].name, 15, "semibold", { color: "#FFFFFFC7" }), hero(ctx, k, 28)),
      controls(ctx, k, 120))));
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 12, ...FULL }, HStack({ spacing: 20, align: "top" }, column(ctx, "wash", 157, 120), column(ctx, "dry", 157, 120)), Spacer({ minLength: 0 }), today(ctx)),
      VStack({ align: "leading", spacing: 0, ...FULL }, history(ctx, 7), Spacer({ minLength: 0 })));
    const big = f === "extraLarge";
    return VStack(col, HStack({ spacing: 20, align: "top" }, column(ctx, "wash", 141, 100), column(ctx, "dry", 141, 100)), Spacer({ minLength: 12, maxHeight: 16 }),
      today(ctx), big ? [Spacer({ minLength: 12, maxHeight: 16 }), history(ctx, 3), Spacer({ minLength: 12, maxHeight: 16 }), presets()] : [Spacer({ minLength: 6, maxHeight: 6 }), lastLoad(ctx)], Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  leftOut: { small: ["step"], medium: ["step"], large: ["step"], extraLarge: ["step"] },
  lockScreen: {
    circular: ctx => { const s = nextStep(ctx), r = run(ctx, s.kind);
      return s.stop ? Progress({ timerInterval: [r.start, r.end], countsDown: true, style: "circular" }) : VStack({ spacing: 0 }, Icon(KINDS[s.kind].icon, { font: 17 }), Text(phase(ctx, "wash") === "done" && s.kind === "dry" ? "Dry" : "Ready", { font: 13, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Laundry", { font: 15, weight: "semibold" }),
      ["wash", "dry"].map(k => phase(ctx, k) === "running" ? HStack({ spacing: 4 }, Text(KINDS[k].name, { font: 15 }), Text({ timerInterval: [run(ctx, k).start, run(ctx, k).end], countsDown: true }, { font: 15, monospacedDigit: true, lineLimit: 1 }))
        : Text(KINDS[k].name + ": " + status(ctx, k), { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" }))),
    inline: ctx => { const s = nextStep(ctx), r = run(ctx, s.kind); return s.stop ? HStack(Text(KINDS[s.kind].name), Text({ timerInterval: [r.start, r.end], countsDown: true })) : Text("Laundry: " + status(ctx, s.kind)); },
  },
  control: ctx => ({ title: "Wash or dry", value: nextStep(ctx).stop ? KINDS[nextStep(ctx).kind].name + " on" : "Ready", icon: "timer", action: "step" }),
};
