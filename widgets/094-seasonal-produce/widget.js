// Seasonal Produce: fruit and vegetables in season by month in the US Northeast.
// The month table is built in. It keeps only crops that public harvest calendars from Penn State Extension,
// the Maine Federation of Farmers' Markets, GrowNYC and SEMAP (Massachusetts) broadly agree on.
// "From storage" marks the winter and spring months in which those guides say a crop is sold from cold storage.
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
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

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, main, quiet, round, root, ink, accent, muted } = system({ ground: P("#99EBAA", "#042F12"), well: P("#7CDD93", "#0D401E"), ink: P("#04270F", "#E7F7E9"), gray: P("#04270FBF", "#E7F7E9B8"), accent: P("#005725", "#86DF9A"), muted: P("#04270FB8", "#E7F7E99E") });
const REGION = "US Northeast";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// [name, f = fruit or v = vegetable, months from the field, months from storage]
const CROPS = [
  ["Strawberries", "f", [6, 7]], ["Cherries", "f", [6, 7]], ["Blueberries", "f", [7, 8, 9]], ["Raspberries", "f", [7, 8, 9, 10]],
  ["Peaches", "f", [7, 8, 9]], ["Plums", "f", [8, 9]], ["Cantaloupe", "f", [8, 9]], ["Watermelon", "f", [8, 9]], ["Pears", "f", [9, 10]],
  ["Grapes", "f", [9, 10]], ["Apples", "f", [8, 9, 10], [11, 12, 1, 2, 3, 4, 5]], ["Cranberries", "f", [10, 11], [12]],
  ["Asparagus", "v", [5, 6]], ["Rhubarb", "v", [5, 6]], ["Peas", "v", [6, 7]], ["Spinach", "v", [5, 6, 9, 10]], ["Radishes", "v", [5, 6, 7, 8, 9, 10]],
  ["Scallions", "v", [5, 6, 7, 8, 9, 10]], ["Lettuce", "v", [6, 7, 8, 9, 10]], ["Kale", "v", [6, 7, 8, 9, 10, 11]], ["Swiss chard", "v", [6, 7, 8, 9, 10]],
  ["Broccoli", "v", [7, 8, 9, 10]], ["Green beans", "v", [7, 8, 9]], ["Summer squash", "v", [7, 8, 9]], ["Cucumbers", "v", [7, 8, 9]], ["Sweet corn", "v", [7, 8, 9]],
  ["Tomatoes", "v", [7, 8, 9, 10]], ["Peppers", "v", [8, 9, 10]], ["Eggplant", "v", [8, 9, 10]], ["Celery", "v", [8, 9, 10]], ["Cauliflower", "v", [8, 9, 10, 11]],
  ["Cabbage", "v", [7, 8, 9, 10, 11], [12, 1, 2, 3]], ["Carrots", "v", [7, 8, 9, 10, 11], [12, 1, 2, 3, 4]], ["Beets", "v", [7, 8, 9, 10, 11], [12, 1, 2, 3, 4]],
  ["Potatoes", "v", [7, 8, 9, 10], [11, 12, 1, 2, 3, 4]], ["Onions", "v", [8, 9, 10], [11, 12, 1, 2, 3, 4]], ["Garlic", "v", [7, 8, 9, 10], [11, 12, 1, 2]],
  ["Winter squash", "v", [9, 10, 11], [12, 1, 2, 3]], ["Pumpkins", "v", [9, 10]], ["Brussels sprouts", "v", [10, 11, 12]], ["Leeks", "v", [10, 11, 12]],
  ["Parsnips", "v", [10, 11, 12]], ["Rutabaga", "v", [11, 12], [1, 2]], ["Sweet potatoes", "v", [10, 11], [12, 1, 2]],
];
const wrap = m => (m + 23) % 12 + 1;   // 0 is December, 13 is January
const has = (c, m) => c[2].includes(m) || (c[3] || []).includes(m);
const rank = c => (c.isNew ? 0 : c.last ? 1 : c.stored ? 3 : 2);
const cropsIn = m => CROPS.filter(c => has(c, m)).map(c => ({ name: c[0], fruit: c[1] === "f", stored: (c[3] || []).includes(m), isNew: !has(c, wrap(m - 1)), last: !has(c, wrap(m + 1)) }))
  .sort((a, b) => (a.fruit === b.fruit ? 0 : a.fruit ? -1 : 1) || rank(a) - rank(b) || a.name.localeCompare(b.name));
const COUNTS = MONTHS.map((_, i) => cropsIn(i + 1).length), MOST = Math.max(...COUNTS);
const tag = c => (c.stored ? (c.last ? "Last of storage" : "From storage") : c.last ? "Last month" : c.isNew ? "New" : "");
const nowOf = ctx => { const p = partsOf(dayOf(ctx.now, ctx.timeZone)); return { month: p.month, key: p.year * 12 + p.month }; };
const viewOf = ctx => { const n = nowOf(ctx), v = (ctx.state.view || {})[ctx.family]; return v && v.key === n.key ? v.month : n.month; };

