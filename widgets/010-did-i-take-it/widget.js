// Did I Take It: one tap logs today's pill, the widget says when, and it starts fresh at midnight.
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
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

// Sea-glass organizer: a pale green-gray ground, white lids, deep teal for a taken day.
const ACCENT = { light: "#1F7368", dark: "#5FD0C0" };
const { t, second, main, quiet, well, ground, ink, muted, root } = system({ ground: { light: "#EEF5F3", dark: "#0E1817" }, well: { light: "#FFFFFF", dark: "#1C2E2B" }, ink: { light: "#1D3A36", dark: "#E4F2EF" }, gray: { light: "#1D3A36B3", dark: "#E4F2EFB3" }, muted: { light: "#1D3A369E", dark: "#E4F2EF8C" }, accent: ACCENT });
const LEFT = { maxWidth: "infinity", frameAlign: "leading", textAlign: "leading" };
const BASE = { ...root, design: "rounded", align: "leading", spacing: 0 };

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const takenAt = ctx => ctx.state.log[todayOf(ctx)] ?? null;
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
const lastDays = (ctx, n) => Array.from({ length: n }, (_, i) => todayOf(ctx) - n + 1 + i);
const daysTaken = (ctx, n) => lastDays(ctx, n).filter(d => ctx.state.log[d]).length;

// One compartment of the organizer: a taken day is a teal lid with a check, an open day a white lid.
const lid = (ctx, day, w, h, letter) => {
  const on = !!ctx.state.log[day], isToday = day === todayOf(ctx);
  return ZStack({ width: w, height: h, privacy: true, label: sayDay(day, ctx.locale, { weekday: "long" }) + (on ? ", taken" : isToday ? ", not yet" : ", not logged") },
    RoundedRectangle({ radius: Math.min(10, w / 3), fill: on ? ACCENT : well }),
    isToday && !on ? RoundedRectangle({ radius: Math.min(10, w / 3), stroke: ACCENT, lineWidth: 2 }) : null,
    on ? Icon("check", { font: w < 30 ? 15 : 20, weight: "bold", color: ground }) : letter ? t(sayDay(day, ctx.locale, { weekday: "narrow" }), 13, "semibold", { color: muted }) : null);
};
const lids = (ctx, w, h, gap, letters) => HStack({ spacing: gap }, lastDays(ctx, 7).map(d => lid(ctx, d, w, h, letters)));
// Large sizes: each day a column, its letter over its lid.
const organizer = (ctx, width, h) => { const gap = 8, w = Math.floor((width - 6 * gap) / 7);
  return HStack({ spacing: gap, width, frameAlign: "leading" }, lastDays(ctx, 7).map(d => VStack({ spacing: 4 }, t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, "semibold", { color: muted }), lid(ctx, d, w, h, false)))); };

const verdict = ctx => (takenAt(ctx) ? "Taken" : "Not yet");
const when = ctx => (takenAt(ctx) ? "at " + clock(ctx, takenAt(ctx)) : "today");
const heroText = (ctx, s, font) => t(s, font, "bold", { color: takenAt(ctx) ? ACCENT : ink, privacy: true, accentable: true, contentTransition: "numericText", minScale: 0.7, ...LEFT });
const act = (ctx, o = {}) => (takenAt(ctx) ? quiet("Undo", "undo", {}, { icon: "arrow-bend-up-left", height: 40, ...o }) : main("Took it", "take", {}, { icon: "check", ...o }));
const weekLine = ctx => second(daysTaken(ctx, 7) + " of the last 7 days", 15, { privacy: true, ...LEFT });

