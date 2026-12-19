// Keep in Touch: days since you last talked to the people you pick, from what you tell Claude in chat (data.json). "Talked" sets today, on this widget only. Names are hidden on a locked iPhone when Lock Screen widgets are off.
// data.json: {"at": time, "people": [{"name": "Mom", "last": "YYYY-MM-DD", "every": 14}]}. "every" is how often you'd like to talk, in days.
const EVERY = 14; // when "every" is missing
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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Contact cards on light sky: each person is led by a card with the days since you talked, deep blue once it is time to reach out.
const { ground, well, ink, gray, accent, muted, t, second, main, round, box, root } = system({ ground: P("#A5DDFE", "#012A3E"), well: P("#7DCFFE", "#003A54"), ink: P("#012333", "#E5F4FE"), gray: P("#012333BF", "#E5F4FEB8"), accent: P("#024E6E", "#85D2FE"), muted: P("#012333B8", "#E5F4FE9E") });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const people = ctx => { const d0 = todayOf(ctx), mine = ctx.state.talked ?? {};
  return (ctx.state.people ?? []).map(p => { const last = Math.max(dayOf(p.last, "UTC") || -1e6, mine[p.name] ?? -1e6), since = last < -1e5 ? null : Math.max(0, d0 - last);
    return { ...p, since, due: since == null || since >= p.every, ratio: since == null ? 99 : since / p.every }; })
    .sort((a, b) => b.ratio - a.ratio || a.name.localeCompare(b.name)); };
const dueCount = ctx => people(ctx).filter(p => p.due).length;
const sinceWord = p => (p.since == null ? "No date" : p.since === 0 ? "Today" : count(p.since, "day"));
const meta = p => (p.since == null ? "Every " + count(p.every, "day") : p.due ? "Time to reach out" : "Due in " + count(p.every - p.since, "day"));
// The card: the days since you talked. Due ones are solid deep blue with a mark.
const card = p => HStack({ spacing: 4, width: 96, height: 32, background: p.due ? accent : well, cornerRadius: 8, label: p.due ? "Due" : "Not due yet" },
  p.due ? Icon("chat", { font: 17, style: "fill", color: ground }) : null,
  Text(sinceWord(p), { font: 13, weight: "bold", color: p.due ? ground : ink, lineLimit: 1, monospacedDigit: true }));
const row = (ctx, p, h, line) => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, card(p),
  VStack({ align: "leading", spacing: 4, ...LEFT }, t(p.name, 13, "semibold", { lineLimit: 2, privacy: true, ...LEFT }), line ? t(meta(p), 13, "regular", { color: p.due ? accent : gray, ...LEFT }) : null),
  round("circle", "Talked today", "talked", { name: p.name }, { color: ink, font: 20, width: 36, height: 36 }));
const undoBtn = ctx => round("arrow-bend-up-left", "Undo Talked", "undo", {}, { hidden: !(ctx.state.undo ?? []).length });
const head = (ctx, list, undo = true) => Header({ height: 32 }, t(list.length ? count(dueCount(ctx), "person", "people") + " to reach" : "Keep in touch", 17, "semibold", { minScale: 0.8, ...LEFT }), undo ? undoBtn(ctx) : null);
const KINDS = [["users", "Family"], ["heart", "Close friends"], ["phone", "Old friends"], ["briefcase", "Mentors"], ["house", "Neighbors"], ["airplane", "Far away"], ["star", "Anyone"]];
const empty = (ctx, n, w) => VStack({ align: "leading", spacing: 8, width: w }, HStack({ height: 32, maxWidth: "infinity" }, t("No one yet", 28, "bold", { accentable: true, ...LEFT }), undoBtn(ctx)),
  n ? second("Tell Claude who to keep in touch with", 15, { lineLimit: 2, ...LEFT }) : HStack({ spacing: 12, height: 36 }, card({ since: 0, due: false }), second("Tell Claude who to keep in touch with", 13, { lineLimit: 2, ...LEFT })),
  n ? VStack({ align: "leading", spacing: 8, padding: { top: 8 } }, KINDS.slice(0, Math.min(n, 4)).map(([icon, word]) => HStack({ spacing: 12, height: 32 }, Icon(icon, { font: 17, style: "duotone", color: ink, fill: accent, width: 32 }), t(word, 15, "regular", { color: gray })))) : null,
  n > 4 ? box({ width: w, spacing: 8, cornerRadius: "concentric" }, t("How the cards read", 15, "semibold"),
    [[{ since: 3, due: false }, "Talked 3 days ago, not due yet"], [{ since: 16, due: true }, "Past how often you'd like to talk"]].map(([p, words]) => HStack({ spacing: 12, height: 36 }, card(p), t(words, 13, "regular", { color: gray, lineLimit: 2, ...LEFT })))) : null);
// Extra large: who is due now, due this week, or later.
const tiles = (list, w) => { const now = list.filter(p => p.due).length, week = list.filter(p => !p.due && p.every - p.since <= 7).length;
  return HStack({ spacing: 8, width: w }, [[now, "Due now", accent], [week, "This week", ink], [list.length - now - week, "Later", ink]].map(([n, word, c]) =>
    box({ maxWidth: "infinity", height: 80, spacing: 2, cornerRadius: 12 }, t(String(n), 28, "bold", { color: c }), t(word, 13, "regular", { color: gray })))); };

