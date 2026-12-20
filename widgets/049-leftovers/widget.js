// Leftovers: days since each dish went in the fridge, oldest first, from what you tell Claude in chat (data.json). Amber at 3 days, red after 4 (food-safety advice is to eat leftovers within 3 to 4 days). "Gone" is a mark on this widget only.
// data.json (stable ID optional): {"at": time, "dishes": [{"id": "chili-batch", "name": "Chili", "in": "YYYY-MM-DD"}]}
const SOON = 3, OLD = 5;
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Tape labels on an ice-blue fridge shelf: each dish is led by its tape label with the day count, amber when it is time to eat it, red when it is too old.
const { ground, well, ink, gray, accent, muted, t, second, main, round, box, root } = system({ ground: P("#EAF4FB", "#0C1822"), well: P("#D3E7F5", "#1A2E40"), ink: P("#0E2233", "#E6F1FA"), gray: P("#0E2233BF", "#E6F1FAB8"), accent: P("#1D6FB8", "#7FB8EA"), muted: P("#0E2233B3", "#E6F1FA9E") });
const AMBER = "#F5B841", RED = P("#C62828", "#B3261E"), SOON_INK = P("#8A5300", "#F5B841"), OLD_INK = P("#B42318", "#FF8A80");

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
function storageDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const day = dayAt(+value.slice(0, 4), +value.slice(5, 7), +value.slice(8, 10));
  return new Date(day * DAY).toISOString().slice(0, 10) === value ? day : null;
}
const groupOf = d => JSON.stringify([d.name, d.in]);
const legacyKey = d => d.name + "|" + d.in;
const fallback = d => d.identity?.startsWith('["dish",') === true;
const keyOf = d => d.identity ? JSON.stringify([d.identity, d.in]) : legacyKey(d);
function identify(list, previous, revision) {
  const ids = new Map(), seen = new Map(), sizes = new Map();
  for (const d of list) {
    if (d.id) ids.set(d.id, (ids.get(d.id) ?? 0) + 1);
    const group = groupOf(d); sizes.set(group, (sizes.get(group) ?? 0) + 1);
  }
  const fallbackSizes = new Map();
  for (const d of list) if (!d.id || ids.get(d.id) !== 1) {
    const group = groupOf(d); fallbackSizes.set(group, (fallbackSizes.get(group) ?? 0) + 1);
  }
  const prior = new Map(previous.filter(fallback).map(d => [d.groupShape, d.generation]));
  return list.map(d => {
    const explicit = d.id && ids.get(d.id) === 1;
    // Include the group shape so an action from a prior ambiguous set cannot
    // hide a different dish after its membership changes.
    const fields = explicit ? ["id", d.id] : ["dish", d.name, d.in, sizes.get(groupOf(d)), fallbackSizes.get(groupOf(d))], group = JSON.stringify(fields);
    const ordinal = seen.get(group) ?? 0; seen.set(group, ordinal + 1);
    if (explicit) return { ...d, identity: JSON.stringify([...fields, ordinal]) };
    // Reuse a generation only while the group is continuously present with
    // the same shape; a group removed and re-added gets a different key.
    const generation = prior.get(group) ?? revision;
    return { ...d, groupShape: group, generation, identity: JSON.stringify([...fields, generation, ordinal]) };
  });
}
// Keep unambiguous Gone marks; changed duplicate groups must be confirmed again.
function reconcileGone(ctx, dishes) {
  const before = ctx.state.dishes ?? [], gone = {}, migrate = new Map();
  for (const [key, marked] of Object.entries(ctx.state.gone ?? {})) {
    if (!marked) continue;
    let hits = dishes.filter(d => keyOf(d) === key);
    const old = before.filter(d => keyOf(d) === key);
    if (!hits.length) {
      if (old.length === 1 && (fallback(old[0]) && !old[0].id || !old[0].identity)) {
        // Legacy keys and newly assigned stable IDs can be migrated only when unique.
        const group = groupOf(old[0]), prev = before.filter(d => groupOf(d) === group), next = dishes.filter(d => groupOf(d) === group);
        if (prev.length === 1 && next.length === 1) hits = next;
      } else if (!before.length) hits = dishes.filter(d => legacyKey(d) === key);
    }
    if (hits.length !== 1) continue;
    const d = hits[0], group = groupOf(d);
    if (fallback(d)) {
      const prev = before.filter(x => groupOf(x) === group), next = dishes.filter(x => groupOf(x) === group);
      if (prev.length && (prev.length !== next.length || prev.filter(fallback).length !== next.filter(fallback).length) &&
        Math.max(prev.length, next.length) > 1) continue;
    }
    const k = keyOf(d); gone[k] = true; migrate.set(key, k);
  }
  ctx.state.gone = gone;
  ctx.state.undo = [...new Set((ctx.state.undo ?? []).map(k => migrate.get(k)).filter(Boolean))];
}
const fridge = ctx => {
  const today = todayOf(ctx), gone = ctx.state.gone ?? {};
  return (ctx.state.dishes ?? []).map(d => {
    const day = storageDay(d.in), age = d.datePending || day === null || day > today ? null : today - day;
    return { ...d, day, age, key: keyOf(d) };
  }).filter(d => !gone[d.key]).sort((a,b) => (b.age === null) - (a.age === null) || (b.age ?? 0) - (a.age ?? 0) || a.name.localeCompare(b.name));
};
const level = d => d.age === null ? "unknown" : d.age >= OLD ? "old" : d.age >= SOON ? "soon" : "fresh";
const verdict = d => ({ unknown: "Check date", old: "Past 4 days", soon: "Use soon", fresh: d.age === 0 ? "Stored today" : "Stored" })[level(d)];
const dayWord = d => d.age === null ? "Date?" : "Day " + d.age;
const shortWord = d => d.age === null ? "Check storage date" : d.age + "d · " + ({ old: "Past 4 days", soon: "Use soon", fresh: "Stored" })[level(d)];
const inkOf = d => ({ unknown: SOON_INK, old: OLD_INK, soon: SOON_INK, fresh: ink })[level(d)];
const dateLine = (d, ctx) => d.age === null ? "Check date" + (d.in ? " · " + d.in.slice(0, 16) : "") : verdict(d) + " · in " + sayDay(d.day, ctx.locale, {weekday: "short"});
const attention = d => d.age === null || d.age >= SOON;
// The tape label: the day count, its fill shows the state, and too old adds a mark.
const tape = d => { const l = level(d);
  return HStack({ spacing: 4, width: 76, height: 32, background: l === "old" ? RED : l === "soon" || l === "unknown" ? AMBER : well, cornerRadius: 6, label: verdict(d) },
    l === "fresh" ? null : Icon(l === "old" || l === "unknown" ? "warning" : "clock", { font: 17, weight: "bold", color: l === "old" ? "#FFFFFF" : "#3A2400" }),
    Text(dayWord(d), { font: 13, weight: "bold", color: l === "old" ? "#FFFFFF" : l === "soon" || l === "unknown" ? "#3A2400" : ink, lineLimit: 1, monospacedDigit: true })); };
