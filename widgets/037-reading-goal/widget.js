// Reading Goal: pages read toward this month's book. The person tells Claude the real title and page count.
const BOOK = "This month's book", PAGES = 300, RATES = [10, 20, 30];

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
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// from parts.js, as it is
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

const P = (light, dark) => ({ light, dark });
const INK = "#FFFFFF", ACCENT = "#EFDD71", TRACK = { color: "#FFFFFF", opacity: 0.18 }, LATER = { color: "#FFFFFF", opacity: 0.1 };
const { t, second, main, quiet, pair, root, muted } = system({ ground: P("#03642B", "#01421A"), well: P("#015122", "#003011"), ink: P(INK, INK), gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: P(ACCENT, ACCENT), muted: P("#FFFFFFBF", "#FFFFFF9E") });
const pad = n => String(n).padStart(2, "0");
const dkey = day => { const q = partsOf(day); return q.year + "-" + pad(q.month) + "-" + pad(q.n); };
const trim = log => Object.fromEntries(Object.entries(log).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-62));

const info = ctx => {
  const s = ctx.state, log = s.log || {}, pages = Math.min(PAGES, Math.max(0, s.pages || 0)), left = PAGES - pages, done = left <= 0;
  const today = dayOf(ctx.now, ctx.timeZone), p = partsOf(today), dim = daysInMonth(p.year, p.month), first = today - p.n + 1, last = first + dim - 1;
  const days = daysFrom(first, dim).map(day => ({ v: log[dkey(day)] || 0, future: day > today }));
  const pace = done ? 0 : Math.ceil(left / (last - today + 1)), short = day => sayDay(day, ctx.locale, { month: "short", day: "numeric" });
  const marks = done ? [] : [1, 2, 3].map(i => Math.round(PAGES * i / 3)).filter(m => m > pages).map(m => ({ page: m, day: today + Math.ceil((m - pages) / pace) - 1 }));
  return { pages, left, done, today, first, last, days, marks, has: days.some(x => x.v > 0), canUndo: (s.undo || []).length > 0, short,
    month: sayDay(today, ctx.locale, { month: "long" }),
    line: done ? "No pages left" : count(left, "page") + " left",
    paceTitle: done ? "Book finished" : "About " + count(pace, "page") + " a day",
    paceLine: done ? (s.doneOn ? "on " + sayDay(s.doneOn, ctx.locale) : "All " + PAGES + " pages read") : "to finish by " + short(last) };
};

