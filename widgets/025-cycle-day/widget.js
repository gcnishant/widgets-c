// Cycle Day. A discreet count: today's day of the cycle and about how many days until the next one starts.
// Start dates come from data.json (the person tells Claude) and from the "Log day 1" button (kept in state.log), merged with no duplicates.
// The length is the average of recent gaps once 3 or more starts exist, else the feed's length, else 28. The next date is only an estimate: "about".
// Neutral words only. Every day number, count of days, date and the drawing of them has privacy: true.
const LENGTH = 28, MIN_GAP = 10, MAX_GAP = 90, KEEP = 40;
// from start.js, as they are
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

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, UNDO = "arrow-bend-up-left";
const { t, second, main, quiet, round, ink, gray, accent, root: base } = system({ ground: P("#EAF2F1", "#102022"), well: P("#D6E6E4", "#1A3033"),
  ink: P("#0F2A2C", "#E4F2F1"), gray: P("#0F2A2CB3", "#E4F2F1B3"), accent: P("#23676C", "#7FCACC"), muted: P("#0F2A2C9E", "#E4F2F19E") });
const iso = day => new Date(day * DAY).toISOString().slice(0, 10);   // a day as "YYYY-MM-DD"

// All that the widget shows, worked out from the merged start dates.
function cycle(ctx) {
  const today = dayOf(ctx.now, ctx.timeZone), feed = ctx.state.feed || {}, log = ctx.state.log || [];
  const all = [...(Array.isArray(feed.starts) ? feed.starts : []), ...log].map(s => dayOf(s, ctx.timeZone)).filter(d => Number.isFinite(d) && d <= today);
  const starts = [...new Set(all)].sort((a, b) => a - b).slice(-KEEP);
  const gaps = starts.slice(1).map((d, i) => d - starts[i]).filter(g => g >= MIN_GAP && g <= MAX_GAP).slice(-6);
  const own = feed.length >= MIN_GAP && feed.length <= MAX_GAP ? Math.round(feed.length) : null;
  const length = starts.length >= 3 && gaps.length >= 2 ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : own ?? LENGTH;
  const last = starts.at(-1), day = last === undefined ? null : today - last + 1, toNext = day === null ? null : last + length - today;
  return { today, starts, length, last, day, toNext, logged: log.includes(iso(today)), startedToday: last === today };
}
const words = (c, locale) => {
  const none = c.day === null, ahead = c.toNext > 0;
  return {
    day: none ? "Day –" : "Day " + c.day,
    next: none ? "Waits for a start date" : c.startedToday ? "Started today" : ahead ? "Next in about " + count(c.toNext, "day") : c.toNext === 0 ? "Next about today" : "Next any day now",
    label: ahead || none ? "Next in" : "Next",
    value: none ? "–" : ahead ? "About " + count(c.toNext, "day") : c.toNext === 0 ? "About today" : "Any day now",
    date: none ? "Waits for day 1" : c.startedToday ? "Started today" : c.toNext >= 0 ? "Around " + sayDay(c.last + c.length, locale) : "Estimated " + sayDay(c.last + c.length, locale, { month: "short", day: "numeric" }),
    inline: none ? "No start date yet" : "Day " + c.day + (ahead ? " · about " + c.toNext + " to go" : " · next any day"),
  };
};

// The ring of days: the arc is the share of the estimated cycle that has passed, its end is today.
const ring = (c, d, font) => { const lw = Math.round(d / 11), share = c.day === null ? 0 : Math.min(1, c.day / c.length);
  return ZStack({ width: d, height: d },
    Circle({ stroke: { color: ink, opacity: 0.15 }, lineWidth: lw }),
    Circle({ trim: [0, Math.max(share, 0.001)], stroke: accent, lineWidth: lw, lineCap: "round", rotation: -90, hidden: !share, privacy: true }),
    VStack({ spacing: 0 }, second("Day", 15), t(c.day ?? "–", c.day >= 100 ? Math.min(font, 34) : font, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.8, privacy: true }))); };
