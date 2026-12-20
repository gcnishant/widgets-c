// Pixel Doodle: an 8-by-8 pegboard you tap to draw on, with 4 colors, undo and clear. The drawing is saved in widget state.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const WHITE = P("#FFFFFF", "#FFFFFF"), WELL = P("#173796", "#0B1F5B"), OFF = P("#FFFFFF2E", "#FFFFFF29");
const { t, second, root: base } = system({ ground: P("#2046B4", "#132D77"), well: WELL, ink: WHITE, gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: P("#F6DA6F", "#F6DA6F"), muted: P("#FFFFFFBF", "#FFFFFF9E") });

const N = 8, BLANK = "0".repeat(N * N);
// Peg colors: 1 sun yellow, 2 pink, 3 aqua, 4 white.
const COLORS = [null, { c: P("#F6DA6F", "#F6DA6F"), name: "Yellow" }, { c: P("#FF8FB3", "#FF8FB3"), name: "Pink" }, { c: P("#5FE3EF", "#5FE3EF"), name: "Aqua" }, { c: WHITE, name: "White" }];
const pxOf = s => (typeof s.px === "string" && s.px.length === N * N ? s.px : BLANK);
const lit = px => [...px].filter(c => c !== "0").length;
const remember = s => { s.undo = [...(s.undo || []), pxOf(s)].slice(-12); };

const cell = (px, i, size) => { const v = +px[i], col = COLORS[v];
  return Button({ action: "tap", args: { i } }, ZStack({ width: size, height: size },
    Circle({ fill: col ? col.c : OFF, width: size * 0.82, height: size * 0.82 }),
    col ? null : Circle({ fill: "clear", width: 1, height: 1, label: "Empty, row " + (Math.floor(i / N) + 1) + " column " + (i % N + 1) })), { label: (col ? col.name : "Empty") + ", row " + (Math.floor(i / N) + 1) + ", column " + (i % N + 1) }); };
const board = (px, size) => VStack({ spacing: 0, width: size * N, height: size * N }, Array.from({ length: N }, (_, r) =>
  HStack({ spacing: 0 }, Array.from({ length: N }, (_, c) => cell(px, r * N + c, size)))));
// small and medium are too small to tap a peg, so they show the board with a cursor ring, moved and painted by buttons.
const preview = (px, cur, size) => ZStack({ align: "topLeading", width: size * N, height: size * N },
  Dots({ data: [...px].map(v => (v === "0" ? null : COLORS[+v].c)), columns: N, gap: 0.18, color: WHITE, empty: OFF, width: size * N, height: size * N, label: "Drawing, " + lit(px) + " of 64 pegs lit" }),
  Dots({ data: [...px].map(v => (v === "0" ? 0 : null)), columns: N, gap: 0.18, color: WHITE, empty: OFF, width: size * N, height: size * N }),
  Circle({ stroke: WHITE, lineWidth: 2, width: size, height: size, offset: { x: (cur % N) * size, y: Math.floor(cur / N) * size } }));
const key = (icon, label, args, w = 32) => Button({ action: "move", args }, Icon(icon, { font: 17, weight: "bold", color: WHITE, width: w, height: 32, background: WELL, cornerRadius: 10, label }));
const swatch = (k, on, size) => Button({ action: "pick", args: { c: k } }, ZStack({ width: size, height: size },
  Circle({ fill: COLORS[k].c, width: size - 8, height: size - 8, label: COLORS[k].name + (on ? ", chosen" : "") }),
  on ? Circle({ stroke: WHITE, lineWidth: 2.5, width: size, height: size }) : null));
const palette = (s, size, spacing = 8) => HStack({ spacing }, [1, 2, 3, 4].map(k => swatch(k, s.color === k, size)));
const tool = (icon, label, action, hidden, wide) => Button({ action, hidden }, HStack({ spacing: 6, height: 32, padding: { horizontal: wide ? 12 : 0 }, width: wide ? undefined : 32, border: { color: { color: WHITE, opacity: 0.3 }, width: 1 }, cornerRadius: 16 },
  Icon(icon, { font: 17, color: WHITE, label: wide ? undefined : label }), wide ? t(label, 15, "semibold", { padding: { trailing: 4 } }) : null));

