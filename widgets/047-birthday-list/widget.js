// Birthday List: the next birthdays, soonest first, from names and dates you tell Claude in chat (data.json). Names and dates are hidden on a locked iPhone when Lock Screen widgets are off.
// data.json: {"at": time, "people": [{"name": "Sam", "date": "MM-DD" or "YYYY-MM-DD"}]}. A year is never shown or used.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Gift tags on deep blue: each row is led by a tag with the days left, the next one in yellow.
const { ground, well, ink, gray, accent, muted, t, second, main, round, box, root } = system({ ground: P("#2046B4", "#132D77"), well: P("#173796", "#0B1F5B"), ink: "#FFFFFF", gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: "#F6DA6F", muted: P("#FFFFFFBF", "#FFFFFF9E") });
const ON_TAG = "#14286B";

const today = ctx => dayOf(ctx.now, ctx.timeZone);
// Feb 29 falls on Feb 28 in other years.
const nextDay = (p, d0) => { const y = partsOf(d0).year; for (const yy of [y, y + 1]) { const d = dayAt(yy, p.month, Math.min(p.n, daysInMonth(yy, p.month))); if (d >= d0) return d; } return NaN; };
const coming = ctx => { const d0 = today(ctx); return (ctx.state.people ?? []).map(p => { const day = nextDay(p, d0); return { ...p, day, left: day - d0, key: p.name + "|" + p.month + "-" + p.n }; })
  .filter(p => !isNaN(p.day)).sort((a, b) => a.left - b.left || a.name.localeCompare(b.name)); };
const weekCount = ctx => coming(ctx).filter(p => p.left <= 6).length;
const leftWords = p => (p.left === 0 ? "Today" : p.left === 1 ? "Tomorrow" : "In " + p.left + " days");
const date = (ctx, p) => sayDay(p.day, ctx.locale, { weekday: "short", month: "short", day: "numeric" });
// The tag: a flat label with a punched hole, the days left on it.
const tag = (p, on, w = 96, h = 34) => ZStack({ width: w, height: h, accentable: on },
  RoundedRectangle({ radius: 10, fill: on ? accent : well, width: w, height: h }),
  HStack({ spacing: 6, width: w, height: h }, Circle({ fill: on ? ON_TAG : ground, width: 6, height: 6, padding: { leading: 8 } }),
    Text(p.left === 0 ? "Today" : p.left + (p.left === 1 ? " day" : " days"), { font: 13, weight: "bold", color: on ? ON_TAG : ink, lineLimit: 1, minScale: 0.8, monospacedDigit: true, maxWidth: "infinity", frameAlign: "leading" })));
const row = (ctx, p, i, h) => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, tag(p, i === 0),
  VStack({ align: "leading", spacing: 4, ...LEFT }, t(p.name, 13, "semibold", { privacy: true, ...LEFT }), t(date(ctx, p), 13, "regular", { color: i === 0 ? accent : gray, privacy: true, ...LEFT })),
  p.left === 0 ? Icon("cake", { font: 17, style: "fill", color: accent, label: "Birthday today" }) : null);
const head = (ctx, list, font = 17) => Header({ height: 32, padding: { trailing: 32 } }, t(list.length ? count(weekCount(ctx), "birthday") + " this week" : "Birthdays", font, "semibold", { minScale: 0.8, ...LEFT }));
// The List with Reload in its top right corner.
const listed = (ctx, list, rows, font) => ZStack({ align: "topTrailing", ...FULL }, List({ id: "birthdays", spacing: 0 }, head(ctx, list, font), rows), round("arrow-clockwise", "Reload", "refresh", {}, { frameAlign: "trailing" }));
const KINDS = [["users", "Family"], ["heart", "Friends"], ["briefcase", "Work"], ["baby", "Kids"], ["paw-print", "Pets"], ["house", "Neighbors"], ["star", "Anyone"]];
const empty = (ctx, n, w) => VStack({ align: "leading", spacing: 8, width: w }, t("No birthdays yet", 28, "bold", { accentable: true, minScale: 0.8, ...LEFT }), second("Tell Claude names and dates", 15, { lineLimit: 2, ...LEFT }),
  n ? VStack({ align: "leading", spacing: 8, padding: { top: 8 } }, KINDS.slice(0, n).map(([icon, word]) => HStack({ spacing: 12, height: n > 4 ? 44 : 32 }, Icon(icon, { font: 17, style: "duotone", color: ink, fill: accent, width: 32 }), t(word, 15, "regular", { color: gray })))) : null);