// Log day 1 (dim once today is a start) and Undo of today's tap, side by side.
const controls = c => HStack({ spacing: 8, maxWidth: "infinity" },
  main(c.logged ? "Logged" : "Log day 1", "logStart", {}, { maxWidth: "infinity", hidden: c.startedToday, margin: { leading: -4 } }),
  round(UNDO, "Undo", "undo", {}, { hidden: !c.logged }));
const facts = (c, w, dateFont) => VStack({ align: "leading", spacing: 0, ...FULL, frameAlign: "topLeading" },
  second(w.label, 15), t(w.value, 20, "bold", { privacy: true, minScale: 0.85, padding: { top: 2 } }),
  second(w.date, dateFont, { privacy: true, minScale: 0.85, padding: { top: 6 } }), Spacer({ minLength: 8 }), controls(c));
const top = (c, w, d, hero) => HStack({ align: "center", spacing: 16, maxWidth: "infinity", height: d }, ring(c, d, hero), facts(c, w, 15));
// The starts: the next estimates first (only "about"), then the logged starts, newest first, each with the days until the start after it.
const starts = (c, ctx, room, perPage) => {
  // No start yet: the days of a cycle as an empty sheet of weeks, which fills from day 1.
  if (!c.starts.length) return sheet(c, room + 32 - 27);
  const past = c.starts.slice().reverse(), ahead = c.toNext >= 0 ? Math.min(3, Math.max(1, perPage - past.length)) : 0;
  const rows = [...Array.from({ length: ahead }, (_, i) => [c.last + (ahead - i) * c.length, "Estimate"]), ...past.map((d, i) => [d, i === 0 ? "Current" : count(past[i - 1] - d, "day")])];
  const h = Math.min(56, Math.max(32, Math.floor(room / Math.min(rows.length, perPage))));
  return List({ id: "starts", spacing: 0 }, Header({ height: 32 }, t("Starts", 17, "semibold", { maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 })),
    rows.map(([d, say], i) => HStack({ height: h, maxWidth: "infinity", spacing: 8 },
      t((i < ahead ? "About " : "") + sayDay(d, ctx.locale, { month: "short", day: "numeric", year: "numeric" }), 15, i < ahead ? "regular" : "semibold", { privacy: true, color: i < ahead ? gray : ink }), Spacer({ minLength: 0 }),
      second(say, 15, { privacy: i > ahead, monospacedDigit: true }))));
};
const sheet = (c, h) => VStack({ align: "leading", spacing: 6, ...LEFT }, second("A cycle of about " + count(c.length, "day"), 15),
  Dots({ data: Array(c.length).fill(0), columns: 7, gap: 0.3, color: accent, height: h, maxWidth: "infinity", frameAlign: "leading", label: "Days of a cycle, none logged" }));
// How the count works, for the extra large size before the first start.
const rules = c => VStack({ align: "leading", spacing: 6, ...LEFT }, t("How it counts", 15, "semibold"),
  ["Day 1 is the day a cycle starts", "Next: about " + count(c.length, "day") + " after day 1", "From 3 starts on, the average gap"].map(s => second(s, 15, { lineLimit: 2, ...LEFT })));
// The strip of days of this cycle, today ringed: a block of its own in the extra large sizes.
const stripCols = c => Math.ceil(Math.min(Math.max(c.length, c.day ?? 0), 56) / 2), stripH = (c, w) => 21 + Math.round(2 * w / stripCols(c));
const strip = (c, w) => { const n = Math.min(Math.max(c.length, c.day ?? 0), 56), cols = stripCols(c);
  return VStack({ align: "leading", spacing: 6, ...LEFT },
    second("This cycle, about " + count(c.length, "day"), 15, { privacy: true }),
    Dots({ data: Array.from({ length: n }, (_, i) => c.day === null ? 0 : i < c.day - 1 ? 0.45 : i === c.day - 1 ? 1 : 0), columns: cols, gap: 0.3, color: accent,
      today: c.day && c.day <= n ? c.day - 1 : undefined, width: w, height: Math.round(2 * w / cols), privacy: true, label: "Days of this cycle" })); };

