// Last Time: how many days since a few recurring things, a reset for each, amber when overdue.
const P = (light, dark) => ({ light, dark });
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };

// The things it tracks, and how often each one comes round (in days). Change them here.
const ITEMS = [
  { id: "hair", name: "Haircut", short: "Haircut", icon: "scissors", every: 35, often: "every 5 wk", oftenLong: "every 5 weeks" },
  { id: "filter", name: "Water filter", short: "Filter", icon: "drop", every: 60, often: "every 2 mo", oftenLong: "every 2 months" },
  { id: "sheets", name: "Bedsheets", short: "Sheets", icon: "bed", every: 14, often: "every 2 wk", oftenLong: "every 2 weeks" },
  { id: "oil", name: "Car oil change", short: "Car oil", icon: "car", every: 180, often: "every 6 mo", oftenLong: "every 6 months" },
];

// from start.js, as they are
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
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

const INK = "#FFFFFF", ACCENT = P("#FFC9E1", "#FFC9E1"), AMBER = P("#FFB547", "#FFB547"), ON_AMBER = "#3B2200";
const { t, second, main, tile, box, root, muted } = system({ ground: P("#6B2AA0", "#451B69"), well: P("#571F84", "#331150"), ink: P(INK, INK), gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: ACCENT, muted: P("#FFFFFFBF", "#FFFFFF9E") });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const since = (ctx, it) => { const v = ctx.state.last?.[it.id]; return typeof v === "number" ? Math.max(0, todayOf(ctx) - v) : null; };
const isLate = (it, d) => d !== null && d > it.every;
const ago = d => (d === 0 ? "Today" : d === 1 ? "Yesterday" : d + " days ago");
const canUndo = (ctx, it) => ctx.state.undo?.id === it.id && ctx.state.undo.day === todayOf(ctx);
const chunk = (a, k) => Array.from({ length: Math.ceil(a.length / k) }, (_, i) => a.slice(i * k, i * k + k));
// The plates show 4 things at most: the most urgent first once more than 4 are tracked.
const plateItems = ctx => ITEMS.length <= 4 ? ITEMS : [...ranked(ctx).map(x => x.it), ...ITEMS.filter(it => since(ctx, it) === null)].slice(0, 4);
// Row height for the list: 4 rows a page, with room for the page arrows once there are more than 4 things.
const fitRows = room => (ITEMS.length > 4 ? Math.floor((room - 24) / 4) : Math.floor(room / Math.max(3, ITEMS.length)));
const ranked = ctx => ITEMS.map(it => ({ it, d: since(ctx, it) })).filter(x => x.d !== null).sort((a, b) => b.d / b.it.every - a.d / a.it.every);

// The bar: how much of its cycle each thing has used up. Full and amber once it is overdue.
const bar = (d, it, w) => { const k = d === null ? 0 : Math.min(1, d / it.every), late = isLate(it, d);
  return ZStack({ align: "leading", width: w, height: 6 }, Capsule({ fill: { color: INK, opacity: 0.18 }, width: w, height: 6 }),
    Capsule({ fill: late ? AMBER : ACCENT, width: Math.max(6, Math.round(k * w)), height: 6, hidden: !(k > 0), accentable: true })); };

// Done (sets today) or, right after that, Undo, in the same place.
const act = (ctx, it, o, primary) => { const u = canUndo(ctx, it);
  return Button({ action: u ? "undo" : "done", args: { id: it.id }, label: (u ? "Undo, " : "Did it today, ") + it.name },
    HStack({ spacing: 6, clip: "capsule", background: INK, ...o }, Icon(u ? "arrow-bend-up-left" : "arrow-counter-clockwise", { font: 17, weight: "semibold", color: P("#6B2AA0", "#451B69") }),
      t(u ? "Undo" : "Did it", 15, "semibold", { color: P("#6B2AA0", "#451B69"), padding: { trailing: 4 } }))); };
const roundAct = (ctx, it) => { const u = canUndo(ctx, it);
  return Button({ action: u ? "undo" : "done", args: { id: it.id } }, Icon(u ? "arrow-bend-up-left" : "arrow-counter-clockwise", { label: (u ? "Undo, " : "Did it today, ") + it.name, font: 17, weight: "semibold", color: INK, width: 32, height: 32, border: { color: { color: INK, opacity: 0.3 }, width: 1 }, clip: "circle" })); };

