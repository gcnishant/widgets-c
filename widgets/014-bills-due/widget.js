// Bills Due: the next bills and the days left, from what you tell Claude in chat (data.json). "Paid" is a mark on this widget only: it pays nothing.
// data.json (id is optional but should stay stable): {"at": time, "bills": [{"id": "rent", "name": "Rent", "due": "YYYY-MM-DD", "every": "month" | "week" | "year" | "", "amount": "$1,200"}]}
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

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
// Due-date stamps on deep purple: the next bill's stamp in pink, the others on the darker well.
const { ground, well, ink, gray, accent, muted, t, second, main, quiet, round, pair, root } = system({ ground: { light: "#6B2AA0", dark: "#451B69" }, well: { light: "#571F84", dark: "#331150" }, ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFC7", dark: "#FFFFFFB8" }, accent: { light: "#FFC9E1", dark: "#FFC9E1" }, muted: { light: "#FFFFFFBF", dark: "#FFFFFF9E" } });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const KINDS = [["house", "Rent or mortgage"], ["lightning", "Power and gas"], ["drop", "Water"], ["phone", "Phone and internet"], ["credit-card", "Cards and loans"], ["car", "Car and insurance"], ["music-note", "Streaming and apps"]];

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const validDay = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = dayAt(+value.slice(0, 4), +value.slice(5, 7), +value.slice(8, 10));
  return new Date(day * DAY).toISOString().slice(0, 10) === value;
};
// Use explicit IDs when supplied. Otherwise derive an identity from the normalized bill
// and a separate ordinal for identical rows, so reordering distinct bills is safe.
const fallbackFields = b => ["bill", b.name, b.due, b.every, b.amount];
const billGroup = b => JSON.stringify(fallbackFields(b));
const isFallback = b => b.identity?.startsWith('["bill",') === true;
const sameBillGroup = (a, b) => billGroup(a) === billGroup(b);
function identify(list) {
  const ids = new Map(), seen = new Map();
  for (const b of list) if (b.id) ids.set(b.id, (ids.get(b.id) ?? 0) + 1);
  return list.map(b => {
    const explicit = b.id && ids.get(b.id) === 1;
    const fields = explicit ? ["id", b.id] : fallbackFields(b);
    const key = JSON.stringify(fields), ordinal = seen.get(key) ?? 0;
    seen.set(key, ordinal + 1);
    return { ...b, identity: JSON.stringify([...fields, ordinal]) };
  });
}
// The i-th date of a bill: the same day of the month (or the last day of a short month), week or year.
const occ = (b, i) => { const base = dayOf(b.due, "UTC"), p = partsOf(base);
  if (b.every === "week") return base + 7 * i;
  if (b.every === "month") { const m = p.month - 1 + i, y = p.year + Math.floor(m / 12), mm = (m % 12) + 1; return dayAt(y, mm, Math.min(p.n, daysInMonth(y, mm))); }
  if (b.every === "year") { const y = p.year + i; return dayAt(y, p.month, Math.min(p.n, daysInMonth(y, p.month))); }
  return i === 0 ? base : NaN; };
// The old name/date key is only used until the next load migrates persisted state.
const keyOf = (b, day) => b.identity ? JSON.stringify([b.identity, day]) : b.name + "|" + day;
function occurrenceIndex(b, day) {
  const base = dayOf(b.due, "UTC"), p = partsOf(base), q = partsOf(day);
  if (b.every === "week") return (day - base) / 7;
  if (b.every === "month") return (q.year - p.year) * 12 + q.month - p.month;
  if (b.every === "year") return q.year - p.year;
  return 0;
}
function matchesOccurrence(b, day) {
  if (!Number.isSafeInteger(day) || Math.abs(day) > 100000000) return false;
  const i = occurrenceIndex(b, day);
  return Number.isSafeInteger(i) && i >= 0 && occ(b, i) === day;
}
// Preserve valid payment marks, including old one-time bills. Ambiguous legacy marks
// cannot identify which bill was paid, so leave those bills visible for confirmation.
function reconcilePayments(ctx, bills) {
  const old = todayOf(ctx) - 400, paid = {}, migrated = new Map();
  for (const [key, marked] of Object.entries(ctx.state.paid ?? {})) {
    if (!marked) continue;
    let matches, day;
    try {
      const parsed = JSON.parse(key);
      if (Array.isArray(parsed) && parsed.length === 2) {
        day = parsed[1];
        matches = bills.filter(b => b.identity === parsed[0]);
        // Adding a stable ID to an unchanged, uniquely matching bill must not
        // resurrect it. Never guess when indistinguishable rows are involved.
        const previous = (ctx.state.bills ?? []).find(b => b.identity === parsed[0]);
        if (!matches.length && previous && isFallback(previous) && !previous.id) {
          const before = ctx.state.bills.filter(b => sameBillGroup(b, previous));
          const after = bills.filter(b => sameBillGroup(b, previous));
          if (before.length === 1 && after.length === 1 && after[0].id && !isFallback(after[0])) matches = after;
        }
      }
    } catch (e) {}
    if (!matches) {
      const split = key.lastIndexOf("|");
      if (split < 0) continue;
      const rawDay = key.slice(split + 1);
      if (!/^-?\d+$/.test(rawDay)) continue;
      day = Number(rawDay);
      const name = key.slice(0, split);
      matches = bills.filter(b => b.name === name && matchesOccurrence(b, day));
      // If an old feed was saved, use it to avoid transferring a mark from a
      // removed or ambiguous bill to a different one with the same name.
      const previous = (ctx.state.bills ?? []).filter(b => b.name === name && matchesOccurrence(b, day));
      if (previous.length > 1) continue;
      if (previous.length === 1) matches = matches.filter(b => ["name", "due", "every", "amount"].every(k => b[k] === previous[0][k]));
      else if ((ctx.state.bills ?? []).length) continue;
    }
    if (matches.length !== 1) continue;
    const b = matches[0];
    if (!matchesOccurrence(b, day) || (b.every && day <= old)) continue;
    // If an indistinguishable group grows or shrinks, its ordinal no longer
    // identifies the same bill. Never silently carry over an ambiguous mark.
    if (isFallback(b)) {
      const previous = (ctx.state.bills ?? []).filter(item => sameBillGroup(item, b));
      const nextGroup = bills.filter(item => sameBillGroup(item, b));
      const before = previous.filter(isFallback).length, after = nextGroup.filter(isFallback).length;
      if (before && (previous.length !== nextGroup.length || before !== after) &&
        Math.max(previous.length, nextGroup.length) > 1) continue;
    }
    const next = keyOf(b, day);
    paid[next] = true;
    migrated.set(key, next);
  }
  ctx.state.paid = paid;
  ctx.state.undo = [...new Set((ctx.state.undo ?? []).map(k => migrated.get(k)).filter(Boolean))];
}
// The date a bill waits on now: its first date not marked paid (dates over 60 days old are skipped). Null when a one-time bill is paid.
const current = (ctx, b) => { const today = todayOf(ctx), paid = ctx.state.paid ?? {};
  // Skip directly near the oldest date we consider for recurring bills.
  const start = b.every ? Math.max(0, Math.floor(occurrenceIndex(b, today - 60)) - 1) : 0;
  for (let i = start; i < start + 800; i++) { const d = occ(b, i); if (isNaN(d)) return null; if (b.every && d < today - 60) continue; if (!paid[keyOf(b, d)]) return { ...b, day: d, left: d - today, key: keyOf(b, d) }; }
  return null; };
const due = ctx => (ctx.state.bills ?? []).map(b => current(ctx, b)).filter(Boolean).sort((a, b) => (a.left < -14) - (b.left < -14) || a.day - b.day || a.name.localeCompare(b.name));
const when = b => (b.left < 0 ? count(-b.left, "day") + " late" : b.left === 0 ? "Due today" : b.left === 1 ? "Due tomorrow" : "In " + b.left + " days");
const date = (ctx, b) => sayDay(b.day, ctx.locale, { month: "short", day: "numeric" });
const meta = (ctx, b, first) => [first ? when(b) : date(ctx, b), b.amount].filter(Boolean).join(" · ");

// A stamp: the month over the day, pink for the next bill, a warning mark for a late one.
const stamp = (ctx, b, on, size) => { const late = b.left < 0, c = on ? ground : ink;
  return t(sayDay(b.day, ctx.locale, { month: "short", day: "numeric" }), 13, "bold", { color: c, width: 76, height: 32, background: on ? accent : well, cornerRadius: 10, accentable: on, monospacedDigit: true, border: late ? { color: accent, width: 2 } : undefined }); };
const payBtn = (b, o = {}) => quiet("Paid", "pay", { key: b.key }, { font: 13, ...o });
const row = (ctx, b, i, h) => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, stamp(ctx, b, i === 0),
  VStack({ align: "leading", spacing: 4, ...LEFT }, t(b.name, 13, "semibold", { ...LEFT }), t([when(b), b.amount].filter(Boolean).join(" · "), 13, "regular", { color: i === 0 ? accent : gray, privacy: !!b.amount, ...LEFT })),
  payBtn(b));
