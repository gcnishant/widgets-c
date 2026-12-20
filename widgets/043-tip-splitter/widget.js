// Tip Splitter: each person's share of a bill with the tip. Bill, tip and people are set by taps. The widget makes no web requests.
const CURRENCY = "USD";          // your currency code
const TIPS = [15, 18, 20, 25];   // tip choices in percent
const MAX_PEOPLE = 12;

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Place settings: a table of 12 places, one plate for each person, on light blue.
const { ground, well, ink, gray, accent, t, second, main, quiet, round, hero, box, root } = system({ ground: P("#C0D4FE", "#152448"), well: P("#A8C4FE", "#21335E"), ink: P("#111E3B", "#ECF2FE"), gray: P("#111E3BBF", "#ECF2FEB8"), accent: P("#1B3D9C", "#ADC7FF"), muted: P("#111E3BB8", "#ECF2FE9E") });

const NF = new Map();
const money = (ctx, n, whole) => { const k = ctx.locale + whole; if (!NF.has(k)) NF.set(k, new Intl.NumberFormat(ctx.locale, { style: "currency", currency: CURRENCY, ...(whole ? { maximumFractionDigits: 0, minimumFractionDigits: 0 } : {}) })); return NF.get(k).format(n); };
const split = (s, tip = s.tip) => { const tipAmt = Math.round(s.bill * tip) / 100, total = s.bill + tipAmt; return { tipAmt, total, each: Math.ceil(total * 100 / s.people - 1e-9) / 100 }; };
const people = n => n + (n === 1 ? " person" : " people");
// The plates: 12 places, the taken ones in the accent.
const plates = (s, w, columns) => Dots({ data: Array.from({ length: MAX_PEOPLE }, (_, i) => (i < s.people ? 1 : 0)), columns, gap: 0.35, color: accent, empty: well, shape: "circle", width: w, label: people(s.people) + " at the table" });
const stepper = (label, value, action, step, lo, hi, o = {}) => HStack({ spacing: 4, height: 32, maxWidth: "infinity", frameAlign: "leading" },
  second(label, 15, { width: 58 }), t(value, 15, "semibold", { monospacedDigit: true, minScale: 0.8, contentTransition: "numericText", ...LEFT }),
  o.big ? quiet("−" + o.big, action, { by: -o.big }, { font: 13, hidden: lo }) : null,
  round("minus", "Less " + label.toLowerCase(), action, { by: -step }, { hidden: lo }),
  round("plus", "More " + label.toLowerCase(), action, { by: step }, { hidden: hi }),
  o.big ? quiet("+" + o.big, action, { by: o.big }, { font: 13, hidden: hi }) : null);
const tipChips = (s, w) => HStack({ spacing: 8, width: w }, TIPS.map(p => Button({ action: "tip", args: { pct: p } },
  t(p + "%", 15, "semibold", { color: p === s.tip ? ground : ink, height: 36, maxWidth: "infinity", background: p === s.tip ? ink : well, cornerRadius: 10, border: p === s.tip ? { color: accent, width: 2 } : undefined, label: p + "% tip" + (p === s.tip ? ", chosen" : "") }))));
const controls = (ctx, s, full) => VStack({ align: "leading", spacing: 8, maxWidth: "infinity" },
  stepper("Bill", money(ctx, s.bill, true), "bill", full ? 1 : 5, s.bill <= 1, s.bill >= 5000, full ? { big: 10 } : {}),
  full ? HStack({ spacing: 4, height: 36, maxWidth: "infinity", frameAlign: "leading" }, second("Tip", 15, { width: 58 }), tipChips(s)) : stepper("Tip", s.tip + "%", "tipStep", 1, TIPS.indexOf(s.tip) <= 0, TIPS.indexOf(s.tip) >= TIPS.length - 1),
  stepper("People", String(s.people), "people", 1, s.people <= 1, s.people >= MAX_PEOPLE));
