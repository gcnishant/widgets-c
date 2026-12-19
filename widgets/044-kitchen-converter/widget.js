// Kitchen Converter: cups to grams and ounces for common ingredients, from a built-in table (US cup, about 237 ml).
// Grams per cup are typical kitchen values; a real cup can differ by how it is filled.
const ING = [["Flour", 120, "all-purpose"], ["Sugar", 200, "white"], ["Brown sugar", 213, "packed"], ["Powdered sugar", 113, "unsifted"], ["Butter", 227, "2 sticks a cup"], ["Milk", 245, "whole"], ["Water", 237, ""],
  ["Rolled oats", 89, "dry"], ["White rice", 185, "uncooked"], ["Honey", 340, ""], ["Cocoa powder", 84, "unsweetened"]];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Recipe card: an index card with a red rule holds the grams, on light blue.
const { ground, well, ink, gray, accent, muted, t, second, main, quiet, round, box, root } = system({ ground: P("#C0D4FE", "#152448"), well: P("#A8C4FE", "#21335E"), ink: P("#111E3B", "#ECF2FE"), gray: P("#111E3BBF", "#ECF2FEB8"), accent: P("#1B3D9C", "#ADC7FF"), muted: P("#111E3BB8", "#ECF2FE9E") });
const RED = P("#B42318", "#FF8A7A");

const FR = ["", "¼", "½", "¾"];
const cups = q => { const w = Math.floor(q / 4), r = FR[q % 4]; return (w ? w + (r ? " " + r : "") : r) + (q <= 4 ? " cup" : " cups"); };
const grams = g => (g < 10 ? Math.round(g * 10) / 10 : Math.round(g)) + " g";
const ounces = g => Math.round(g / 28.3495 * 10) / 10 + " oz";
const spoons = q => (q * 4) + " tbsp";
const now = s => { const [name, perCup, note] = ING[s.i % ING.length]; return { name, note, g: perCup * s.q / 4 }; };
// The card: a red rule on top, the grams large, ounces and spoons under them.
const card = (ctx, s, o = {}) => { const n = now(s), big = o.big ?? 34;
  return VStack({ align: "leading", spacing: 0, background: well, cornerRadius: "concentric", clip: undefined, ...o.frame },
    Rectangle({ fill: RED, height: 4, maxWidth: "infinity" }),
    VStack({ align: "leading", spacing: 4, padding: { horizontal: 12, vertical: 10 }, ...FULL, frameAlign: "leading" },
      o.head ? second(cups(s.q) + " " + n.name.toLowerCase(), 15, { minScale: 0.8 }) : null,
      t(grams(n.g), big, "bold", { accentable: true, contentTransition: "numericText", minScale: 0.7 }),
      second(ounces(n.g) + " · " + spoons(s.q), 15, { minScale: 0.8 }))); };
const amount = (s, o = {}) => HStack({ spacing: 4, height: 32, ...o },
  round("minus", "Less", "less", {}), t(cups(s.q), 15, "semibold", { width: o.vw ?? 76, textAlign: "center", minScale: 0.8, contentTransition: "numericText" }), round("plus", "More", "more", {}));
const row = (ctx, s, i, h) => { const [name, perCup] = ING[i], on = i === s.i % ING.length;
  return Button({ action: "pick", args: { i } }, HStack({ spacing: 8, height: h, maxWidth: "infinity", label: on ? "Chosen" : "Not chosen" },
    t(name, 15, on ? "bold" : "regular", { color: on ? accent : ink, ...LEFT }), t(grams(perCup * s.q / 4), 15, on ? "bold" : "regular", { color: on ? accent : ink, monospacedDigit: true }))); };
const list = (ctx, s, h, title) => List({ id: "ingredients", spacing: 0 }, Header({ height: 40, padding: { bottom: 8 } }, t(title, 17, "semibold", { minScale: 0.8, ...LEFT })), ING.map((_, i) => row(ctx, s, i, h)));
const table = (ctx, s, w) => { const n = now(s), qs = [1, 2, 4, 8];
  return box({ width: w, height: 104, spacing: 8, cornerRadius: "concentric" }, t(n.name + ", cups to grams", 15, "semibold", { minScale: 0.8 }),
    HStack({ spacing: 8 }, qs.map(q => VStack({ spacing: 4, maxWidth: "infinity" }, second(cups(q), 13), t(grams(ING[s.i % ING.length][1] * q / 4), 15, q === s.q ? "bold" : "regular", { monospacedDigit: true }))))); };

widget = {
  layout: 2,
  initialState: { i: 0, q: 4 },
  actions: {
    next(ctx) { ctx.state.i = (ctx.state.i + 1) % ING.length; },
    pick(ctx, a) { if (Number.isInteger(a?.i) && a.i >= 0 && a.i < ING.length) ctx.state.i = a.i; },
    more(ctx) { ctx.state.q = ctx.state.q >= 16 ? 1 : ctx.state.q + 1; },
    less(ctx) { ctx.state.q = ctx.state.q <= 1 ? 16 : ctx.state.q - 1; },
  },
  leftOut: { small: ["less", "pick"], medium: ["pick"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, s = ctx.state, n = now(s);
    const COL = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(COL,
      second(cups(s.q) + " " + n.name.toLowerCase(), 13, { lineLimit: 2 }), t(grams(n.g), 34, "bold", { accentable: true, contentTransition: "numericText", minScale: 0.7 }),
      Spacer({ minLength: 8 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, round("plus", "More", "more", {}), main("Next", "next", {}, { height: 36, maxWidth: "infinity" })));
    if (f === "medium") return HStack({ ...root, spacing: 16 },
      VStack({ align: "leading", spacing: 6, width: 150, maxHeight: "infinity" },
        t(n.name, 17, "semibold", { minScale: 0.7 }), second(cups(s.q), 15), Spacer({ minLength: 4 }),
        HStack({ spacing: 4, maxWidth: "infinity", margin: { leading: -4, bottom: -4 } }, round("minus", "Less", "less", {}), round("plus", "More", "more", {}), Spacer({ minLength: 4 }), quiet("Next", "next", {}))),
      card(ctx, s, { frame: FULL }));
    const top = w => VStack({ align: "leading", spacing: 12, width: w },
      card(ctx, s, { head: true, frame: { width: w, height: 112 } }),
      HStack({ spacing: 8, maxWidth: "infinity", margin: { horizontal: -4 } }, amount(s), Spacer(), quiet("Next", "next", {}, { icon: "arrow-right" })));
    const rows = rem => { const n = Math.max(1, Math.floor((rem - 40) / 36)); return Math.floor((rem - 40) / n); };
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(col), Spacer({ minLength: 12 }), table(ctx, s, col)),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, list(ctx, s, Math.floor((H - 40 - 40) / 6), "Same amount of"))); }
    const xl = f === "extraLarge", used = 112 + 12 + 32 + 16 + (xl ? 104 + 16 : 0);
    return VStack(COL, top(W - 40), Spacer({ minLength: 16 }), xl ? table(ctx, s, W - 40) : null, xl ? Spacer({ minLength: 16 }) : null,
      list(ctx, s, rows(H - 40 - used), "Same amount of"));
  },
  extraWide: ctx => widget.render(ctx),
};
