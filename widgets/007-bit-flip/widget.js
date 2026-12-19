// Bit Flip: slide the switches until they add up to the target. Harder rounds as you go.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const S = system({ ground: P("#930660", "#61073F"), well: P("#79014E", "#49022E"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: P("#FED2A0", "#FED2A0"), muted: P("#FFFFFFBF", "#FFFFFF9E") });
const { t, second, main, quiet, round, ground: GROUND, well: WELL, ink: INK, accent: PEACH, muted: MUTED, root: base } = S;

const MAXBITS = 6;
const bitsOf = level => (level >= 7 ? 6 : level >= 5 ? 5 : level >= 3 ? 4 : 3);
const chainOf = level => level >= 9;   // from level 9 a flip also flips the bits beside it
const LADDER = [[1, "Levels 1-2", "3 bits, up to 7"], [3, "Levels 3-4", "4 bits, up to 15"], [5, "Levels 5-6", "5 bits, up to 31"], [7, "Levels 7-8", "6 bits, up to 63"], [9, "Level 9 on", "Chain flips"]];
const press = (v, i, n, chain) => { let m = 1 << i; if (chain) { if (i > 0) m |= 1 << (i - 1); if (i < n - 1) m |= 1 << (i + 1); } return v ^ m; };
const ones = v => { let c = 0; for (; v; v &= v - 1) c++; return c; };
const parOf = (target, n, chain) => { let best = 99; for (let m = 0; m < 1 << n; m++) { let v = 0; for (let i = 0; i < n; i++) if (m >> i & 1) v = press(v, i, n, chain); if (v === target) best = Math.min(best, ones(m)); } return best; };
const nextSeed = s => (s * 16807) % 2147483647;
const deal = (s, level) => { const n = bitsOf(level); let seed = nextSeed(s.seed || 7), target = 1 + seed % ((1 << n) - 1);
  if (target === s.target && n === bitsOf(s.level)) target = target % ((1 << n) - 1) + 1;
  Object.assign(s, { level, seed, target, bits: 0, flips: 0, solved: false, gain: 0, par: parOf(target, n, chainOf(level)) }); };
const fmt = (ctx, v) => new Intl.NumberFormat(ctx.locale).format(v);

