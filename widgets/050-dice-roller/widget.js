// Dice Roller: one to three dice, rolled with a tap, with the total and the chance of each total.
const MAX = 3;
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// The white card: blue dice with white pips, ink words.
const BLUE = P("#1D3FA0", "#7D9BFF"), PIP = P("#FFFFFF", "#0E1A3D");
const { ground, well, ink, gray, accent, muted, t, second, main, round, box, root } = system({ ground: P("#FFFFFF", "#1C1C1E"), well: P("#F4F4F4", "#2C2C2E"), ink: P("#1C1C1E", "#F2F2F7"), gray: P("#1C1C1EB3", "#F2F2F7B3"), accent: BLUE, muted: P("#1C1C1E9E", "#F2F2F78C") });

const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const die = (face, size) => { const d = size * 0.18, at = k => size * (0.24 + 0.26 * k) - d / 2;
  return ZStack({ align: "topLeading", width: size, height: size, label: "Die showing " + face }, RoundedRectangle({ radius: size * 0.22, fill: BLUE, width: size, height: size, accentable: true }),
    PIPS[face].map(i => Circle({ fill: PIP, width: d, height: d, offset: { x: at(i % 3), y: at(Math.floor(i / 3)) } }))); };
const diceRow = (s, size, gap = 12) => HStack({ spacing: gap, id: "roll" + s.count, transition: "scale", animation: { curve: "bouncy", value: s.count } }, s.faces.slice(0, s.n).map(f => die(f, size)));
const total = s => s.faces.slice(0, s.n).reduce((a, b) => a + b, 0);
const diceWord = n => n + (n === 1 ? " die" : " dice");
// The chance of each total for this many dice, worked out by adding one die at a time.
const odds = n => { let p = [1]; for (let k = 0; k < n; k++) { const q = Array(p.length + 6).fill(0); p.forEach((v, i) => { for (let f = 1; f <= 6; f++) q[i + f] += v / 6; }); p = q; } return p.map((v, s) => ({ s, v })).filter(x => x.v > 0); };
const oddsBars = (s, w, h) => { const o = odds(s.n), top = Math.max(...o.map(x => x.v)), cur = total(s), cw = Math.min(16, Math.floor(w / o.length) - 4);
  return VStack({ align: "leading", spacing: 6, width: w },
    HStack({ maxWidth: "infinity" }, t("Chance of each total", 15, "semibold"), Spacer(), second(Math.round((o.find(x => x.s === cur)?.v ?? 0) * 100) + "% for " + cur, 15)),
    ZStack({ label: "Chance of each total with " + diceWord(s.n) }, HStack({ spacing: 0, width: w, align: "bottom" }, o.map(x => VStack({ spacing: 0, maxWidth: "infinity" },
      ZStack({ align: "bottom", width: cw, height: h }, Capsule({ fill: x.s === cur ? BLUE : { color: ink, opacity: 0.18 }, width: cw, height: Math.max(cw, x.v / top * h) })))))),
    HStack({ maxWidth: "infinity" }, t(String(s.n), 13, "regular", { color: muted }), Spacer(), t(String(s.n * 6), 13, "regular", { color: muted }))); };
const stepper = s => HStack({ spacing: 4 }, round("minus", "Fewer dice", "fewer", {}, { hidden: s.n <= 1 }), t(diceWord(s.n), 15, "semibold", { width: 56, textAlign: "center" }), round("plus", "More dice", "more", {}, { hidden: s.n >= MAX }));
const recent = (s, w) => box({ width: w, spacing: 8, cornerRadius: "concentric" }, HStack({ maxWidth: "infinity" }, t("Last rolls", 15, "semibold"), Spacer(), second(s.count + (s.count === 1 ? " roll" : " rolls") + " in all", 15)),
  s.rolls.length ? HStack({ spacing: 6 }, s.rolls.slice(-8).reverse().map((r, i) => t(String(r), 15, i === 0 ? "bold" : "regular", { width: 30, height: 30, background: i === 0 ? BLUE : ground, color: i === 0 ? PIP : ink, cornerRadius: 8, textAlign: "center", monospacedDigit: true }))) : second("The first roll shows here", 15, { height: 30 }));

widget = {
  layout: 2,
  initialState: { n: 2, faces: [3, 4, 5], rolls: [], count: 0 },
  actions: {
    roll(ctx) { const s = ctx.state; s.faces = [0, 0, 0].map(() => 1 + Math.floor(Math.random() * 6)); s.rolls = [...(s.rolls ?? []), total(s)].slice(-12); s.count = (s.count ?? 0) + 1; },
    more(ctx) { ctx.state.n = Math.min(MAX, ctx.state.n + 1); },
    fewer(ctx) { ctx.state.n = Math.max(1, ctx.state.n - 1); },
  },
  leftOut: { small: ["more", "fewer"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, s = ctx.state, n = s.n, sum = total(s);
    const COL = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const roll = (h, o = {}) => main("Roll", "roll", {}, { icon: "dice-five", height: h, maxWidth: "infinity", ...o });
    if (f === "small") { const size = Math.min(48, Math.floor((122 - 8 * (n - 1)) / n));
      return VStack({ ...COL, align: "center" }, diceRow(s, size, 8), Spacer({ minLength: 6 }), t("Total " + sum, 20, "bold", { contentTransition: "numericText" }), Spacer({ minLength: 6 }), roll(36, { margin: { horizontal: -4, bottom: -4 } })); }
    if (f === "medium") { const left = W - 40 - 132 - 16, size = Math.min(80, Math.floor((left - 10 * (n - 1)) / n));
      return HStack({ ...root, design: "rounded", spacing: 16 }, VStack({ spacing: 0, width: left, maxHeight: "infinity" }, Spacer(), diceRow(s, size, 10), Spacer()),
        VStack({ align: "leading", spacing: 0, width: 132, maxHeight: "infinity" }, second("Total of " + diceWord(n), 15, { minScale: 0.8 }), t(String(sum), 34, "bold", { contentTransition: "numericText", accentable: true }), Spacer({ minLength: 4 }),
          HStack({ spacing: 4, margin: { bottom: -4, trailing: -4 } }, round("minus", "Fewer dice", "fewer", {}, { hidden: n <= 1 }), roll(36, { icon: undefined, padding: { horizontal: 8 } }), round("plus", "More dice", "more", {}, { hidden: n >= MAX })))); }
    const xl = f === "extraLarge", size = Math.min(xl ? 104 : 80, Math.floor((W - 40 - 16 * (n - 1)) / n));
    const hero = VStack({ align: "leading", spacing: 2 }, second("Total of " + diceWord(n), 15), t(String(sum), 48, "bold", { contentTransition: "numericText", accentable: true }));
    const controls = HStack({ spacing: 8, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, stepper(s), roll(44));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, design: "rounded", spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, HStack({ maxWidth: "infinity" }, diceRow(s, Math.min(96, Math.floor((col - 16 * (n - 1)) / n)), 16)), Spacer({ minLength: 12 }), hero, Spacer({ minLength: 12 }), controls),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, oddsBars(s, col, 96), Spacer({ minLength: 16 }), recent(s, col), Spacer({ minLength: 0 }))); }
    return VStack(COL, HStack({ maxWidth: "infinity" }, diceRow(s, size, 16)), Spacer({ minLength: 12 }), hero, Spacer({ minLength: 12 }), oddsBars(s, W - 40, xl ? 72 : 36),
      xl ? Spacer({ minLength: 16 }) : null, xl ? recent(s, W - 40) : null, Spacer({ minLength: 12 }), controls);
  },
  extraWide: ctx => widget.render(ctx),
};