widget = {
  layout: 2,
  initialState: { people: [], talked: {}, undo: [] },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), list = Array.isArray(d?.people) ? d.people : [];
    ctx.state.people = list.filter(p => p && typeof p.name === "string" && p.name.trim()).slice(0, 30)
      .map(p => ({ name: p.name.trim().slice(0, 40), last: typeof p.last === "string" ? p.last.slice(0, 10) : "", every: Number.isFinite(+p.every) && +p.every >= 1 ? Math.min(365, Math.round(+p.every)) : EVERY }));
    const names = new Set(ctx.state.people.map(p => p.name));
    ctx.state.talked = Object.fromEntries(Object.entries(ctx.state.talked ?? {}).filter(([k]) => names.has(k)));
    ctx.state.undo = (ctx.state.undo ?? []).filter(u => names.has(u.name));
  },
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    talked(ctx, a) { if (!a?.name) return; const d0 = todayOf(ctx), m = { ...(ctx.state.talked ?? {}) }; if (m[a.name] === d0) return;
      ctx.state.undo = [...(ctx.state.undo ?? []), { name: a.name, prev: m[a.name] ?? null }].slice(-20); m[a.name] = d0; ctx.state.talked = m; },
    undo(ctx) { const u = [...(ctx.state.undo ?? [])], x = u.pop(); if (x) { const m = { ...(ctx.state.talked ?? {}) }; if (x.prev == null) delete m[x.name]; else m[x.name] = x.prev; ctx.state.talked = m; } ctx.state.undo = u; },
    async refresh(ctx) { await widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, list = people(ctx), first = list[0];
    const COL = { ...root, align: "leading", spacing: 0 }, HIGH = { ...COL, padding: { horizontal: 4, bottom: 4 } };
    if (f === "small") {
      if (!first) return VStack({ ...COL, padding: { horizontal: 4, top: 4 } }, t("Keep in touch", 15, "semibold", { height: 32, minScale: 0.8, ...LEFT }), Spacer({ minLength: 4 }), t("No one yet", 17, "bold", LEFT), Spacer({ minLength: 8 }),
        HStack({ spacing: 8 }, undoBtn(ctx), main("Reload", "refresh", {}, { height: 36, maxWidth: "infinity", padding: { horizontal: 8 } })));
      return VStack({ ...COL, padding: { horizontal: 4, top: 4 } }, List({ id: "people", spacing: 0 },
        list.map(p => VStack({ align: "leading", spacing: 0, height: H - 60, maxWidth: "infinity" },
          VStack({ align: "leading", spacing: 2, ...LEFT }, t(sinceWord(p) + (p.due ? " · due" : ""), 15, "semibold", { color: p.due ? accent : ink, minScale: 0.8, ...LEFT }), t(p.name, 13, "regular", { color: gray, lineLimit: 2, privacy: true, ...LEFT })),
          Spacer({ minLength: 8 }),
          HStack({ spacing: 8 }, undoBtn(ctx), main("Talked", "talked", { name: p.name }, { height: 36, maxWidth: "infinity", padding: { horizontal: 8 } }))))));
    }
    if (!first) return VStack(HIGH, empty(ctx, f === "medium" ? 0 : f === "extraLarge" ? 7 : 4, W - 40), Spacer({ minLength: 12 }), main("Reload", "refresh", {}, { icon: "arrow-clockwise", maxWidth: "infinity" }));
    if (f === "medium") return VStack(HIGH, List({ id: "people", spacing: 0 }, head(ctx, list), list.map(p => row(ctx, p, (H - 68) / 2, false))));
    const top = w => HStack({ spacing: 8, width: w, height: 82, align: "top" }, VStack({ align: "leading", spacing: 4, padding: { top: 4 }, ...LEFT },
      second(first.due ? "Time to reach out" : "Longest since you talked", 15, { minScale: 0.87, ...LEFT }), t(first.name, 28, "bold", { privacy: true, accentable: true, minScale: 0.7, ...LEFT }),
      second(first.since == null ? "No date yet" : sinceWord(first) + " since you talked, every " + first.every, 15, { minScale: 0.87, ...LEFT })), undoBtn(ctx));
    const rows = (h, line, undo = false) => List({ id: "people", spacing: 0 }, head(ctx, list, undo), list.map(p => row(ctx, p, h, line)));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top", padding: { horizontal: 4, bottom: 4 } },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity", padding: { top: 4 } }, VStack({ align: "leading", spacing: 4, width: col }, second(first.due ? "Time to reach out" : "Longest since you talked", 15, LEFT), t(first.name, 28, "bold", { privacy: true, accentable: true, minScale: 0.7, ...LEFT }), second(sinceWord(first), 15, LEFT)), Spacer({ minLength: 16 }), tiles(list, col), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, rows(Math.floor((H - 68) / 5), true, true))); }
    if (f === "extraLarge") return VStack(HIGH, top(W - 40), Spacer({ minLength: 16 }), tiles(list, W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 36 - 82 - 16 - 80 - 12 - 32) / 5), true));
    return VStack(HIGH, top(W - 40), Spacer({ minLength: 12 }), rows(Math.floor((H - 36 - 82 - 12 - 32) / 5), false));
  },
  extraWide: ctx => widget.render(ctx),
  // No names here: only how many people are due.
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon("chat", { font: 17, style: "fill", label: "People to reach out to" }), Text(String(dueCount(ctx)), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Keep in touch", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(count(dueCount(ctx), "person", "people") + " to reach", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(count((ctx.state.people ?? []).length, "person", "people") + " in all", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text(count(dueCount(ctx), "person", "people") + " to reach out to", { lineLimit: 1, minScale: 0.6 }),
  },
};
