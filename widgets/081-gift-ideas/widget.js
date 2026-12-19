// Gift Ideas: a private list of gift ideas per person, from what you tell Claude, with a Got it tick for each.
// The list lives in data.json, which starts empty: {"at": "...", "people": [{"name": "...", "date": "YYYY-MM-DD" (optional), "ideas": ["..."]}]}.
// Ticks stay on the phone. Names and ideas hide on a locked iPhone when Lock Screen Widgets is off.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const PINK = P("#FFC9E1", "#FFC9E1"), WHITE = P("#FFFFFF", "#FFFFFF"), WELL = P("#571F84", "#331150");
const { t, second, muted, root: base } = system({ ground: P("#6B2AA0", "#451B69"), well: WELL, ink: WHITE, gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: PINK, muted: P("#FFFFFFBF", "#FFFFFF9E") });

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

// Every idea as a row. Open ideas come first: the person whose date is soonest leads, people with no date or a past date after them.
const keyOf = (name, idea) => name + "|" + idea;
const rowsOf = ctx => { const today = dayOf(ctx.now, ctx.timeZone), got = ctx.state.got || {};
  const out = [], seen = new Set();   // the same idea twice for one person shows once
  (ctx.state.people || []).forEach((p, pi) => { const name = String(p?.name || "").trim(), day = dayOf(p?.date, ctx.timeZone), soon = day >= today ? day : Infinity;
    if (!name) return;
    (Array.isArray(p.ideas) ? p.ideas : []).forEach((idea, ii) => { idea = String(idea || "").trim(); const k = keyOf(name, idea); if (!idea || seen.has(k)) return; seen.add(k); out.push({ name, idea, key: keyOf(name, idea), done: !!got[keyOf(name, idea)], soon, day, order: pi * 100 + ii }); }); });
  return out.sort((a, b) => a.soon - b.soon || a.order - b.order); };   // done ideas keep their place, so a tick never moves
const peopleOf = (ctx, rows) => { const map = new Map();
  for (const r of rows) { const p = map.get(r.name) || { name: r.name, n: 0, got: 0, day: r.day }; p.n++; if (r.done) p.got++; map.set(r.name, p); }
  return [...map.values()]; };

const tick = (r) => Button({ action: "got", args: { key: r.key } }, Icon(r.done ? "check-circle" : "circle", { font: 20, style: r.done ? "fill" : undefined, color: r.done ? PINK : WHITE, width: 32, height: 32, label: r.done ? "Got it" : "Not got yet" }));
const row = (ctx, rh, lines, font = 15, date = true) => r => HStack({ spacing: 8, height: rh, maxWidth: "infinity" },
  VStack({ align: "leading", spacing: 6, ...LEFT }, t(r.idea, font, "semibold", { privacy: true, color: r.done ? muted : WHITE, lineLimit: lines, strikethrough: r.done }),
    second(r.name + (date && r.soon !== Infinity ? " · " + sayDay(r.day, ctx.locale, { month: "short", day: "numeric" }) : ""), font, { privacy: true })),
  VStack({ margin: { trailing: -4 } }, tick(r)));
// small and medium show 1 idea a page: the words at the top, the button at the bottom.
const pageRow = (ctx, rh, lines, font, date) => r => VStack({ align: "leading", spacing: 4, height: rh, maxWidth: "infinity" },
  t(r.idea, font, "semibold", { privacy: true, color: r.done ? muted : WHITE, lineLimit: lines, strikethrough: r.done, ...LEFT }),
  Spacer({ minLength: 0 }),
  HStack({ spacing: 8, maxWidth: "infinity" }, second(r.name + (date && r.soon !== Infinity ? " · " + sayDay(r.day, ctx.locale, { month: "short", day: "numeric" }) : ""), font, { privacy: true, ...LEFT }),
    VStack({ margin: { trailing: -4, bottom: -4 } }, tick(r))));