widget = {
  layout: 2,
  initialState: { pages: 0, log: {}, undo: [], doneOn: null },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    add(ctx, a) {
      const s = ctx.state, have = Math.min(PAGES, s.pages || 0), by = Math.min(a?.by ?? 1, PAGES - have);
      if (by <= 0) return;
      const today = dayOf(ctx.now, ctx.timeZone), k = dkey(today);
      s.pages = have + by;
      s.log = trim({ ...(s.log || {}), [k]: ((s.log || {})[k] || 0) + by });
      s.undo = [...(s.undo || []), { k, by }].slice(-20);
      if (s.pages >= PAGES) s.doneOn = today;
    },
    undo(ctx) {
      const s = ctx.state, list = [...(s.undo || [])], u = list.pop();
      if (!u) return;
      s.undo = list;
      if (u.reset != null) { s.pages = u.reset; s.doneOn = u.doneOn ?? null; return; }
      s.pages = Math.max(0, (s.pages || 0) - u.by);
      const log = { ...(s.log || {}) }, v = (log[u.k] || 0) - u.by;
      if (v > 0) log[u.k] = v; else delete log[u.k];
      s.log = log;
      if (s.pages < PAGES) s.doneOn = null;
    },
    newBook(ctx) { const s = ctx.state; s.undo = [...(s.undo || []), { reset: s.pages || 0, doneOn: s.doneOn ?? null }].slice(-20); s.pages = 0; s.doneOn = null; },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, d = info(ctx), inner = W - 40, gap = Spacer({ minLength: 8 }), gap16 = Spacer({ minLength: 16 });
    const card = { ...root, spacing: 0, align: "leading" };
    // The motif: the page edges of a book, filling from the bottom as pages are read.
    const stack = (w, h) => ZStack({ align: "bottom", width: w, height: h, cornerRadius: Math.min(10, w / 3), label: d.pages + " of " + PAGES + " pages read" },
      Rectangle({ fill: TRACK }), Rectangle({ fill: ACCENT, height: Math.round(d.pages / PAGES * h), accentable: true, hidden: d.pages <= 0 }));
    const heroB = font => VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second(BOOK), t(d.pages + " of " + PAGES, font, "bold", { contentTransition: "numericText", accentable: true }));
    const undo = side => Button({ action: "undo", hidden: !d.canUndo }, Icon("arrow-bend-up-left", { label: "Undo", font: 17, weight: "semibold", color: INK, width: side, height: side, border: { color: "#FFFFFF33", width: 1 }, clip: "circle" }));
    const big = (ten = "+10 pages", o = {}) => d.done ? main("New book", "newBook", {}, { maxWidth: "infinity", padding: 0, ...o }) : main(ten, "add", { by: 10 }, { maxWidth: "infinity", padding: 0, ...o });
    const one = quiet("+1 page", "add", { by: 1 }, { height: 40, padding: 0, maxWidth: "infinity", hidden: d.done });
    const row = (kids, margin = { horizontal: -4, bottom: -4 }) => HStack({ spacing: 8, maxWidth: "infinity", margin }, kids);
    if (f === "small") return VStack(card,
      HStack({ spacing: 8, align: "top" },
        VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second("Pages read"), t(d.pages, 34, "bold", { contentTransition: "numericText", accentable: true }), t(d.done ? "Finished" : d.left + " to go", 13, "semibold", { color: P("#FFFFFFC7", "#FFFFFFB8"), padding: { top: 2 } })),
        stack(22, 76)),
      gap, row([big("+10", { height: 36 }), undo(36)]));
    if (f === "medium") return HStack({ ...card, spacing: 20, align: "center" },
      stack(52, H - 44),
      VStack({ spacing: 0, align: "leading", ...FULL },
        HStack({ spacing: 8, align: "top" }, heroB(28), HStack({ margin: { top: -4, trailing: -4 } }, undo(32))),
        second(d.line, 15, { padding: { top: 4 } }),
        gap, row([big(), one], { trailing: -4, bottom: -4 })));
    const top = sh => HStack({ spacing: 20, align: "center", maxWidth: "infinity" }, stack(64, sh),
      VStack({ spacing: 0, align: "leading", maxWidth: "infinity", frameAlign: "leading" }, heroB(34), second(d.line, 15, { padding: { top: 4 } })));
    const pace = pair(d.paceTitle, d.paceLine);
    // History: 1 column a day this month; a day with no pages is a dot on the base line.
    const bars = (w, bh) => { const col = w / d.days.length, bw = Math.max(3, Math.floor(col * 0.6)), most = Math.max(10, ...d.days.map(x => x.v));
      return HStack({ spacing: 0, width: w, height: bh, align: "bottom", label: "Pages per day this month" }, d.days.map(x =>
        ZStack({ align: "bottom", width: col, height: bh }, Capsule({ fill: x.v > 0 ? ACCENT : x.future ? LATER : TRACK, width: bw, height: Math.max(bw, x.v / most * bh) })))); };
    const slot = (bh, w) => VStack({ align: "leading", spacing: 6, height: bh + 44, maxWidth: "infinity", frameAlign: "topLeading" },
      second(d.has ? "Pages per day in " + d.month : "Milestones at this pace", 13),
      d.has ? [bars(w, bh), HStack({ maxWidth: "infinity" }, t(d.short(d.first), 13, "regular", { color: muted }), Spacer(), t(d.short(d.last), 13, "regular", { color: muted }))]
        : d.marks.length ? d.marks.map(m => HStack({ spacing: 8, maxWidth: "infinity" }, t("Page " + m.page, 15, "semibold"), Spacer(), second(sayDay(m.day, ctx.locale), 15)))
        : second("All " + PAGES + " pages read", 15));
    const table = VStack({ align: "leading", spacing: 6, height: 88, maxWidth: "infinity", frameAlign: "topLeading" }, second("Finish date if you read", 13),
      RATES.map(r => HStack({ spacing: 8, maxWidth: "infinity" }, t(r + " pages a day", 15, "semibold"), Spacer(), second(d.done ? "Finished" : sayDay(d.today + Math.ceil(d.left / r) - 1, ctx.locale), 15))));
    const buttons = row([big(), one, undo(40)]);
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...card, spacing: 32, align: "top" },
        VStack({ spacing: 0, align: "leading", ...FULL }, top(150), gap16, pace, gap, buttons),
        VStack({ spacing: 0, align: "leading", ...FULL }, slot(64, col), gap16, table, Spacer())); }
    if (f === "extraLarge") return VStack(card, top(132), gap16, pace, gap16, slot(64, inner), gap16, table, gap, buttons);
    return VStack(card, top(96), gap16, pace, gap16, slot(44, inner), gap, buttons);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const d = info(ctx); return Gauge({ value: d.pages, min: 0, max: PAGES, valueLabel: String(d.pages), label: "Pages", style: "circularCapacity" }); },
    rectangular: ctx => { const d = info(ctx); return VStack({ align: "leading", spacing: 3, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon("book-open", { font: 14, style: "fill" }), Text("Reading", { font: 15, weight: "semibold" })),
      Text(d.pages + " of " + PAGES + " pages", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: d.pages, total: PAGES })); },
    inline: ctx => Text(info(ctx).pages + " of " + PAGES + " pages", { lineLimit: 1, minScale: 0.6 }),
  },
  control: ctx => ({ title: "Add 10 pages", value: info(ctx).pages + " of " + PAGES, icon: "book-open", action: "add", args: { by: 10 } }),
};