const row = (ctx, d, h, meta) => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, tape(d),
  VStack({ align: "leading", spacing: 4, ...LEFT }, t(d.name, 13, "semibold", { lineLimit: 2, ...LEFT }), meta ? t(dateLine(d, ctx), 13, "regular", { color: inkOf(d) === ink ? gray : inkOf(d), ...LEFT }) : null),
  round("circle", "Mark gone", "gone", { key: d.key }, { color: ink, font: 20, width: 36, height: 36 }));
const undoBtn = ctx => round("arrow-bend-up-left", "Undo Gone", "undo", {}, { hidden: !(ctx.state.undo ?? []).length });
const head = (ctx, list, undo = true) => Header({ height: 32 }, t(list.length ? count(list.length, "dish", "dishes") + " in the fridge" : "Fridge", 17, "semibold", { minScale: 0.8, ...LEFT }), undo ? undoBtn(ctx) : null);
const KINDS = [["fork-knife", "Dinners"], ["coffee", "Soups and drinks"], ["cake", "Desserts"], ["leaf", "Salads"], ["drop", "Sauces"], ["star", "Takeout"], ["house", "Meal prep"]];
const empty = (ctx, n, w) => { const all = (ctx.state.dishes ?? []).length > 0;
  return VStack({ align: "leading", spacing: 8, width: w }, HStack({ height: 32, maxWidth: "infinity" }, t(all ? "All gone" : "Fridge is clear", 28, "bold", { accentable: true, minScale: 0.8, ...LEFT }), undoBtn(ctx)), n ? second(all ? "No leftovers waiting" : "Tell Claude a dish and the day it went in", 15, { lineLimit: 2, ...LEFT }) : HStack({ spacing: 12, height: 36 }, tape({ age: 0 }), second(all ? "No leftovers waiting" : "Tell Claude a dish and the day it went in", 13, { lineLimit: 2, ...LEFT })),
    n ? VStack({ align: "leading", spacing: 8, padding: { top: 8 } }, KINDS.slice(0, Math.min(n, 4)).map(([icon, word]) => HStack({ spacing: 12, height: 32 }, Icon(icon, { font: 17, style: "duotone", color: ink, fill: accent, width: 32 }), t(word, 15, "regular", { color: gray })))) : null,
    n > 4 ? box({ width: w, spacing: 8, cornerRadius: "concentric" }, t("How the labels read", 15, "semibold"),
      [[1, "Stored, day 0 to 2"], [SOON, "Use soon, day 3 and 4"], [OLD, "Too old, day 5 and up"]].map(([age, words]) => HStack({ spacing: 12, height: 36 }, tape({ age }), t(words, 15, "regular", { color: gray, ...LEFT })))) : null); };