widget = {
  layout: 2,
  initialState: { px: BLANK, color: 1, undo: [], days: {}, cur: 0 },
  leftOut: { small: ["tap", "pick", "undo"], medium: ["tap"], large: ["move", "paint"], extraLarge: ["move", "paint"] },
  actions: {
    async tap(ctx, args) { const s = ctx.state, i = args?.i | 0, px = pxOf(s); if (i < 0 || i >= N * N) return; remember(s);
      const v = String(s.color || 1); s.px = px.slice(0, i) + (px[i] === v ? "0" : v) + px.slice(i + 1);
      const day = new Date(ctx.now).toISOString().slice(0, 10); s.days[day] = (s.days[day] || 0) + 1;
      for (const k of Object.keys(s.days).sort().slice(0, -30)) delete s.days[k]; },
    move(ctx, args) { const s = ctx.state, c = (s.cur | 0) % (N * N), r = Math.floor(c / N), k = c % N, d = args?.d;
      s.cur = d === "l" ? r * N + (k + N - 1) % N : d === "r" ? r * N + (k + 1) % N : d === "u" ? ((r + N - 1) % N) * N + k : d === "d" ? ((r + 1) % N) * N + k : (c + 1) % (N * N); },
    async paint(ctx) { await widget.actions.tap(ctx, { i: ctx.state.cur | 0 }); },
    pick(ctx, args) { const c = args?.c | 0; if (c >= 1 && c <= 4) ctx.state.color = c; },
    undo(ctx) { const s = ctx.state; if (s.undo?.length) { s.px = s.undo[s.undo.length - 1]; s.undo = s.undo.slice(0, -1); } },
    clear(ctx) { const s = ctx.state; if (lit(pxOf(s))) { remember(s); s.px = BLANK; } },
  },
  render(ctx) {
    const s = ctx.state, f = ctx.family, px = pxOf(s), n = lit(px), canUndo = !!s.undo?.length;
    const status = n ? n + " of 64 lit" : "Blank board";
    const cur = (s.cur | 0) % (N * N), paint = (w, h = 36) => Button({ action: "paint" }, HStack({ spacing: 6, width: w, height: h, background: WHITE, cornerRadius: h / 2 },
      Circle({ fill: COLORS[s.color || 1].c, width: 14, height: 14 }), t(px[cur] === String(s.color || 1) ? "Erase" : "Paint", 15, "semibold", { color: P("#132D77", "#132D77") })));
    if (f === "small")
      return VStack({ ...base, spacing: 8 }, preview(px, cur, 9), Spacer({ minLength: 0 }), HStack({ spacing: 6, margin: { horizontal: -4, bottom: -4 } },
        key("caret-right", "Next peg", { d: "next" }, 40),
        Button({ action: "paint" }, Icon("paint-brush", { font: 17, style: "fill", color: P("#132D77", "#132D77"), background: WHITE, width: 44, height: 36, cornerRadius: 18, label: px[cur] === String(s.color || 1) ? "Erase this peg" : "Paint this peg" })),
        tool("eraser", "Clear the board", "clear", n === 0)));
    if (f === "medium")
      return HStack({ ...base, spacing: 16 }, preview(px, cur, 15), VStack({ align: "leading", spacing: 8, ...FULL, margin: { trailing: -4, vertical: -4 } },
        palette(s, 32, 6),
        HStack({ spacing: 8 }, key("arrow-left", "Move left", { d: "l" }), key("arrow-up", "Move up", { d: "u" }), key("arrow-down", "Move down", { d: "d" }), key("arrow-right", "Move right", { d: "r" })),
        HStack({ spacing: 8 }, paint(80), tool("arrow-bend-up-left", "Undo", "undo", !canUndo), tool("eraser", "Clear the board", "clear", n === 0))));
    const xl = f === "extraLarge", wide = f === "extraWide", size = wide ? 39 : xl ? 37 : 32;
    const controls = HStack({ spacing: 10, maxWidth: "infinity" }, palette(s, 34, 6), t(n + " lit", 15, "semibold", { ...LEFT, textAlign: "center", frameAlign: "center", monospacedDigit: true }), tool("arrow-bend-up-left", "Undo", "undo", !canUndo), tool("eraser", "Clear the board", "clear", n === 0));
    const head = HStack({ spacing: 8, maxWidth: "infinity" }, t("Pixel doodle", 17, "semibold", LEFT), second(status, 15));
    const counts = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("Pegs by color", 15, "semibold"),
      HStack({ spacing: 8, maxWidth: "infinity" }, [1, 2, 3, 4].map(k => HStack({ spacing: 6, ...LEFT }, Circle({ fill: COLORS[k].c, width: 14, height: 14 }), t([...px].filter(c => c === String(k)).length, 15, "semibold")))));
    if (wide)
      return HStack({ ...base, spacing: 32 }, board(px, size), VStack({ align: "leading", spacing: 16, ...FULL }, head, palette(s, 40), HStack({ spacing: 8 }, tool("arrow-bend-up-left", "Undo", "undo", !canUndo, true), tool("eraser", "Clear", "clear", n === 0, true)), counts, Spacer({ minLength: 0 })));
    return VStack({ ...base, spacing: 12 }, xl ? head : null, board(px, size), controls, xl ? counts : null, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
};