widget = {
  layout: 2,
  initialState: { log: [], feed: null },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null);
    if (d === null || d === undefined) return;
    if (typeof d !== "object" || (d.starts != null && !Array.isArray(d.starts))) throw new Error("data.json has a bad shape");
    ctx.state.feed = { starts: (d.starts || []).filter(s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s)).sort().slice(-KEEP), length: typeof d.length === "number" ? d.length : null };
  },
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    // Logs only today, and does nothing if today is already a start.
    logStart(ctx) { const c = cycle(ctx), key = iso(c.today); if (c.startedToday) return; ctx.state.log = [...(ctx.state.log || []).filter(s => s !== key), key].slice(-KEEP); },
    undo(ctx) { const key = iso(dayOf(ctx.now, ctx.timeZone)); ctx.state.log = (ctx.state.log || []).filter(s => s !== key); },
  },
  render(ctx) {
    const f = ctx.family, c = cycle(ctx), w = words(c, ctx.locale), root = { ...base, design: "rounded", align: "leading", spacing: 0 };
    if (f === "small") {
      const slot = { height: 36, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } };
      return VStack(root, t(w.day, 28, "bold", { privacy: true, minScale: 0.8, accentable: true, contentTransition: "numericText" }),
        second(w.next, 13, { privacy: true, lineLimit: 2, padding: { top: 4 }, ...LEFT }), Spacer({ minLength: 8 }),
        c.logged ? quiet("Undo", "undo", {}, { icon: UNDO, ...slot }) : main("Log day 1", "logStart", {}, { ...slot, hidden: c.startedToday }));
    }
    if (f === "medium") return VStack(root, top(c, w, 114, 48));
    const gap = Spacer({ minLength: 16, maxHeight: 16 }), inner = ctx.height - 40;
    if (f === "large") return VStack(root, top(c, w, 132, 48), gap, starts(c, ctx, inner - 132 - 16 - 32, 4));
    if (f === "extraLarge") return c.starts.length ? VStack(root, top(c, w, 132, 48), gap, strip(c, ctx.width - 40), gap, starts(c, ctx, inner - 132 - 32 - stripH(c, ctx.width - 40) - 32, 7))
      : VStack(root, top(c, w, 132, 48), gap, sheet(c, Math.ceil(c.length / 7) * (ctx.width - 40) / 7), Spacer({ minLength: 16 }), rules(c));
    const col = (ctx.width - 40 - 32) / 2;   // extraWide: the ring, the facts and the strip at the left, the starts at the right
    return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(c, w, 150, 48), Spacer({ minLength: 16 }), c.starts.length ? strip(c, col) : rules(c)),
      VStack({ spacing: 0, width: col, maxHeight: "infinity" }, starts(c, ctx, inner - 32, 7)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const c = cycle(ctx); return Gauge({ value: c.day === null ? 0 : Math.min(c.day, c.length), min: 0, max: c.length, valueLabel: c.day === null ? "–" : String(c.day), label: "Day", style: "circularCapacity", privacy: true }); },
    rectangular: ctx => { const w = words(cycle(ctx), ctx.locale);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(w.day, { font: 15, weight: "semibold", lineLimit: 1, privacy: true }), Text(w.next, { font: 15, lineLimit: 2, privacy: true })); },
    inline: ctx => Text(words(cycle(ctx), ctx.locale).inline, { lineLimit: 1, minScale: 0.6, privacy: true }),
  },
  control: ctx => { const c = cycle(ctx); return { title: "Log day 1", value: c.day === null ? "Not set" : "Day " + c.day, icon: "flag", action: "logStart", privacy: true }; },
};
