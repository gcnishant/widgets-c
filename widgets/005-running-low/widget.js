// Running Low: tap a kitchen staple when it runs low, and the widget keeps the buy list.
// To change the staples, ask Claude to edit STAPLES.
const STAPLES = ["Milk", "Eggs", "Bread", "Butter", "Rice", "Pasta", "Coffee", "Tea", "Oil", "Soy sauce", "Salt", "Sugar"];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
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

const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const ON_INK = { light: "#FFFFFF", dark: "#2B100B" };
const S = system({ ground: { light: "#FFE4DC", dark: "#2B100B" }, well: { light: "#FFFFFF", dark: "#55241A" }, ink: { light: "#3B0D05", dark: "#FFEDE7" }, gray: { light: "#3B0D05BF", dark: "#FFEDE7B8" }, muted: { light: "#3B0D059E", dark: "#FFEDE79E" }, accent: { light: "#C2321B", dark: "#FF8A6B" } });
const { t, second, quiet, hero } = S;
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

const lowOf = ctx => STAPLES.filter(n => ctx.state.low[n]);
const listText = names => names.map((n, i) => (i ? n.toLowerCase() : n)).join(", ");
const fitList = (names, max) => { let k = names.length; while (k > 1 && listText(names.slice(0, k)).length + (k < names.length ? 10 : 0) > max) k--; return listText(names.slice(0, k)) + (k < names.length ? " + " + (names.length - k) + " more" : ""); };
const chunk = (a, k) => Array.from({ length: Math.ceil(a.length / k) }, (_, i) => a.slice(i * k, i * k + k));

widget = {
  layout: 2,
  initialState: { low: {}, last: null },
  leftOut: { small: ["clear", "restore", "bought"], medium: ["clear", "restore", "bought"], large: ["bought"] },
  actions: {
    toggle(ctx, a) { const low = { ...ctx.state.low }; if (low[a.name]) delete low[a.name]; else low[a.name] = ctx.now; ctx.state.low = low; ctx.state.last = null; },
    clear(ctx) { ctx.state.last = ctx.state.low; ctx.state.low = {}; },
    bought(ctx, a) { const low = { ...ctx.state.low }; delete low[a.name]; ctx.state.low = low; ctx.state.last = null; },
    restore(ctx) { ctx.state.low = ctx.state.last || {}; ctx.state.last = null; },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, low = lowOf(ctx), n = low.length, last = ctx.state.last;
    const count = n + " to buy";
    const tile = (name, w, h, label = w < 70 && name === "Soy sauce" ? "Soy" : name) => { const on = !!ctx.state.low[name];
      return Button({ action: "toggle", args: { name } }, ZStack({ align: "topTrailing", width: w, height: h, background: on ? S.accent : S.well, cornerRadius: 10 },
        t(label, 13, "semibold", { color: on ? ON_INK : S.ink, lineLimit: 2, ...FULL, frameAlign: "bottomLeading", padding: { horizontal: 6, vertical: 3 } }),
        Circle({ fill: ON_INK, width: 8, height: 8, offset: { x: -8, y: 8 }, hidden: !on, label: "Low, " + name }))); };
    const shelf = (names, w, h) => HStack({ spacing: 8, height: h, maxWidth: "infinity", frameAlign: "leading" }, names.map(nm => tile(nm, w, h - 8)));
    const tidy = n ? quiet("Clear all", "clear") : quiet("Undo", "restore", undefined, { icon: "arrow-bend-up-left", hidden: !last });
    const root = { ...S.root, align: "leading", spacing: 0 };

    if (f === "small" || f === "medium") {
      const per = f === "small" ? 2 : 3, w = (W - 38 - 8 * (per - 1)) / per, rowH = (H - 68) / 2;
      return VStack({ ...root, margin: { horizontal: -1, bottom: -4 } }, List({ id: "shelf", spacing: 0 },
        Header({ height: 32, padding: { horizontal: 4 } }, t(f === "small" ? (n ? count : "Stocked") : (n ? count : "All stocked"), 17, "semibold", { color: n ? S.accent : S.ink, ...LEFT, minScale: 0.8 })),
        chunk(STAPLES, per).map(r => shelf(r, w, rowH))));
    }

    const wide = f === "extraWide", xl = f === "extraLarge";
    const top = (withNames) => HStack({ align: "top", spacing: 8, maxWidth: "infinity" },
      VStack({ align: "leading", spacing: 6, ...LEFT },
        hero("Running low", n ? count : "All stocked", 34, { color: n ? S.accent : S.ink }),
        withNames ? second(n ? fitList(low, 30) : "Nothing on the list", 15, { ...LEFT }) : null),
      Group({ margin: { trailing: -4 } }, tidy));
    // The staples, 3 to a row. Up to 4 rows fill the space; more go on pages (3 rows in extra large), with the page arrows under them.
    const rowsOf = Math.max(1, Math.ceil(STAPLES.length / 3));
    const grid = (w, gh, shown = 4) => { const tw = (w - 16) / 3;
      if (rowsOf <= 4) { const rh = (gh - 8 * (rowsOf - 1)) / rowsOf;
        return VStack({ spacing: 8, width: w, height: gh, margin: { horizontal: -1 } }, chunk(STAPLES, 3).map(r => HStack({ spacing: 8, maxWidth: "infinity", frameAlign: "leading" }, r.map(nm => tile(nm, tw, rh))))); }
      const ph = Math.floor((gh - 24) / shown);
      return VStack({ spacing: 0, width: w, height: gh, margin: { horizontal: -1 } }, List({ id: "staples", spacing: 0 }, chunk(STAPLES, 3).map(r => shelf(r, tw, ph)))); };
    const buyRow = name => HStack({ spacing: 8, height: 40, maxWidth: "infinity" },
      HStack({ spacing: 6, ...LEFT }, t(name, 15, "semibold", { fixedSize: true }), second("since " + sayDay(dayOf(ctx.state.low[name], ctx.timeZone), ctx.locale, { month: "short", day: "numeric" }), 13, { fixedSize: true })),
      Button({ action: "bought", args: { name }, label: "Bought, " + name }, t("Bought", 13, "semibold", { height: 32, padding: { horizontal: 12 }, clip: "capsule", border: { color: { color: S.ink, opacity: 0.2 }, width: 1 } })));
    const buyList = () => n
      ? List({ id: "buy", spacing: 0 }, Header({ height: 32 }, t("Shopping list", 17, "semibold", { ...LEFT, minScale: 0.8 })), low.map(buyRow))
      : VStack({ spacing: 8, ...FULL }, Icon("shopping-cart", { style: "duotone", font: 34, color: S.ink, fill: S.accent }), second("Nothing to buy", 15));

    if (wide) { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, align: "top", spacing: 32 },
        VStack({ align: "leading", spacing: 16, width: col, maxHeight: "infinity" }, top(false), buyList()),
        grid(col + 2, H - 40)); }
    if (xl) return VStack({ ...root, spacing: 16 }, top(false), grid(W - 38, rowsOf > 4 ? 3 * 56 + 24 : rowsOf * 48 + (rowsOf - 1) * 8, 3), buyList());
    return VStack({ ...root, spacing: 16 }, top(true), grid(W - 38, H - 40 - 85 - 16));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("shopping-cart", { font: 17, label: "To buy" }), Text(String(lowOf(ctx).length), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const low = lowOf(ctx);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Running low", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(low.length ? low.length + " to buy" : "Nothing to buy", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(low.length ? fitList(low, 15) : "All stocked", { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => { const n = lowOf(ctx).length; return Text(n ? "Running low: " + n + " to buy" : "Running low: none"); },
  },
};