// The months ahead: how many birthdays fall in each of the next 12 months, this month first.
const months = (ctx, list, w) => { const p0 = partsOf(today(ctx)), ms = Array.from({ length: 12 }, (_, i) => ((p0.month - 1 + i) % 12) + 1), n = ms.map(m => list.filter(p => p.month === m).length), top = Math.max(3, ...n), cw = 12, ch = 64;
  return box({ width: w, spacing: 8, cornerRadius: "concentric" }, HStack({ maxWidth: "infinity" }, t("Next 12 months", 15, "semibold"), Spacer(), second(count(list.length, "birthday"), 15)),
    ZStack({ label: "Birthdays by month" }, HStack({ spacing: 0, width: w - 24, align: "bottom" }, ms.map((m, i) => VStack({ spacing: 4, maxWidth: "infinity" },
      ZStack({ align: "bottom", width: cw, height: ch }, Capsule({ fill: n[i] ? (i === 0 ? accent : ink) : { color: "#FFFFFF", opacity: 0.25 }, width: cw, height: Math.max(cw, n[i] / top * ch) })),
      t(sayDay(dayAt(2026, m, 1), ctx.locale, { month: "narrow" }), 13, i === 0 ? "bold" : "regular", { color: i === 0 ? ink : muted })))))); };

widget = {
  layout: 2,
  initialState: { people: [] },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), list = Array.isArray(d?.people) ? d.people : [];
    ctx.state.people = list.map(p => { const m = /^(?:\d{4}-|--)?(\d{1,2})-(\d{1,2})$/.exec(String(p?.date ?? "").trim()), month = m ? +m[1] : 0, n = m ? +m[2] : 0;
      return typeof p?.name === "string" && p.name.trim() && month >= 1 && month <= 12 && n >= 1 && n <= 31 ? { name: p.name.trim().slice(0, 40), month, n } : null; }).filter(Boolean).slice(0, 40);
  },
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { return coming(ctx).some(p => p.left === 0); },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, list = coming(ctx), next = list[0];
    const COL = { ...root, align: "leading", spacing: 0 }, HIGH = { ...COL, padding: { horizontal: 4, bottom: 4 } };
    if (f === "small") {
      if (!next) return VStack(COL, t("Birthdays", 15, "semibold", LEFT), Spacer({ minLength: 4 }), t("No birthdays yet", 17, "bold", { lineLimit: 2, ...LEFT }), Spacer({ minLength: 4 }), second("Tell Claude names and dates", 15, { lineLimit: 3, ...LEFT }));
      return VStack(HIGH, List({ id: "birthdays", spacing: 0 }, Header({ height: 32 }, t("Birthdays", 15, "semibold", { minScale: 0.8, ...LEFT })),
        list.map((p, i) => VStack({ align: "leading", spacing: 4, height: H - 68, maxWidth: "infinity" },
          t(p.name, 17, "bold", { lineLimit: 2, privacy: true, ...LEFT }), t(leftWords(p), 15, "semibold", { color: i === 0 ? accent : ink, ...LEFT }), Spacer({ minLength: 0 }),
          t(date(ctx, p), 13, "regular", { color: gray, privacy: true, ...LEFT })))));
    }
    if (!next) return VStack(COL, empty(ctx, f === "medium" ? 0 : f === "extraLarge" ? 7 : 4, W - 40), Spacer({ minLength: 12 }), main("Reload", "refresh", {}, { icon: "arrow-clockwise", maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }));
    if (f === "medium") return VStack(HIGH, listed(ctx, list, list.map((p, i) => row(ctx, p, i, (H - 68) / 2)), 15));
    const top = w => VStack({ align: "leading", spacing: 4, width: w },
      second("Next birthday", 15), t(next.name, 28, "bold", { privacy: true, accentable: true, minScale: 0.8, ...LEFT }),
      t(leftWords(next) + " · " + date(ctx, next), 15, "regular", { color: accent, privacy: true, minScale: 0.8, ...LEFT }));
    const rows = n => listed(ctx, list, list.map((p, i) => row(ctx, p, i, n)), 17);
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top", padding: { horizontal: 4, bottom: 4 } },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity", padding: { top: 4 } }, top(col), Spacer({ minLength: 16 }), months(ctx, list, col)),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, rows(Math.floor((H - 68) / 5)))); }
    if (f === "extraLarge") return VStack({ ...COL, padding: { horizontal: 4, bottom: 4, top: 4 } }, top(W - 40), Spacer({ minLength: 16 }), months(ctx, list, W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 40 - 84 - 16 - 126 - 12 - 32) / 5)));
    return VStack({ ...COL, padding: { horizontal: 4, bottom: 4, top: 4 } }, top(W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 40 - 84 - 12 - 32) / 4)));
  },
  extraWide: ctx => widget.render(ctx),
  // No names or dates here: only how many birthdays fall this week.
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon("cake", { font: 17, style: "fill", label: "Birthdays this week" }), Text(String(weekCount(ctx)), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const n = weekCount(ctx), d = coming(ctx).some(p => p.left === 0);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Birthdays", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(count(n, "birthday") + " this week", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(d ? "One is today" : (ctx.state.people ?? []).length ? "None today" : "None added yet", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => Text(count(weekCount(ctx), "birthday") + " this week", { lineLimit: 1, minScale: 0.6 }),
  },
};
