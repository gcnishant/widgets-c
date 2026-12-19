// Focus Sessions: start a 25-minute block with one tap, watch the ring close, and count today's finished sessions.
// A block stopped early does not count. This widget can't ring or notify you when a block ends.
const MINUTES = 25;
const SLOTS = 8;   // dots drawn for today: more sessions still count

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

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// Closing ring on light blue: a deep blue ring that closes as the block runs, today's sessions as dots.
const GROUND = P("#C0D4FE", "#152448"), WELL = P("#A8C4FE", "#21335E"), INK = P("#111E3B", "#ECF2FE"), GRAY = P("#111E3BBF", "#ECF2FEB8"), MUTED = P("#111E3BB8", "#ECF2FE9E"), BLUE = P("#1B3D9C", "#ADC7FF"), TRACK = { color: INK, opacity: 0.15 };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, tint: BLUE, color: INK, lineGap: 3, padding: 4, design: "rounded", ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const running = ctx => !!ctx.state.run && ctx.state.run.end > ctx.now;
const finishedRun = ctx => (ctx.state.run && ctx.state.run.end <= ctx.now ? ctx.state.run : null);
// Sessions finished on a day: the log, plus a block that ended since the last tap.
const doneOn = (ctx, d) => (ctx.state.log[d] ?? 0) + (finishedRun(ctx) && dayOf(finishedRun(ctx).end, ctx.timeZone) === d ? 1 : 0);
const today = ctx => doneOn(ctx, todayOf(ctx));
const justDone = ctx => !!finishedRun(ctx) && ctx.now - finishedRun(ctx).end < 3600000;   // "Done" shows for an hour after a block ends
const fold = ctx => { const r = finishedRun(ctx); if (r) { const d = dayOf(r.end, ctx.timeZone), log = Object.fromEntries(Object.entries(ctx.state.log).filter(([k]) => +k > todayOf(ctx) - 60)); log[d] = (log[d] ?? 0) + 1; ctx.state.log = log; ctx.state.run = null; } };
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
const hm = min => (min >= 60 ? Math.floor(min / 60) + " h " + (min % 60 ? (min % 60) + " min" : "") : min + " min").trim();

const time = (ctx, font) => running(ctx)
  ? Text({ timerInterval: [ctx.state.run.start, ctx.state.run.end], countsDown: true, font, weight: "bold", monospacedDigit: true, lineLimit: 1, height: font * 1.2, maxWidth: "infinity", frameAlign: "leading", accentable: true })
  : t(justDone(ctx) ? "Done" : MINUTES + ":00", font, "bold", { height: font * 1.2, accentable: true, ...LEFT });
const label = (ctx, short) => (running(ctx) ? (short ? "Until " : "Focusing until ") + clock(ctx, ctx.state.run.end) : justDone(ctx) ? "Block finished" : "Focus block");
const hero = (ctx, font, short) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(label(ctx, short), 15, { minScale: 0.8, ...LEFT }), time(ctx, font));
// The ring: a track, and a live arc that closes over the 25 minutes. Full once the block is done.
const ring = (ctx, d, inner) => ZStack({ width: d, height: d, label: running(ctx) ? "Block running" : justDone(ctx) ? "Block done" : "Block not started" },
  Circle({ stroke: TRACK, lineWidth: Math.round(d / 10), width: d, height: d }),
  running(ctx) ? Progress({ timerInterval: [ctx.state.run.start, ctx.state.run.end], style: "circular", tint: BLUE, width: d, height: d })
    : justDone(ctx) ? Circle({ stroke: BLUE, lineWidth: Math.round(d / 10), width: d, height: d, accentable: true }) : null,
  inner);
const dots = (ctx, w) => { const n = today(ctx);
  return HStack({ spacing: 6, width: w, frameAlign: "leading", label: count(n, "session") + " today" }, Array.from({ length: SLOTS }, (_, i) => Circle({ fill: i < n ? BLUE : TRACK, width: 12, height: 12, accentable: i < n }))); };
const todayLine = ctx => count(today(ctx), "session") + " today · " + hm(today(ctx) * MINUTES);
const go = (ctx, o = {}, small) => { const on = running(ctx);
  return Button({ action: "toggle", label: on ? "Stop block" : "Start a 25 minute block" }, HStack({ spacing: 6, height: small ? 36 : 40, maxWidth: "infinity", clip: "capsule", background: on ? undefined : INK, border: on ? { color: { color: INK, opacity: 0.3 }, width: 1 } : undefined, ...o },
    Icon(on ? "stop" : "play", { font: 17, weight: "semibold", color: on ? INK : GROUND, style: "fill" }), t(on ? "Stop" : justDone(ctx) ? "Again" : "Start", 15, "semibold", { color: on ? INK : GROUND, padding: { trailing: 4 } }))); };