widget = {
  layout: 2,
  initialState: { view: {} }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // a new month starts at midnight
  actions: {
    move(ctx, args) { const n = nowOf(ctx); ctx.state.view = { ...(ctx.state.view || {}), [ctx.family]: { month: wrap(viewOf(ctx) + (args?.by ?? 1)), key: n.key } }; },
    today(ctx) { const v = { ...(ctx.state.view || {}) }; delete v[ctx.family]; ctx.state.view = v; },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, m = viewOf(ctx), cur = nowOf(ctx).month, list = cropsIn(m), name = MONTHS[m - 1];
    const fresh = list.filter(c => c.isNew).length, isNow = m === cur, col = { ...root, align: "leading", spacing: 0 };
    const kind = c => Icon(c.fruit ? "orange" : "carrot", { font: 17, style: "fill", color: accent, label: c.fruit ? "Fruit" : "Vegetable" });
    const say = c => tag(c) || (c.fruit ? "Fruit" : "Vegetable");
    const back = (icon, o) => round("arrow-counter-clockwise", "Back to this month", "today", undefined, { hidden: isNow, ...o });
    const arrows = HStack({ spacing: 8 }, round("caret-left", "Previous month", "move", { by: -1 }), round("caret-right", "Next month", "move", { by: 1 }));
    const crops = (head, rows) => List({ id: "crops", spacing: 0 }, Header({ height: 32 }, head), rows);
    if (f === "small") {
      const rh = H - 116;
      return VStack({ ...col, spacing: 8 }, crops(t("In " + name.slice(0, 3), 15, "semibold", { ...LEFT, minScale: 0.8 }), list.map(c => VStack({ align: "leading", spacing: 4, height: rh, ...LEFT, frameAlign: "topLeading" }, t(c.name, 13, "semibold"), second(say(c), 13)))),
        HStack({ spacing: 8 }, main("Next", "move", { by: 1 }, { height: 36, maxWidth: "infinity" }), back()));
    }
    if (f === "medium") {
      const rh = (H - 64) / 2;
      return HStack({ ...root, spacing: 14, align: "top" },
        VStack({ align: "leading", spacing: 0, width: 116, maxHeight: "infinity" }, second(REGION, 15), t(name, 20, "bold", { height: 26, accentable: true }), second(list.length + " in season", 15, { padding: { top: 6 } }), Spacer(), HStack({ spacing: 8, margin: { leading: -4, bottom: -4 } }, arrows, back())),
        List({ id: "crops", spacing: 0 }, list.map(c => VStack({ align: "leading", spacing: 4, height: rh, ...LEFT }, t(c.name, 13, "semibold"), second(say(c), 13)))));
    }
    const wide = f === "extraWide", xl = f === "extraLarge", CH = H - 40, cw = wide ? (W - 40 - 32) / 2 : W - 40;
    const top = HStack({ align: "top", spacing: 12, height: 72 },
      VStack({ align: "leading", spacing: 2, ...LEFT }, second(REGION, 15), t(name, name.length > 7 ? 28 : 34, "bold", { accentable: true })),
      VStack({ align: "trailing", spacing: 8, margin: { top: -4, trailing: -4 } }, arrows, quiet("This month", "today", undefined, { font: 13, hidden: isNow })));
    const strip = h => { const bw = Math.floor((cw - 66) / 12);
      return VStack({ align: "leading", spacing: 6 }, second("Crops in season, month by month", 13),
        HStack({ spacing: 6, align: "bottom", height: h, label: "Crops in season each month. " + name + " has " + list.length + ". " + MONTHS[COUNTS.indexOf(MOST)] + " has the most, " + MOST }, COUNTS.map((n, i) => VStack({ spacing: 0, width: bw, height: h }, Spacer({ minLength: 0 }), Capsule({ fill: i + 1 === m ? accent : { color: ink, opacity: 0.22 }, width: bw, height: Math.max(6, n / MOST * h) })))),
        HStack({ spacing: 6 }, MONTHS.map((x, i) => t(x[0], 13, i + 1 === cur ? "bold" : "regular", { width: bw, textAlign: "center", color: i + 1 === m ? ink : muted })))); };
    const head = t(list.length + " in season" + (fresh ? ", " + fresh + " new" : ""), 17, "semibold", { ...LEFT, minScale: 0.8 });
    const rowsFor = room => { const n = Math.min(7, Math.max(1, Math.floor(room / 34))), rh = room / n;
      return list.map(c => HStack({ spacing: 10, height: rh, ...LEFT }, kind(c), t(c.name, 15, "semibold", LEFT), tag(c) ? t(tag(c), 15, c.isNew ? "semibold" : "regular", { color: c.isNew ? accent : muted }) : null)); };
    if (wide) return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 16, width: cw, maxHeight: "infinity" }, top, strip(CH - 72 - 16 - 56)), crops(head, rowsFor(CH - 32)));
    if (xl) return VStack(col, top, Spacer({ minLength: 16, maxHeight: 16 }), strip(80), Spacer({ minLength: 16, maxHeight: 16 }), crops(head, rowsFor(CH - 72 - 16 - 124 - 16 - 32)));
    return VStack(col, top, Spacer({ minLength: 12, maxHeight: 12 }), crops(head, rowsFor(CH - 72 - 12 - 32)));
  },
};