widget = {
  layout: 2,
  initialState: { log: {} },
  refreshMinutes: 720,
  actions: {
    take(ctx) {
      const s = ctx.state, d = todayOf(ctx);
      if (s.log[d]) return;   // already logged today: a tap on an old picture
      s.log = Object.fromEntries([...Object.entries(s.log).filter(([k]) => +k > d - 60), [String(d), ctx.now]]);
    },
    undo(ctx) { const d = todayOf(ctx); if (ctx.state.log[d]) delete ctx.state.log[d]; },
  },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, on = !!takenAt(ctx);
    if (f === "small") return VStack(BASE,
      HStack({ align: "top", spacing: 8 }, VStack({ align: "leading", spacing: 4, ...LEFT }, second("Daily pill"), heroText(ctx, verdict(ctx), 17)), lid(ctx, todayOf(ctx), 36, 36, false)),
      second(when(ctx), 15, { privacy: true, minScale: 0.8, padding: { top: 4 }, ...LEFT }),
      Spacer({ minLength: 0 }),
      act(ctx, { maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }));
    if (f === "medium") return VStack(BASE,
      VStack({ align: "leading", spacing: 2 }, second("Daily pill"), heroText(ctx, on ? "Taken " + clock(ctx, takenAt(ctx)) : "Not yet", 28)),
      Spacer({ minLength: 0 }),
      HStack({ spacing: 0, maxWidth: "infinity" }, lids(ctx, 16, 32, 4, true), Spacer({ minLength: 8 }), act(ctx, { margin: { trailing: -4, bottom: -4 } })));
    const head = VStack({ align: "leading", spacing: 2 }, second("Daily pill"), heroText(ctx, verdict(ctx), 34), second(when(ctx), 15, { privacy: true, ...LEFT }));
    const button = act(ctx, { maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } });
    const month = (width, height) => { const marks = lastDays(ctx, 28).map(d => (ctx.state.log[d] ? 1 : 0)), run = streak(d => (ctx.state.log[d] ? true : undefined), todayOf(ctx));
      return VStack({ align: "leading", spacing: 8 },
        HStack({ maxWidth: "infinity" }, second("Last 4 weeks"), Spacer(), second(run ? "Streak " + count(run, "day") : count(daysTaken(ctx, 28), "day") + " logged", 15, { privacy: true })),
        Dots({ data: marks, columns: 7, gap: 0.3, shape: "rounded", color: ACCENT, empty: { color: ink, opacity: 0.12 }, today: 27, width: Math.min(width, Math.floor(height / 4 * 7)), privacy: true })); };
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, design: "rounded", spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, head, Spacer({ minLength: 16 }), organizer(ctx, col, 72), Spacer({ minLength: 16 }), button),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, weekLine(ctx), Spacer({ minLength: 12 }), month(col, H - 40 - 70), Spacer({ minLength: 0 }))); }
    if (f === "extraLarge") return VStack(BASE, head, Spacer({ minLength: 16 }), organizer(ctx, W - 40, 72), Spacer({ minLength: 12 }), weekLine(ctx), Spacer({ minLength: 16 }), month(W - 40, H - 40 - 340), Spacer({ minLength: 16 }), button);
    return VStack(BASE, head, Spacer({ minLength: 16 }), organizer(ctx, W - 40, Math.max(48, H - 40 - 240)), Spacer({ minLength: 12 }), weekLine(ctx), Spacer({ minLength: 16 }), button);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon(takenAt(ctx) ? "check-circle" : "pill", { font: 20, style: "fill", label: takenAt(ctx) ? "Pill taken" : "Pill not yet" }), Text(takenAt(ctx) ? clock(ctx, takenAt(ctx)).replace(/\s?[AP]M$/i, "") : "Not yet", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6, privacy: true })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Daily pill", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(takenAt(ctx) ? "Taken " + clock(ctx, takenAt(ctx)) : "Not yet today", { font: 15, lineLimit: 1, minScale: 0.6, privacy: true }),
      Text(daysTaken(ctx, 7) + " of the last 7 days", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6, privacy: true })),
    inline: ctx => Text(takenAt(ctx) ? "Pill taken " + clock(ctx, takenAt(ctx)) : "Pill: not yet", { lineLimit: 1, minScale: 0.6, privacy: true }),
  },
  control: ctx => { const last = Object.keys(ctx.state.log).map(Number).sort((a, b) => b - a)[0], ms = last != null ? ctx.state.log[last] : null;
    return { title: "Log daily pill", value: ms ? sayDay(last, ctx.locale, { weekday: "short" }) + " " + clock(ctx, ms) : "Not yet", icon: "pill", action: "take", privacy: true }; },
};