widget = {
  layout: 2,
  initialState: { level: 1, target: 5, bits: 0, flips: 0, par: 2, solved: false, gain: 0, score: 0, best: 0, seed: 7 },
  leftOut: { small: ["clear"], medium: ["clear"] },
  actions: {
    flip(ctx, args) { const s = ctx.state, n = bitsOf(s.level), i = args?.i ?? 0; if (s.solved || i >= n) return;
      s.bits = press(s.bits, i, n, chainOf(s.level)); s.flips += 1;
      if (s.bits === s.target) { s.solved = true; s.gain = 10 * n + (s.flips <= s.par ? 5 * n : 0); s.score += s.gain; s.best = Math.max(s.best, s.score); } },
    clear(ctx) { if (!ctx.state.solved) ctx.state.bits = 0; },
    next(ctx) { const s = ctx.state; if (s.solved) deal(s, s.level + 1); },
    newGame(ctx) { const s = ctx.state; s.score = 0; deal(s, 1); },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const s = ctx.state, f = ctx.family, n = bitsOf(s.level), chain = chainOf(s.level), W = ctx.width, H = ctx.height, w = W - 40, h = H - 40;
    const root = { ...base, design: "rounded" }, perfect = s.solved && s.flips <= s.par;
    const label = s.solved ? (perfect ? "Perfect, +" : "Solved, +") + s.gain : f === "medium" ? "Level " + s.level + (chain ? ", chain" : " target") : "Make this number";
    // one switch of the DIP bank: the knob sits up for 1 and down for 0, and shows its place value
    const sw = (i, sw_w, sw_h, digit) => { const on = (s.bits >> i & 1) === 1, place = 1 << i;
      if (i >= n) return ZStack({ width: sw_w, height: sw_h, background: { color: WELL, opacity: 0.5 }, cornerRadius: 10 }, Icon("lock", { font: 13, color: MUTED, label: "Locked bit " + place }));
      const kh = Math.max(18, Math.round(sw_h * 0.42)), knob = t(place, sw_h >= 50 ? 15 : 13, "bold", { color: on ? GROUND : INK, width: sw_w - 8, height: kh, background: on ? PEACH : { color: INK, opacity: 0.2 }, cornerRadius: 7, textAlign: "center" });
      const bit = digit ? t(on ? "1" : "0", 15, "semibold", { color: on ? PEACH : MUTED, height: sw_h - 8 - kh, maxWidth: "infinity", textAlign: "center" }) : Spacer({ minLength: 0 });
      const face = VStack({ spacing: 0, width: sw_w, height: sw_h, background: WELL, cornerRadius: 10, padding: 4 }, on ? [knob, bit] : [bit, knob]);
      return s.solved ? face : Button({ action: "flip", args: { i }, label: "Bit " + place + (on ? ", on" : ", off") }, face); };
    const bank = (sw_w, sw_h, digit, o = {}) => HStack({ spacing: 8, ...o }, [5, 4, 3, 2, 1, 0].map(i => sw(i, sw_w, sw_h, digit)));
    const reset = round("arrow-counter-clockwise", "New game", "newGame", undefined, { frameAlign: "topTrailing" });
    const nextBtn = (o = {}) => main("Next", "next", undefined, { icon: "arrow-right", ...o });
    const mode = chain ? "Chain: flips hit neighbors too" : n + " bits, up to " + ((1 << n) - 1);

    if (f === "small") { const rh = (h + 4 - 36 - 16) / 2, cw = (w + 8 - 16) / 3;
      return VStack({ ...root, spacing: 8 },
        HStack({ height: 36, maxWidth: "infinity", spacing: 8, ...(s.solved ? { margin: { horizontal: -4 } } : {}) }, s.solved
          ? [main("Next", "next", undefined, { height: 36, maxWidth: "infinity" }), round("arrow-counter-clockwise", "New game", "newGame")]
          : [t("Make " + s.target, 28, "bold", { accentable: true, minScale: 0.8, ...LEFT }), chain ? Icon("link", { font: 17, color: INK, label: "Chain round" }) : null]),
        VStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, HStack({ spacing: 8 }, [5, 4, 3].map(i => sw(i, cw, rh, false))), HStack({ spacing: 8 }, [2, 1, 0].map(i => sw(i, cw, rh, false))))); }

    const top = (hero, side) => HStack({ align: "top", spacing: 12, height: hero === 48 ? 78 : 62, maxWidth: "infinity" },
      VStack({ align: "leading", spacing: 2, ...LEFT }, second(label, 15), t(s.target, hero, "bold", { accentable: true, contentTransition: "numericText" })), side, reset);
    const now = VStack({ align: "trailing", spacing: 4 }, second("Now", 15), t(s.bits, 20, "semibold", { monospacedDigit: true, contentTransition: "numericText" }));

    if (f === "medium") { const sh = h + 4 - 62 - 8, cw = (w + 8 - 40) / 6;
      return VStack({ ...root, spacing: 8 },
        top(34, s.solved ? nextBtn({ margin: { top: 4 } }) : now),
        bank(cw, sh, true, { margin: { horizontal: -4, bottom: -4 } })); }

    const cell = (a, b) => VStack({ align: "leading", spacing: 6, ...LEFT }, second(a), t(b, 15, "semibold", { monospacedDigit: true }));
    const stats = HStack({ spacing: 8, height: 42 }, cell("Level", String(s.level)), cell("Score", fmt(ctx, s.score)), cell("Flips", s.flips + " / " + s.par));
    const buttons = (o = {}) => HStack({ spacing: 8, height: 40, ...o }, s.solved ? nextBtn({ maxWidth: "infinity" }) : quiet("Clear", "clear", undefined, { height: 40, maxWidth: "infinity", hidden: s.bits === 0 }), quiet("New game", "newGame", undefined, { height: 40, maxWidth: "infinity" }));
    const ladder = rh => VStack({ align: "leading", spacing: 0, ...LEFT }, HStack({ height: 28, maxWidth: "infinity" }, t("The ladder", 17, "semibold", LEFT), second("Best " + fmt(ctx, s.best), 15)),
      LADDER.map(([from, name, what], k) => { const upto = k < 4 ? LADDER[k + 1][0] : 1e9, here = s.level >= from && s.level < upto, done = s.level >= upto;
        return HStack({ spacing: 12, height: rh, maxWidth: "infinity" }, Icon(done ? "check-circle" : here ? "caret-circle-right" : "circle", { font: 17, style: done || here ? "fill" : undefined, color: here ? PEACH : done ? INK : MUTED, label: done ? "Done" : here ? "You are here" : "Ahead" }),
          t(name, 15, "semibold", { color: here ? PEACH : done ? INK : MUTED, width: 96 }), second(what, 15, { color: here ? PEACH : MUTED, ...LEFT })); }));

    if (f === "extraWide") { const cw2 = (w - 32) / 2, sh = h + 4 - 78 - 8 - 18 - 16 - 16 - 40;
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ spacing: 16, width: cw2, maxHeight: "infinity" }, VStack({ spacing: 8 }, top(48, s.solved ? null : now), second(mode, 15, LEFT)), bank((cw2 - 40) / 6, sh, true), buttons({ margin: { bottom: -4 } })),
        VStack({ spacing: 16, width: cw2, maxHeight: "infinity" }, stats, ladder((h - 42 - 16 - 28) / 5))); }

    const xl = f === "extraLarge", lad = xl ? 28 + 5 * 30 + 16 : 0, sh = h + 4 - 78 - 8 - 18 - 42 - 40 - 16 * 3 - lad, cw = (w - 40) / 6;
    return VStack({ ...root, spacing: 16 },
      VStack({ spacing: 8 }, top(48, s.solved ? null : now), second(mode, 15, LEFT)),
      bank(cw, sh, true),
      stats,
      xl ? ladder(30) : null,
      buttons({ margin: { horizontal: -4, bottom: -4 } }));
  },
};
