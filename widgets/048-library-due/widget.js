// Library Due: library books due back and the days left, from what you tell Claude in chat (data.json). "Returned" is a mark on this widget only.
// data.json: {"at": time, "books": [{"title": "The Hobbit", "due": "YYYY-MM-DD"}]}
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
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
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Shelf line on deep red: date slips lead the rows, the next one in gold; extra large adds the next 3 weeks as a shelf with a book on each due day.
const { ground, well, ink, gray, accent, muted, t, second, main, quiet, round, root } = system({ ground: P("#9E0117", "#69040D"), well: P("#810010", "#4F0107"), ink: "#FFFFFF", gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: "#FFD57B", muted: P("#FFFFFFBF", "#FFFFFF9E") });
const WEEKS = 3;

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const due = ctx => { const d0 = todayOf(ctx), back = ctx.state.back ?? {};
  return (ctx.state.books ?? []).map(b => { const day = dayOf(b.due, "UTC"); return { ...b, day, left: day - d0, key: b.title + "|" + b.due }; })
    .filter(b => !isNaN(b.day) && !back[b.key]).sort((a, b) => (a.left < -14) - (b.left < -14) || a.day - b.day || a.title.localeCompare(b.title)); };
const when = b => (b.left < 0 ? count(-b.left, "day") + " late" : b.left === 0 ? "Due today" : b.left === 1 ? "Due tomorrow" : "Due in " + b.left + " days");
const short = b => (b.left < 0 ? -b.left + "d late" : b.left === 0 ? "Today" : count(b.left, "day"));
const slip = (ctx, b, on, days) => t(days ? short(b) : sayDay(b.day, ctx.locale, { month: "short", day: "numeric" }), 13, "bold", { color: on ? ground : ink, width: 76, height: 32, background: on ? accent : well, cornerRadius: 10, accentable: on, monospacedDigit: true, border: on ? { color: ink, width: 2 } : b.left < 0 ? { color: accent, width: 2 } : undefined, label: b.left < 0 ? "Late" : on ? "Due next" : "Due" });
// A row: the slip, the title (2 lines), and a tick that marks it returned. Medium puts the days on the slip.
const row = (ctx, b, i, h, days) => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, slip(ctx, b, i === 0, days),
  VStack({ align: "leading", spacing: 4, ...LEFT }, t(b.title, 13, "semibold", { lineLimit: 2, ...LEFT }), days ? null : t(when(b), 13, "regular", { color: i === 0 || b.left < 0 ? accent : gray, ...LEFT })),
  round("circle", "Mark returned", "returned", { key: b.key }, { color: ink, font: 20, width: 36, height: 36 }));
const undoBtn = ctx => round("arrow-bend-up-left", "Undo Returned", "undo", {}, { hidden: !(ctx.state.undo ?? []).length });
const head = (ctx, list, undo = true) => Header({ height: 32 }, t(list.length ? count(list.length, "book") + " out" : "Library books", 17, "semibold", { minScale: 0.8, ...LEFT }), undo ? undoBtn(ctx) : null);
const KINDS = [["book-open", "Books"], ["headphones", "Audiobooks"], ["music-note", "CDs and records"], ["camera", "Films"], ["game-controller", "Games"], ["wrench", "Tools"], ["note", "Magazines"]];
const empty = (ctx, n, w) => { const all = (ctx.state.books ?? []).length > 0;
  return VStack({ align: "leading", spacing: 8, width: w }, HStack({ height: 32, maxWidth: "infinity" }, t(all ? "All returned" : "No books out", 28, "bold", { accentable: true, ...LEFT }), undoBtn(ctx)), second(all ? "Nothing due back" : "Tell Claude a book and its due date", 15, { lineLimit: 2, ...LEFT }),
    n ? VStack({ align: "leading", spacing: 8, padding: { top: 8 } }, KINDS.slice(0, n).map(([icon, word]) => HStack({ spacing: 12, height: n > 4 ? 44 : 32 }, Icon(icon, { font: 17, style: "duotone", color: ink, fill: accent, width: 32 }), t(word, 15, "regular", { color: gray })))) : null); };
const wayOn = (ctx, o = {}) => main("Reload", "refresh", {}, { icon: "arrow-clockwise", maxWidth: "infinity", ...o });
// The shelf: the next 3 weeks as a line, a book on each due day, the next one in gold.
const shelf = (ctx, list, w) => { const days = WEEKS * 7, bw = 12, bh = 28, place = n => (w - bw) * Math.max(0, Math.min(days, n)) / days, soon = list.filter(b => b.left <= days);
  return VStack({ align: "leading", spacing: 8, width: w },
    HStack({ maxWidth: "infinity" }, t("Next 3 weeks", 15, "semibold"), Spacer(), second(count(soon.length, "book") + " due", 15)),
    ZStack({ align: "topLeading", width: w, height: bh + 24, label: "Books due in the next 3 weeks" },
      Capsule({ fill: well, width: w, height: 4, offset: { y: bh } }),
      soon.slice().reverse().map(b => RoundedRectangle({ radius: 3, fill: b === list[0] ? accent : ink, width: bw, height: bh, offset: { x: place(b.left), y: 0 }, accentable: b === list[0] })),
      t("Today", 13, "regular", { color: muted, offset: { y: bh + 8 } }), t("+21", 13, "regular", { color: muted, width: 40, textAlign: "trailing", frameAlign: "trailing", offset: { x: w - 40, y: bh + 8 } }))); };