const undoBtn = ctx => round("arrow-bend-up-left", "Undo Paid", "undo", {}, { hidden: !(ctx.state.undo ?? []).length });
const head = (ctx, list) => Header({ height: 32 }, t(list.length ? count(list.length, "bill") + " due" : "Bills due", 17, "semibold", { minScale: 0.8, ...LEFT }), undoBtn(ctx));
// Nothing yet, or all paid: what this holds, and a way on.
const empty = (ctx, n, w) => { const all = (ctx.state.bills ?? []).length > 0;
  return VStack({ align: "leading", spacing: 8, width: w }, t(all ? "All paid" : "No bills yet", 28, "bold", { accentable: true, ...LEFT }), second(all ? "Nothing waiting" : "Tell Claude a bill and its due date", 15, { lineLimit: 2, ...LEFT }),
    n ? VStack({ align: "leading", spacing: 8, padding: { top: 8 } }, KINDS.slice(0, n).map(([icon, word]) => HStack({ spacing: 12, height: n > 4 ? 44 : 32 }, Icon(icon, { font: 17, style: "duotone", color: ink, fill: accent, width: 32 }), t(word, 15, "regular", { color: gray })))) : null); };
const wayOn = (ctx, o = {}) => (ctx.state.undo ?? []).length ? main("Undo", "undo", {}, { icon: "arrow-bend-up-left", maxWidth: "infinity", ...o }) : main("Reload", "refresh", {}, { icon: "arrow-clockwise", maxWidth: "infinity", ...o });
// The next 30 days as a line, a dot on each due day, the next one pink.
const month = (ctx, list, w) => { const d = 14, place = n => d / 2 + (w - d) * Math.max(0, Math.min(30, n)) / 30, soon = list.filter(b => b.left <= 30);
  return VStack({ align: "leading", spacing: 8, width: w },
    HStack({ maxWidth: "infinity" }, t("Next 30 days", 15, "semibold"), Spacer(), second(count(soon.length, "bill"), 15)),
    ZStack({ align: "topLeading", width: w, height: d + 20, label: "Bills in the next 30 days" },
      Capsule({ fill: well, width: w, height: 4, offset: { y: d / 2 - 2 } }),
      soon.slice().reverse().map(b => Circle({ fill: b === list[0] ? accent : ink, width: d, height: d, offset: { x: place(b.left) - d / 2, y: 0 }, accentable: b === list[0] })),
      t("Today", 13, "regular", { color: muted, offset: { y: d + 4 } }), t("+30", 13, "regular", { color: muted, width: 40, textAlign: "trailing", frameAlign: "trailing", offset: { x: w - 40, y: d + 4 } }))); };

