// Spin the Wheel: tap Spin and the wheel picks one of your options, like where to eat. The options below are placeholders: tell Claude your own.
const TITLE = "Where to eat";
const OPTIONS = ["Pizza", "Tacos", "Sushi", "Curry", "Salad", "Noodles"];   // 2 to 8 short options

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Prize wheel on warm cream: the picked slice in deep coral under the pointer, the other slices pale.
const CORAL = P("#C8411A", "#FF8A5C"), PALE = [P("#FFD7B0", "#5A3524"), P("#FFE8CF", "#46291C")];
const { t, second, main, hero, box, root, ink, gray } = system({ ground: P("#FFF6EC", "#24160F"), well: P("#FFE9D2", "#33201A"), ink: P("#2A1A12", "#FBEDE3"), gray: P("#2A1A12B8", "#FBEDE3B3"), accent: CORAL, muted: P("#2A1A129E", "#FBEDE38C") });

const N = OPTIONS.length;
const pickOf = s => (Number.isInteger(s.pick) && s.pick >= 0 && s.pick < N ? s.pick : null);
// The wheel: N slices, turned so the picked one sits under the pointer at the top.
const wheel = (s, w) => { const k = pickOf(s) ?? 0, step = 360 / N, base = -90 - step / 2 - k * step;
  return ZStack({ align: "top", width: w, height: w + w * 0.1, label: pickOf(s) == null ? "Wheel of " + N + " options" : "Wheel stopped on " + OPTIONS[k] },
    ZStack({ width: w, height: w, offset: { y: w * 0.1 }, rotation: 0, id: "spin" + (s.spins ?? 0), transition: "scale", animation: { curve: "bouncy", value: s.spins ?? 0 } },
      OPTIONS.map((_, j) => Path({ d: [["M", 0.5, 0.5], ["A", 0.5, 0.5, 0.5, base + j * step, base + (j + 1) * step], ["Z"]], fill: j === pickOf(s) ? CORAL : PALE[j % 2], width: w, height: w, accentable: j === pickOf(s) })),
      Circle({ fill: P("#FFF6EC", "#24160F"), width: w * 0.22, height: w * 0.22 })),
    Path({ d: [["M", 0.2, 0], ["L", 0.8, 0], ["L", 0.5, 1], ["Z"]], fill: ink, width: w * 0.12, height: w * 0.16 })); };
const spin = (o = {}) => main("Spin", "spin", {}, { icon: "arrows-clockwise", height: 40, ...o });
const picked = s => (pickOf(s) == null ? "Ready" : OPTIONS[pickOf(s)]);
const tally = s => OPTIONS.map((name, j) => ({ name, n: (s.log ?? []).filter(x => x === j).length }));

widget = {
  layout: 2,
  initialState: { pick: null, spins: 0, log: [] },
  actions: {
    spin(ctx) { const s = ctx.state, last = pickOf(s); let k = Math.floor(Math.random() * N);
      // A new spin lands on another option than the last one, so a tap always changes the answer.
      if (N > 1 && k === last) k = (k + 1 + Math.floor(Math.random() * (N - 1))) % N;
      s.pick = k; s.spins = (s.spins ?? 0) + 1; s.log = [...(s.log ?? []), k].slice(-50); },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, s = ctx.state;
    const COL = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const label = pickOf(s) == null ? count(N, "option") : TITLE;
    if (f === "small") return VStack(COL, second(label, 15, LEFT), Spacer({ minLength: 2, maxHeight: 4 }), HStack({ spacing: 8 }, t(picked(s), 20, "bold", { minScale: 0.7, contentTransition: "interpolate", accentable: true, ...LEFT }), wheel(s, 44)),
      Spacer({ minLength: 6 }), spin({ height: 36, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }));
    if (f === "medium") return HStack({ ...COL, spacing: 20 }, wheel(s, 104),
      VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, hero(label, picked(s), 34, { minScale: 0.6, contentTransition: "interpolate" }), second(s.spins ? count(s.spins, "spin") + " so far" : "Wheel of " + N, 15, LEFT), Spacer({ minLength: 6 }), spin({ icon: undefined, maxWidth: "infinity", margin: { trailing: -4, bottom: -4 } })));
    // Large and up: how often each option came up, from the last 50 spins, as a grid of 2 columns.
    const grid = (w, rh = 32) => { const cw = (w - 16) / 2, list = tally(s);
      return VStack({ align: "leading", spacing: 8, width: w }, HStack({ maxWidth: "infinity" }, t("Options", 15, "semibold"), Spacer(), second(s.log?.length ? "Last " + count(s.log.length, "spin") : "No spins yet", 15)),
        Grid({ hSpacing: 16, vSpacing: 0 }, Array.from({ length: Math.ceil(N / 2) }, (_, r) => GridRow(list.slice(r * 2, r * 2 + 2).map((x, c) => { const j = r * 2 + c;
          return HStack({ spacing: 8, width: cw, height: rh }, Circle({ fill: j === pickOf(s) ? CORAL : PALE[j % 2], width: 12, height: 12 }), t(x.name, 15, j === pickOf(s) ? "semibold" : "regular", LEFT), t(String(x.n), 15, "regular", { color: gray, monospacedDigit: true })); }))))); };
    const head = w => HStack({ spacing: 20, width: w }, wheel(s, 112), VStack({ align: "leading", spacing: 0, maxWidth: "infinity", height: 124 }, hero(label, picked(s), 34, { minScale: 0.6, contentTransition: "interpolate" }), second(s.spins ? count(s.spins, "spin") + " so far" : "Wheel of " + N, 15, LEFT), Spacer({ minLength: 8 }), spin({ icon: undefined, height: 36, maxWidth: "infinity", margin: { trailing: -4 } })));
    const recent = w => box({ width: w, spacing: 8, cornerRadius: "concentric" }, t("Last picks", 15, "semibold"),
      (s.log ?? []).length ? HStack({ spacing: 8 }, s.log.slice(-5).reverse().map((k, i) => t(OPTIONS[k] ?? "", 13, i === 0 ? "semibold" : "regular", { color: i === 0 ? CORAL : ink, minScale: 0.8, maxWidth: "infinity" })))
        : second("Your picks show here", 13, { height: 18 }));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...COL, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, head(col), Spacer({ minLength: 12 }), recent(col), Spacer({ minLength: 0 })),
        VStack({ width: col, maxHeight: "infinity" }, grid(col), Spacer({ minLength: 12 }), second("The options are set in the widget's code. Tell Claude your own.", 13, { lineLimit: 2, ...LEFT }))); }
    if (f === "large") return VStack(COL, head(W - 40), Spacer({ minLength: 16 }), grid(W - 40, 50), Spacer({ minLength: 0 }));
    return VStack(COL, head(W - 40), Spacer({ minLength: 16 }), grid(W - 40), Spacer({ minLength: 16 }), recent(W - 40), Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  control: ctx => ({ title: "Spin", value: pickOf(ctx.state) == null ? count(N, "option") : OPTIONS[pickOf(ctx.state)].slice(0, 14), icon: "shuffle", action: "spin" }),
};