widget = {
  layout: 2,
  initialState: { books: [], back: {}, undo: [] },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), list = Array.isArray(d?.books) ? d.books : [];
    ctx.state.books = list.filter(b => b && typeof b.title === "string" && b.title.trim() && !isNaN(dayOf(b.due, "UTC"))).slice(0, 30).map(b => ({ title: b.title.trim().slice(0, 60), due: String(b.due).slice(0, 10) }));
    const keys = new Set(ctx.state.books.map(b => b.title + "|" + b.due));
    ctx.state.back = Object.fromEntries(Object.entries(ctx.state.back ?? {}).filter(([k]) => keys.has(k)));
    ctx.state.undo = (ctx.state.undo ?? []).filter(k => ctx.state.back[k]);
  },
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { const b = due(ctx)[0]; return !!b && b.left <= 1 && b.left >= -14; },
  actions: {
    returned(ctx, a) { if (!a?.key || ctx.state.back[a.key]) return; ctx.state.back = { ...ctx.state.back, [a.key]: true }; ctx.state.undo = [...(ctx.state.undo ?? []), a.key].slice(-20); },
    undo(ctx) { const u = [...(ctx.state.undo ?? [])], k = u.pop(); if (k) { const b = { ...ctx.state.back }; delete b[k]; ctx.state.back = b; } ctx.state.undo = u; },
    async refresh(ctx) { await widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, list = due(ctx), next = list[0];
    const COL = { ...root, align: "leading", spacing: 0, design: "rounded" }, HIGH = { ...COL, padding: { horizontal: 4, bottom: 4 } };
    if (f === "small") {
      if (!next) return VStack({ ...COL, padding: { horizontal: 4, top: 4 } }, t("Library", 15, "semibold", { height: 32, ...LEFT }), Spacer({ minLength: 4 }), t((ctx.state.books ?? []).length ? "All returned" : "No books out", 17, "bold", LEFT), Spacer({ minLength: 8 }),
        HStack({ spacing: 8 }, undoBtn(ctx), main("Reload", "refresh", {}, { height: 36, maxWidth: "infinity", padding: { horizontal: 8 } })), Rectangle({ fill: "clear", height: 24 }));
      return VStack({ ...COL, padding: { horizontal: 4, top: 4 } }, List({ id: "books", spacing: 0 },
        list.map((b, i) => VStack({ align: "leading", spacing: 0, height: H - 60, maxWidth: "infinity" },
          VStack({ align: "leading", spacing: 2, ...LEFT }, t(when(b), 15, "semibold", { color: i === 0 || b.left < 0 ? accent : ink, ...LEFT }), t(b.title, 13, "regular", { color: gray, lineLimit: 2, ...LEFT })),
          Spacer({ minLength: 8 }),
          HStack({ spacing: 8 }, undoBtn(ctx), main("Returned", "returned", { key: b.key }, { font: 13, height: 36, maxWidth: "infinity", padding: { horizontal: 8 } }))))));
    }
    if (!next) return VStack({ ...COL, padding: { horizontal: 4, bottom: 4 } }, empty(ctx, f === "medium" ? 0 : f === "extraLarge" ? 7 : 4, W - 40), Spacer({ minLength: 12 }), wayOn(ctx));
    if (f === "medium") return VStack(HIGH, List({ id: "books", spacing: 0 }, head(ctx, list), list.map((b, i) => row(ctx, b, i, (H - 68) / 2, true))));
    // Large and up: Undo stands in the top right corner, where the empty state has it too.
    const top = w => HStack({ spacing: 8, width: w, align: "top" }, VStack({ align: "leading", spacing: 4, ...LEFT },
      VStack({ align: "leading", spacing: 2 }, second(next.title, 15, LEFT), t(next.left < 0 ? count(-next.left, "day") + " late" : next.left === 0 ? "Due today" : next.left === 1 ? "Due tomorrow" : "In " + count(next.left, "day"), 28, "bold", { accentable: true, contentTransition: "numericText", minScale: 0.8, ...LEFT })),
      second(sayDay(next.day, ctx.locale), 15, LEFT)), undoBtn(ctx));
    const rows = (h, days, undo = false) => List({ id: "books", spacing: 0 }, head(ctx, list, undo), list.map((b, i) => row(ctx, b, i, h, days)));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, design: "rounded", spacing: 32, align: "top", padding: { horizontal: 4, bottom: 4 } },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity", padding: { top: 4 } }, VStack({ align: "leading", spacing: 4, width: col }, second(next.title, 15, LEFT), t(when(next), 28, "bold", { accentable: true, minScale: 0.8, ...LEFT }), second(sayDay(next.day, ctx.locale), 15, LEFT)), Spacer({ minLength: 16 }), shelf(ctx, list, col), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, rows(Math.floor((H - 68) / 5), true, true))); }
    if (f === "extraLarge") return VStack({ ...COL, padding: { horizontal: 4, bottom: 4 } }, top(W - 40), Spacer({ minLength: 16 }), shelf(ctx, list, W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 36 - 78 - 16 - 60 - 12 - 32) / 5), false));
    return VStack({ ...COL, padding: { horizontal: 4, bottom: 4 } }, top(W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 36 - 78 - 12 - 32) / 4), true));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const b = due(ctx)[0]; return VStack({ spacing: 2 }, Icon("book-open", { font: 17, style: "fill", label: b ? "Next book due" : "No books out" }), Text(!b ? "None" : b.left < 0 ? "Late" : b.left === 0 ? "Today" : b.left + "d", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const list = due(ctx), b = list[0];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(b ? count(list.length, "library book") : "Library books", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(b ? when(b) : "No books out", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(b ? b.title : "", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const b = due(ctx)[0]; return Text(b ? "Library: " + when(b).toLowerCase() : "No library books due", { lineLimit: 1, minScale: 0.6 }); },
  },
};