const headOf = rows => { const left = rows.filter(r => !r.done).length; return left ? count(left, "idea") + " to get" : "All ideas ticked"; };
const NOTE = "Each idea shows here with who it's for, and a tick for when you've got it.";
const empty = f => f === "small" ? VStack({ spacing: 8, ...FULL }, Icon("gift", { font: 44, style: "duotone", color: WHITE, fill: PINK }), t("No gift ideas yet", 15, "semibold"))
  : f === "medium" ? HStack({ spacing: 16, ...FULL }, Icon("gift", { font: 64, style: "duotone", color: WHITE, fill: PINK }), VStack({ align: "leading", spacing: 6, ...LEFT }, t("No gift ideas yet", 20, "bold"), second(NOTE, 15, { lineLimit: 3 })))
  : VStack({ spacing: 16, ...FULL }, Icon("gift", { font: 100, style: "duotone", color: WHITE, fill: PINK }), t("No gift ideas yet", 28, "bold"), second(NOTE, 15, { lineLimit: 3, textAlign: "center", maxWidth: 280 }));
const chipsOf = (ctx, people, w, narrow) => VStack({ align: "leading", spacing: 8, width: w, ...(narrow ? { maxHeight: "infinity", frameAlign: "top" } : {}) },
  t(count(people.length, "person", "people"), narrow ? 15 : 17, "semibold"),
  people.slice(0, narrow ? 2 : 6).map(p => narrow ? VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, t(p.name, 15, "semibold", { privacy: true, color: PINK }), second(p.got + " of " + p.n + " got", 13))
    : HStack({ spacing: 8, height: 28, maxWidth: "infinity" }, t(p.name, 15, "semibold", { privacy: true, color: PINK, ...LEFT }), second(p.got + " of " + count(p.n, "idea") + " got", 15, { fixedSize: true }))));

widget = {
  layout: 2,
  initialState: { people: [], got: {} },
  refreshMinutes: 60,
  async load(ctx) { const d = storage.get("data", null); ctx.state.people = Array.isArray(d?.people) ? d.people : []; },
  actions: {
    got(ctx, args) { const k = String(args?.key || ""); ctx.state.got ||= {}; if (!k) return; if (ctx.state.got[k]) delete ctx.state.got[k]; else ctx.state.got[k] = true;
      const live = new Set(rowsOf({ ...ctx, state: { ...ctx.state, got: {} } }).map(r => r.key)); for (const x of Object.keys(ctx.state.got)) if (!live.has(x)) delete ctx.state.got[x]; },
  },
  render(ctx) {
    const f = ctx.family, rows = rowsOf(ctx), people = peopleOf(ctx, rows);
    const list = (rh, lines, title = headOf(rows), font, date) => List({ id: "gifts", spacing: 0 }, Header({ height: 32 }, t(title, f === "small" ? 15 : 17, "semibold", { ...LEFT, minScale: 0.8 })), rows.map((f === "small" || f === "medium" ? pageRow : row)(ctx, rh, lines, font, date)));
    if (!rows.length) return VStack({ ...base }, empty(f));
    const page = ctx.height - 40 - 32;
    if (f === "small") return VStack({ ...base }, list(page, 3, "Gifts", 13, false));
    if (f === "medium") return VStack({ ...base }, list(page, 2, headOf(rows) + " · " + count(people.length, "person", "people"), 15, true));
    if (f === "extraWide")
      return HStack({ ...base, align: "top", spacing: 32 }, VStack({ width: 335, maxHeight: "infinity" }, chipsOf(ctx, people, 335), Spacer({ minLength: 0 })), VStack({ width: 335, maxHeight: "infinity" }, list(page / 4, 2)));
    if (f === "extraLarge") { const top = 26 + 36 * Math.min(6, people.length), room = page - top - 16;
      return VStack({ ...base, spacing: 16 }, chipsOf(ctx, people, ctx.width - 40), list(room / Math.max(3, Math.floor(room / 64)), 2)); }
    return VStack({ ...base }, list(page / 4, 2));
  },
  extraWide: ctx => widget.render(ctx),
};