// The last 7 days: a bar for each day's sessions; a day with none is a dot.
const week = (ctx, w, h) => { const d0 = todayOf(ctx), vals = Array.from({ length: 7 }, (_, i) => doneOn(ctx, d0 - 6 + i)), most = Math.max(SLOTS / 2, ...vals), bw = 14;
  return HStack({ spacing: 0, width: w }, vals.map((v, i) => { const d = d0 - 6 + i;
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: 28 },
      ZStack({ align: "bottom", width: bw, height: h }, Capsule({ fill: v ? BLUE : d === d0 ? INK : TRACK, width: bw, height: Math.max(bw, h * Math.min(v, most) / most) })),
      t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === d0 ? "bold" : "regular", { color: d === d0 ? INK : MUTED, label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + count(v, "session") }))]; })); };
const weekTotal = ctx => { const d0 = todayOf(ctx), n = Array.from({ length: 7 }, (_, i) => doneOn(ctx, d0 - i)).reduce((a, b) => a + b, 0); return count(n, "session") + ", " + hm(n * MINUTES); };

widget = {
  layout: 2,
  initialState: { run: null, log: {} },
  refreshMinutes: 60,
  timeline(ctx) { const r = ctx.state.run; return [...(r ? [r.end + 1000, r.end + 3600000 + 1000].filter(at => at > ctx.now).map(at => ({ at, state: {} })) : []), ...midnights(ctx.now)].sort((a, b) => a.at - b.at); },
  relevantNow(ctx) { return running(ctx); },
  actions: {
    toggle(ctx) { fold(ctx); if (running(ctx)) ctx.state.run = null; else ctx.state.run = { start: ctx.now, end: ctx.now + MINUTES * 60000 }; },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height;
    const BASE = { ...ROOT, align: "leading", spacing: 0 };
    if (f === "small") return VStack(BASE, hero(ctx, 34, true), Spacer({ minLength: 4 }), second(count(today(ctx), "session") + " today", 15, LEFT), Spacer({ minLength: 8 }), go(ctx, { margin: { horizontal: -4, bottom: -4 } }, true));
    if (f === "medium") return HStack({ ...ROOT, spacing: 16, align: "center" },
      VStack({ align: "leading", spacing: 0, ...FULL }, hero(ctx, 34), Spacer({ minLength: 6 }), dots(ctx, 150), Spacer({ minLength: 8 }), go(ctx, { margin: { leading: -4, bottom: -4 } })),
      ring(ctx, 112, VStack({ spacing: 0 }, t(today(ctx), 28, "bold", { contentTransition: "numericText" }), second("today", 15))));
    const inner = d => VStack({ spacing: 0 }, t(today(ctx), 34, "bold", { contentTransition: "numericText" }), second(today(ctx) === 1 ? "session" : "sessions", 15));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...ROOT, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, HStack({ spacing: 16 }, hero(ctx, 34), ring(ctx, 120, inner())), Spacer({ minLength: 16 }), second(todayLine(ctx), 15, LEFT), Spacer({ minLength: 0 }), go(ctx, { margin: { horizontal: -4, bottom: -4 } })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, HStack({ maxWidth: "infinity" }, t("Last 7 days", 15, "semibold"), Spacer(), second(weekTotal(ctx), 15)), Spacer({ minLength: 12 }), week(ctx, col, 150), Spacer({ minLength: 0 }))); }
    const big = f === "extraLarge";
    return VStack(BASE, HStack({ spacing: 16, align: "center" }, hero(ctx, 34), ring(ctx, big ? 132 : 112, inner())), Spacer({ minLength: 12 }),
      dots(ctx, W - 40), Spacer({ minLength: 8 }), second(todayLine(ctx), 15, LEFT), Spacer({ minLength: 16 }),
      big ? [HStack({ maxWidth: "infinity" }, t("Last 7 days", 15, "semibold"), Spacer(), second(weekTotal(ctx), 15)), Spacer({ minLength: 12 }), week(ctx, W - 40, 120), Spacer({ minLength: 16 })] : null,
      go(ctx, { margin: { horizontal: -4, bottom: -4 } }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => running(ctx) ? Progress({ timerInterval: [ctx.state.run.start, ctx.state.run.end], style: "circular" })
      : VStack({ spacing: 0 }, Icon("timer", { font: 20, label: "Focus" }), Text(String(today(ctx)), { font: 15, weight: "semibold", lineLimit: 1 })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(running(ctx) ? "Focusing" : "Focus", { font: 15, weight: "semibold", lineLimit: 1 }),
      running(ctx) ? Text({ timerInterval: [ctx.state.run.start, ctx.state.run.end], countsDown: true, font: 15, monospacedDigit: true, lineLimit: 1 }) : Text(justDone(ctx) ? "Block done" : MINUTES + " min block", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(count(today(ctx), "session") + " today", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => running(ctx) ? HStack(Text("Focus"), Text({ timerInterval: [ctx.state.run.start, ctx.state.run.end], countsDown: true })) : Text("Focus: " + count(today(ctx), "session") + " today", { lineLimit: 1, minScale: 0.6 }),
  },
  control: ctx => ({ title: "Start or stop", value: running(ctx) ? "Until " + clock(ctx, ctx.state.run.end) : count(today(ctx), "session"), icon: "timer", action: "toggle" }),
};