widget = {
  layout: 2,
  initialState: { bills: [], paid: {}, undo: [] },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null);
    if (!Array.isArray(d?.bills)) return;
    const bills = identify(d.bills.filter(b => b && typeof b.name === "string" && b.name.trim() && validDay(b.due))
      .map(b => ({ id: typeof b.id === "string" ? b.id.trim() : "", name: b.name.trim().slice(0, 40), due: b.due,
        every: ["week", "month", "year"].includes(b.every) ? b.every : "", amount: typeof b.amount === "string" ? b.amount.trim().slice(0, 16) : "" })));
    reconcilePayments(ctx, bills);
    ctx.state.bills = bills;
  },
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { const b = due(ctx)[0]; return !!b && b.left <= 1 && b.left >= -14; },
  actions: {
    pay(ctx, a) { if (!a?.key || ctx.state.paid[a.key] || !due(ctx).some(b => b.key === a.key)) return; ctx.state.paid = { ...ctx.state.paid, [a.key]: true }; ctx.state.undo = [...(ctx.state.undo ?? []), a.key].slice(-20); },
    undo(ctx) { const u = [...(ctx.state.undo ?? [])], k = u.pop(); if (k) { const p = { ...ctx.state.paid }; delete p[k]; ctx.state.paid = p; } ctx.state.undo = u; },
    async refresh(ctx) { await widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, list = due(ctx), next = list[0];
    const COL = { ...root, align: "leading", spacing: 0 }, HIGH = { ...COL, padding: { horizontal: 4, bottom: 4 } };
    if (f === "small") {
      if (!next) return VStack(COL, t("Bills due", 15, "semibold", LEFT), Spacer({ minLength: 4 }), t((ctx.state.bills ?? []).length ? "All paid" : "No bills yet", 17, "bold", LEFT), Spacer({ minLength: 8 }), wayOn(ctx, { height: 36, margin: { horizontal: -4, bottom: -4 } }));
      return VStack(HIGH, List({ id: "bills", spacing: 0 }, Header({ height: 32 }, t("Bills", 15, "semibold", LEFT)),
        list.map((b, i) => VStack({ align: "leading", spacing: 0, height: H - 68, maxWidth: "infinity" },
          VStack({ align: "leading", spacing: 4, ...LEFT }, t(b.name, 15, "semibold", { lineLimit: 2, ...LEFT }), t(when(b), 13, "regular", { color: i === 0 ? accent : gray, ...LEFT })),
          Spacer({ minLength: 4 }),
          HStack({ spacing: 8 }, undoBtn(ctx), main("Paid", "pay", { key: b.key }, { height: 36, maxWidth: "infinity" }))))));
    }
    if (!next) return VStack(COL, empty(ctx, f === "medium" ? 0 : f === "extraLarge" ? 7 : 4, W - 40), Spacer({ minLength: 12 }), wayOn(ctx, { margin: { horizontal: -4, bottom: -4 } }));
    if (f === "medium") return VStack(HIGH, List({ id: "bills", spacing: 0 }, head(ctx, list), list.map((b, i) => row(ctx, b, i, (H - 68) / 2))));
    const top = w => VStack({ align: "leading", spacing: 4, width: w },
      VStack({ align: "leading", spacing: 2 }, second(next.name + " due", 15, LEFT), t(next.left < 0 ? count(-next.left, "day") + " late" : next.left === 0 ? "Today" : next.left === 1 ? "Tomorrow" : "In " + count(next.left, "day"), 34, "bold", { accentable: true, contentTransition: "numericText", minScale: 0.8, ...LEFT })),
      second([sayDay(next.day, ctx.locale), next.amount].filter(Boolean).join(" · "), 15, { privacy: !!next.amount, ...LEFT }));
    const rows = (h, from = 1) => List({ id: "bills", spacing: 0 }, head(ctx, list), list.map((b, i) => row(ctx, b, i, h)));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top", padding: { horizontal: 4, bottom: 4 } },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity", padding: { top: 4 } }, top(col), Spacer({ minLength: 16 }), month(ctx, list, col), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, rows(Math.floor((H - 68) / 5)))); }
    if (f === "extraLarge") return VStack({ ...COL, padding: { horizontal: 4, bottom: 4, top: 4 } }, top(W - 40), Spacer({ minLength: 16 }), month(ctx, list, W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 40 - 83 - 16 - 56 - 12 - 32) / 6)));
    return VStack({ ...COL, padding: { horizontal: 4, bottom: 4, top: 4 } }, top(W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 40 - 83 - 12 - 32) / 4)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const b = due(ctx)[0]; return VStack({ spacing: 2 }, Icon("calendar", { font: 17, style: "fill", label: b ? b.name : "No bills" }), Text(!b ? "None" : b.left < 0 ? "Late" : b.left === 0 ? "Today" : b.left + "d", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const list = due(ctx), b = list[0];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(b ? b.name : "Bills due", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(b ? when(b) : "No bills yet", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(b ? [sayDay(b.day, ctx.locale, { month: "short", day: "numeric" }), b.amount].filter(Boolean).join(" · ") : "", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6, privacy: !!b?.amount })); },
    inline: ctx => { const b = due(ctx)[0]; return Text(b ? b.name + " " + when(b).toLowerCase() : "No bills due", { lineLimit: 1, minScale: 0.6 }); },
  },
};