const others = (ctx, s, w, o = {}) => box({ width: w, spacing: 4, cornerRadius: "concentric", ...o }, t("At other tips", 15, "semibold"),
  TIPS.map(p => { const c = split(s, p); return HStack({ spacing: 8, height: 26 }, t(p + "%", 13, p === s.tip ? "bold" : "regular", { width: 40 }), second("Tip " + money(ctx, c.tipAmt), 13, LEFT), t(money(ctx, c.each) + " each", 13, p === s.tip ? "bold" : "regular", { monospacedDigit: true })); }));

widget = {
  layout: 2,
  initialState: { bill: 60, tip: 20, people: 2 },
  actions: {
    bill(ctx, a) { ctx.state.bill = Math.max(1, Math.min(5000, ctx.state.bill + (a?.by ?? 1))); },
    tip(ctx, a) { if (TIPS.includes(a?.pct)) ctx.state.tip = a.pct; },
    tipStep(ctx, a) { const i = Math.max(0, TIPS.indexOf(ctx.state.tip)); ctx.state.tip = TIPS[Math.max(0, Math.min(TIPS.length - 1, i + (a?.by ?? 1)))]; },
    people(ctx, a) { ctx.state.people = Math.max(1, Math.min(MAX_PEOPLE, ctx.state.people + (a?.by ?? 1))); },
  },
  leftOut: { small: ["bill", "tip", "tipStep"], medium: ["tip"], large: ["tipStep"], extraLarge: ["tipStep"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, s = ctx.state, c = split(s), each = money(ctx, c.each);
    const sum = money(ctx, s.bill, true) + " + " + s.tip + "% tip = " + money(ctx, c.total);
    const COL = { ...root, design: "rounded", align: "leading", spacing: 0 };
    if (f === "small") return VStack(COL,
      second("Each of " + s.people, 15), t(each, 28, "bold", { accentable: true, minScale: 0.7, contentTransition: "numericText" }),
      second(money(ctx, c.total) + " with tip", 13, { minScale: 0.8, padding: { top: 2 } }), Spacer({ minLength: 8 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, round("minus", "Fewer people", "people", { by: -1 }, { hidden: s.people <= 1 }),
        main("Person", "people", { by: 1 }, { height: 36, maxWidth: "infinity", padding: { horizontal: 8 }, label: "Add a person", hidden: s.people >= MAX_PEOPLE })));
    if (f === "medium") return HStack({ ...root, design: "rounded", spacing: 16, align: "center" },
      VStack({ align: "leading", spacing: 0, width: 116, maxHeight: "infinity" }, hero("Each of " + s.people, each, 28, { minScale: 0.6 }),
        second("Total " + money(ctx, c.total), 15, { minScale: 0.7, padding: { top: 4 } }), Spacer({ minLength: 8 }), plates(s, 104, 6)),
      VStack({ spacing: 0, maxWidth: "infinity", margin: { trailing: -4 } }, controls(ctx, s, false)));
    const top = w => VStack({ align: "leading", spacing: 6, width: w }, hero("Each of " + s.people, each, 34, { minScale: 0.7 }), second(sum, 15, { minScale: 0.7 }));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, design: "rounded", spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(col), Spacer({ minLength: 12 }), plates(s, col, 12), Spacer({ minLength: 12 }), others(ctx, s, col)),
        VStack({ spacing: 0, width: col, maxHeight: "infinity", margin: { trailing: -4 } }, Spacer(), controls(ctx, s, true), Spacer())); }
    return VStack(COL, top(W - 40), Spacer({ minLength: 12 }), plates(s, W - 40, 12), Spacer({ minLength: 12 }),
      f === "extraLarge" ? others(ctx, s, W - 32, { margin: { horizontal: -4 } }) : null, f === "extraLarge" ? Spacer({ minLength: 12 }) : null,
      VStack({ margin: { horizontal: -4, bottom: -4 } }, controls(ctx, s, true)));
  },
  extraWide: ctx => widget.render(ctx),
};