// Extra large: how many dishes are fresh, to use soon, or past 4 days.
const tiles = (list, w) => { const n = k => list.filter(d => level(d) === k).length;
  const labels = [["fresh", "0–2 days", ink], ["soon", "Use soon", SOON_INK], ["old", "Past 4d", OLD_INK]];
  if (n("unknown")) labels.push(["unknown", "Check date", SOON_INK]);
  return HStack({ spacing: 8, width: w }, labels.map(([k, word, c]) =>
    box({ maxWidth: "infinity", height: 80, spacing: 2, cornerRadius: 12 }, t(String(n(k)), 28, "bold", { color: c }), t(word, 13, "regular", { color: gray })))); };

widget = {
  layout: 2,
  initialState: { dishes: [], gone: {}, undo: [], revision: 0 },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null);
    if (!Array.isArray(d?.dishes)) return;
    const today = todayOf(ctx), previous = ctx.state.dishes ?? [];
    const revision = (ctx.state.revision ?? 0) + 1;
    const dishes = identify(d.dishes.filter(x => x && typeof x.name === "string" && x.name.trim())
      .map(x => ({ id: typeof x.id === "string" ? x.id.trim() : "", name: x.name.trim().slice(0, 40), in: typeof x.in === "string" ? x.in.trim() : "" })), previous, revision)
      .map(d => {
        const day = storageDay(d.in);
        // A date entered in the future is not evidence that the dish was actually
        // refrigerated when that date arrives. Keep it flagged until corrected.
        const pending = previous.some(old => old.datePending && old.in === d.in &&
          (keyOf(old) === keyOf(d) || ((fallback(old) || fallback(d) || !old.identity) && groupOf(old) === groupOf(d))));
        return { ...d, datePending: pending || (day !== null && day > today) };
      });
    reconcileGone(ctx, dishes);
    ctx.state.dishes = dishes;
    ctx.state.revision = revision;
  },
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { return fridge(ctx).some(attention); },
  actions: {
    gone(ctx, a) { if (!a?.key || ctx.state.gone[a.key] || !fridge(ctx).some(d => d.key === a.key)) return; ctx.state.gone = { ...ctx.state.gone, [a.key]: true }; ctx.state.undo = [...(ctx.state.undo ?? []), a.key].slice(-20); },
    undo(ctx) { const u = [...(ctx.state.undo ?? [])], k = u.pop(); if (k) { const g = { ...ctx.state.gone }; delete g[k]; ctx.state.gone = g; } ctx.state.undo = u; },
    async refresh(ctx) { await widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, list = fridge(ctx), old = list[0];
    const COL = { ...root, align: "leading", spacing: 0, design: "rounded" };
    if (f === "small") {
      if (!old) return VStack({ ...COL, padding: { horizontal: 4, top: 4 } }, t("Fridge", 15, "semibold", { height: 32, ...LEFT }), Spacer({ minLength: 4 }), t((ctx.state.dishes ?? []).length ? "All gone" : "Fridge is clear", 17, "bold", { minScale: 0.8, ...LEFT }), Spacer({ minLength: 8 }),
        HStack({ spacing: 8 }, undoBtn(ctx), main("Reload", "refresh", {}, { height: 36, maxWidth: "infinity", padding: { horizontal: 8 } })), Rectangle({ fill: "clear", height: 24 }));
      return VStack({ ...COL, padding: { horizontal: 4, top: 4 } }, List({ id: "dishes", spacing: 0 },
        list.map(d => VStack({ align: "leading", spacing: 0, height: H - 60, maxWidth: "infinity" },
          VStack({ align: "leading", spacing: 2, ...LEFT }, t(shortWord(d), 15, "semibold", { color: inkOf(d), minScale: 0.8, ...LEFT }), t(d.name, 13, "regular", { color: gray, lineLimit: 2, ...LEFT })),
          Spacer({ minLength: 8 }),
          HStack({ spacing: 8 }, undoBtn(ctx), main("Gone", "gone", { key: d.key }, { height: 36, maxWidth: "infinity", padding: { horizontal: 8 } }))))));
    }
    if (!old) return VStack({ ...COL, padding: { horizontal: 4, bottom: 4 } }, empty(ctx, f === "medium" ? 0 : f === "extraLarge" ? 7 : 4, W - 40), Spacer({ minLength: 12 }), main("Reload", "refresh", {}, { icon: "arrow-clockwise", maxWidth: "infinity" }));
    const HIGH = { ...COL, padding: { horizontal: 4, bottom: 4 } };
    if (f === "medium") return VStack(HIGH, List({ id: "dishes", spacing: 0 }, head(ctx, list), list.map(d => row(ctx, d, (H - 68) / 2, false))));
    const top = w => HStack({ spacing: 8, width: w, height: 82, align: "top" }, VStack({ align: "leading", spacing: 4, padding: { top: 4 }, ...LEFT },
      second(old.name, 15, { minScale: 0.87, ...LEFT }), t(dayWord(old), 28, "bold", { accentable: true, contentTransition: "numericText", ...LEFT }),
      t(dateLine(old, ctx), 15, "regular", { color: inkOf(old) === ink ? gray : inkOf(old), minScale: 0.87, ...LEFT })), undoBtn(ctx));
    const rows = (h, meta, undo = false) => List({ id: "dishes", spacing: 0 }, head(ctx, list, undo), list.map(d => row(ctx, d, h, meta)));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, design: "rounded", spacing: 32, align: "top", padding: { horizontal: 4, bottom: 4 } },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity", padding: { top: 4 } }, VStack({ align: "leading", spacing: 4, width: col }, second((old.age === null ? "Check date: " : "Oldest: ") + old.name, 15, { minScale: 0.8, ...LEFT }), t(dayWord(old), 28, "bold", { accentable: true, ...LEFT }), t(verdict(old), 15, "regular", { color: inkOf(old) === ink ? gray : inkOf(old), ...LEFT })), Spacer({ minLength: 16 }), tiles(list, col), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, rows(Math.floor((H - 68) / 5), true, true))); }
    if (f === "extraLarge") return VStack(HIGH, top(W - 40), Spacer({ minLength: 16 }), tiles(list, W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 36 - 82 - 16 - 80 - 12 - 32) / 5), true));
    return VStack(HIGH, top(W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 36 - 82 - 12 - 32) / 5), false));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = fridge(ctx).filter(attention).length; return VStack({ spacing: 2 }, Icon("fork-knife", { font: 17, style: "fill", label: "Leftovers to check" }), Text(String(n), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const list = fridge(ctx), n = list.filter(attention).length, o = list[0];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Leftovers", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(list.length ? count(n, "dish", "dishes") + " to check" : "Fridge is clear", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(o ? o.age === null ? "Check storage date" : "Oldest: day " + o.age : "", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const n = fridge(ctx).filter(attention).length; return Text(count(n, "leftover") + " to check", { lineLimit: 1, minScale: 0.6 }); },
  },
};