// A ring that fills over the cycle, with the reset inside: tap it when you did the thing.
const ringAct = (ctx, it, d, size) => { const u = canUndo(ctx, it), late = isLate(it, d), k = d === null ? 0 : Math.min(1, d / it.every), r = size - 5;
  return Button({ action: u ? "undo" : "done", args: { id: it.id } }, ZStack({ width: size, height: size },
    Circle({ fill: P("#571F84", "#331150"), width: size, height: size }),
    Circle({ stroke: { color: "#FFC9E1", opacity: 0.3 }, lineWidth: 5, width: r, height: r }),
    Circle({ trim: [0, Math.max(0.001, k)], stroke: late ? AMBER : ACCENT, lineWidth: 5, lineCap: "round", rotation: -90, width: r, height: r, hidden: !(k > 0), accentable: true }),
    Icon(u ? "arrow-bend-up-left" : "arrow-counter-clockwise", { font: 17, weight: "semibold", color: INK, label: (u ? "Undo, " : "Did it today, ") + it.name }))); };

widget = {
  layout: 2,
  initialState: { last: {}, undo: null, log: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    done(ctx, a) { const s = ctx.state, day = todayOf(ctx), id = a?.id; if (!ITEMS.some(it => it.id === id)) return;
      s.undo = { id, before: typeof s.last[id] === "number" ? s.last[id] : null, day };
      s.last = { ...s.last, [id]: day };
      const log = Object.fromEntries(Object.entries(s.log || {}).filter(([k]) => +k > day - 200));
      log[day] = [...(log[day] || []).filter(x => x !== id), id]; s.log = log; },
    undo(ctx, a) { const s = ctx.state, day = todayOf(ctx), id = a?.id; if (!(s.undo && s.undo.id === id && s.undo.day === day)) return;
      const last = { ...s.last }; if (s.undo.before === null) delete last[id]; else last[id] = s.undo.before; s.last = last;
      if (s.log?.[day]) s.log = { ...s.log, [day]: s.log[day].filter(x => x !== id) }; s.undo = null; },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family;
    const card = { ...root, spacing: 0, align: "leading" };

    if (f === "small") {
      const rowH = H - 40 - 28;
      const row = it => { const d = since(ctx, it), late = isLate(it, d);
        return VStack({ spacing: 0, align: "leading", height: rowH, maxWidth: "infinity" },
          HStack({ spacing: 6, height: 20 }, Icon(it.icon, { font: 17, color: ACCENT }), second(it.short, 15, { maxWidth: "infinity", frameAlign: "leading" }),
            Icon("warning-circle", { font: 17, color: AMBER, style: "fill", label: "Overdue", hidden: !late })),
          t(d === null ? "–" : d === 0 ? "Today" : count(d, "day"), 28, "bold", { color: late ? AMBER : INK, contentTransition: "numericText" }),
          Spacer({ minLength: 8 }),
          HStack({ margin: { horizontal: -4, bottom: -4 } }, act(ctx, it, { height: 36, padding: 0, maxWidth: "infinity" }, true))); };
      return VStack(card, List({ id: "items", spacing: 0 },
        Header({ height: 28 }, t("Last time", 15, "semibold", { maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 })),
        ITEMS.map(row)));
    }

    if (f === "medium") {
      const cw = Math.floor((W - 40 - 16) / 2), ch = Math.floor((H - 40 - 12) / 2);
      const cell = (it, h) => { const d = since(ctx, it), late = isLate(it, d);
        return HStack({ spacing: 10, align: "center", width: cw, height: h },
          ringAct(ctx, it, d, Math.min(52, h)),
          VStack({ spacing: 6, align: "leading", maxWidth: "infinity", frameAlign: "leading" },
            HStack({ spacing: 4 }, t(it.short, 15, "semibold"), Icon("warning-circle", { font: 17, color: AMBER, style: "fill", label: "Overdue", hidden: !late })),
            second(d === null ? "No date yet" : ago(d), 15, late ? { color: AMBER, minScale: 0.75 } : { minScale: 0.75 }))); };
      const pairs = h => chunk(ITEMS, 2).map(r => HStack({ spacing: 16, align: "center", height: h, maxWidth: "infinity", frameAlign: "leading" }, r.map(it => cell(it, h))));
      // Up to 4 things fit as a 2 by 2 grid; more go on pages of 2 rows under a title line that holds the page arrows.
      return ITEMS.length <= 4 ? VStack({ ...card, spacing: 12 }, pairs(ch))
        : VStack(card, List({ id: "cells", spacing: 0 }, Header({ height: 28 }, t("Last time", 15, "semibold", { maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 })), pairs(Math.floor((H - 40 - 28) / 2))));
    }

    // Large, extra large, iPad: a verdict on top, then a row for each thing.
    const list = ranked(ctx), late = list.filter(x => isLate(x.it, x.d));
    const verdict = !list.length ? "Nothing logged" : late.length ? late.length + " overdue" : "All on time";
    const soon = list.filter(x => !isLate(x.it, x.d)).map(x => ({ it: x.it, n: x.it.every - x.d })).sort((a, b) => a.n - b.n)[0];
    const next = !list.length ? count(ITEMS.length, "thing") + " to keep track of" : late.length ? late[0].it.name + " is " + count(late[0].d - late[0].it.every, "day") + " late"
      : soon.it.name + " due " + (soon.n === 0 ? "today" : soon.n === 1 ? "tomorrow" : "in " + soon.n + " days");
    const top = HStack({ spacing: 12, align: "top", maxWidth: "infinity", height: 76 },
      VStack({ spacing: 2, align: "leading", maxWidth: "infinity", frameAlign: "leading" },
        second("Last time", 15, { height: 18 }),
        t(verdict, 28, "bold", { height: 34, color: late.length ? AMBER : INK, contentTransition: "numericText", accentable: true, minScale: 0.7 }),
        second(next, 15, { height: 20, minScale: 0.8 })),
      Icon("clock-counter-clockwise", { font: 40, style: "duotone", color: INK, fill: ACCENT, margin: { top: -2 } }));
    const row = (it, h, rw) => { const d = since(ctx, it), lt = isLate(it, d);
      const line = d === null ? "No date yet · " + it.often : lt ? ago(d) + " · " + count(d - it.every, "day") + " late" : ago(d) + " · " + it.often;
      return HStack({ spacing: 12, height: h, maxWidth: "infinity" },
        tile(it.icon, lt ? { background: AMBER, color: ON_AMBER } : {}),
        VStack({ spacing: 4, align: "leading", maxWidth: "infinity" },
          t(it.name, 13, "semibold", { maxWidth: "infinity", frameAlign: "leading" }),
          second(line, 13, lt ? { color: AMBER } : {}),
          bar(d, it, rw - 36 - 12 - 12 - 32)),
        HStack({ margin: { trailing: -4 } }, roundAct(ctx, it))); };
    const rows = (h, rw) => List({ id: "items", spacing: 0 }, ITEMS.map(it => row(it, h, rw)));
    // Next due dates, as plates: a block that large does not have.
    const plate = (it, w) => { const d = since(ctx, it), lt = isLate(it, d), last = ctx.state.last[it.id];
      return box({ width: w, spacing: 4 },
        HStack({ spacing: 6 }, Icon(it.icon, { font: 17, color: lt ? AMBER : ACCENT }), second(it.short, 15)),
        t(d === null ? "Not logged" : "Due " + sayDay(last + it.every, ctx.locale, { month: "short", day: "numeric" }), 17, "semibold", { color: lt ? AMBER : INK })); };
    const plates = w => { const pw = Math.floor((w - 8) / 2);
      return VStack({ spacing: 8, align: "leading" }, second("Next due", 15),
        VStack({ spacing: 8 }, chunk(plateItems(ctx), 2).map(r => HStack({ spacing: 8 }, r.map(it => plate(it, pw)))))); };

    if (f === "extraWide") {
      const colW = Math.floor((W - 40 - 32) / 2);
      return HStack({ ...card, spacing: 32, align: "top" },
        VStack({ spacing: 16, align: "leading", width: colW, maxHeight: "infinity" }, top, plates(colW)),
        VStack({ width: colW, maxHeight: "infinity" }, rows(fitRows(H - 40), colW)));
    }
    if (f === "extraLarge") {
      const rowH = fitRows(H - 40 - 76 - 16 - 178 - 16);
      return VStack({ ...card, spacing: 16 }, top, plates(W - 40), rows(rowH, W - 40));
    }
    return VStack({ ...card, spacing: 16 }, top, rows(fitRows(H - 40 - 76 - 16), W - 40));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const w = ranked(ctx)[0];
      return w ? Gauge({ value: Math.min(w.d, w.it.every), max: w.it.every, valueLabel: String(w.d), label: w.it.short, style: "circularCapacity" })
        : VStack({ spacing: 0 }, Icon("clock-counter-clockwise", { font: 17 }), Text("–", { font: 15, weight: "semibold" })); },
    rectangular: ctx => { const r = ranked(ctx), line = x => Text(x.it.short + " · " + (isLate(x.it, x.d) ? count(x.d - x.it.every, "day") + " late" : x.d === 0 ? "today" : count(x.d, "day")), { font: 15, lineLimit: 1, minScale: 0.6 });
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Last time", { font: 15, weight: "semibold", lineLimit: 1 }),
        r[0] ? line(r[0]) : Text("Nothing logged yet", { font: 15, lineLimit: 1, color: "secondary" }),
        r[1] ? line(r[1]) : null); },
    inline: ctx => { const w = ranked(ctx)[0]; return Text(w ? w.it.short + " " + ago(w.d).toLowerCase() : "Last time: none yet"); },
  },
};
