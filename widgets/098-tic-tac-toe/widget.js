// Tic-Tac-Toe: you are X and move first, the widget answers at once as O. Easy or Hard (perfect play).
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, root: base, ground: GROUND, well: WELL, ink: INK, accent: ACC, muted: MUTED } = system({ ground: P("#FFBFDC", "#3E162B"), well: P("#FFA3CF", "#53223B"), ink: P("#331123", "#FFECF4"), gray: P("#331123BF", "#FFECF4B8"), accent: P("#800953", "#FFA9D2"), muted: P("#331123B8", "#FFECF49E") });

// The game. A board is 9 cells: "" or "X" or "O".
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const EMPTY = ["", "", "", "", "", "", "", "", ""];
const winOf = b => { for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { who: b[l[0]], line: l }; return b.every(v => v) ? { who: "D", line: [] } : null; };
const empties = b => b.map((v, i) => (v ? -1 : i)).filter(i => i >= 0);
const MEMO = new Map();
// Minimax from O's side: above 0 O wins, below 0 X wins. A faster win scores higher.
const mm = (b, turn) => { const key = b.map(v => v || "-").join("") + turn; if (MEMO.has(key)) return MEMO.get(key); const w = winOf(b); let v;
  if (w) v = w.who === "O" ? 10 : w.who === "X" ? -10 : 0;
  else { v = turn === "O" ? -99 : 99; for (const i of empties(b)) { b[i] = turn; const x = mm(b, turn === "O" ? "X" : "O"); b[i] = ""; v = turn === "O" ? Math.max(v, x) : Math.min(v, x); } v = v > 0 ? v - 1 : v < 0 ? v + 1 : 0; }
  MEMO.set(key, v); return v; };
const bestMoves = b => { let top = -99, out = []; for (const i of empties(b)) { b[i] = "O"; const v = mm(b, "X"); b[i] = ""; if (v > top) { top = v; out = [i]; } else if (v === top) out.push(i); } return out; };
const winsAt = (b, who) => empties(b).filter(i => { b[i] = who; const w = winOf(b); b[i] = ""; return !!w && w.who === who; });
// Easy takes a win or a block only some of the time. Hard always plays one of the best moves.
const pick = (b, level, rnd) => { const any = l => l[Math.min(l.length - 1, Math.floor(rnd() * l.length))]; if (level === "hard") return any(bestMoves(b));
  const win = winsAt(b, "O"), block = winsAt(b, "X"); if (win.length && rnd() < 0.6) return any(win); if (block.length && rnd() < 0.5) return any(block); return any(rnd() < 0.3 ? bestMoves(b) : empties(b)); };
const finish = (s, w) => { const k = w.who === "X" ? 0 : w.who === "D" ? 1 : 2; s.over = w; s.score = s.score.map((n, j) => n + (j === k ? 1 : 0)); s.results = [["W", "D", "L"][k], ...s.results].slice(0, 20); };

const XD = [["M", 0.18, 0.18], ["L", 0.82, 0.82], ["M", 0.82, 0.18], ["L", 0.18, 0.82]], OD = [["M", 0.86, 0.5], ["A", 0.5, 0.5, 0.36, 0, 360]];
const mark = (v, m, color, lw) => Path({ d: v === "X" ? XD : OD, stroke: color, lineWidth: lw, lineCap: "round", width: m, height: m });

widget = {
  layout: 2,
  initialState: { board: EMPTY, over: null, level: "easy", score: [0, 0, 0], results: [] },   // score: you, draws, widget. results: newest first, W D L
  actions: {
    move(ctx, a) { const s = ctx.state, i = a?.i; if (s.over || !(i >= 0 && i < 9) || s.board[i]) return;
      const b = [...s.board]; b[i] = "X"; let w = winOf(b);
      if (!w) { b[pick(b, s.level, Math.random)] = "O"; w = winOf(b); }
      s.board = b; if (w) finish(s, w); },
    newGame(ctx) { ctx.state.board = [...EMPTY]; ctx.state.over = null; },
    setLevel(ctx, a) { if (a?.level === "easy" || a?.level === "hard") ctx.state.level = a.level; },
  },
  leftOut: { small: ["setLevel"] },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const s = ctx.state, f = ctx.family, W = ctx.width - 40, H = ctx.height - 40, over = s.over, live = !over, fresh = !over && s.board.every(v => !v);
    const status = !over ? "Your turn" : over.who === "X" ? "You win" : over.who === "O" ? "You lost" : "Draw";
    const LV = s.level === "hard" ? "Hard" : "Easy", sc = s.score;
    const cell = (i, w, h, r) => { const v = s.board[i], win = !!over && over.line.includes(i), m = Math.min(w, h) * 0.7, lw = Math.max(2, Math.round(m * 0.11));
      const face = ZStack({ width: w, height: h, background: win ? ACC : WELL, cornerRadius: r, label: "Row " + (Math.floor(i / 3) + 1) + ", column " + (i % 3 + 1) + ", " + (v || "empty") + (win ? ", winning line" : "") },
        v ? mark(v, m, win ? GROUND : v === "X" ? INK : ACC, lw) : null);
      return live && !v ? Button({ action: "move", args: { i } }, face) : face; };
    const board = (w, h, gap, o = {}) => { const cw = (w - 2 * gap) / 3, ch = (h - 2 * gap) / 3, r = Math.min(14, Math.round(ch / 4));
      return VStack({ spacing: gap, width: w, height: h, ...o }, [0, 1, 2].map(row => HStack({ spacing: gap }, [0, 1, 2].map(c => cell(row * 3 + c, cw, ch, r))))); };
    const btn = (label, action, args, filled, o = {}) => Button({ action, args, hidden: o.hidden, margin: o.margin, maxWidth: o.wide ? "infinity" : undefined },
      t(label, o.font ?? 15, "semibold", { color: filled ? GROUND : INK, height: o.height ?? 36, padding: { horizontal: o.pad ?? 14 }, maxWidth: o.wide ? "infinity" : undefined, background: filled ? INK : "clear", clip: "capsule", border: { color: filled ? INK : { color: INK, opacity: 0.25 }, width: 1 } }));
    const newBtn = o => btn("New game", "newGame", null, !!over, { hidden: fresh, ...o });
    // Both levels are buttons in fixed slots: the chosen one is filled and has a check.
    const levels = () => HStack({ spacing: 8 }, ["easy", "hard"].map(l => { const on = s.level === l, w = l === "easy" ? "Easy" : "Hard";
      return Button({ action: "setLevel", args: { level: l } }, HStack({ spacing: 6, width: 76, height: 32, background: on ? ACC : "clear", clip: "capsule", border: { color: on ? ACC : { color: INK, opacity: 0.25 }, width: 1 } },
        Icon("check", { font: 13, weight: "bold", color: GROUND, hidden: !on, label: "Chosen" }), t(w, 13, "semibold", { color: on ? GROUND : INK, padding: { trailing: 4 } }))); }));
    const stat = (label, n, font, o = {}) => VStack({ align: "leading", spacing: 0, ...o }, second(label, font > 17 ? 15 : 13), t(n, font, "bold", { minScale: 0.6, contentTransition: "numericText", accentable: label === "You" }));
    const scores = (font, gap, o = {}) => HStack({ spacing: gap, align: "top", ...o }, stat("You", sc[0], font, o.cols), stat("Draws", sc[1], font, o.cols), stat("Widget", sc[2], font, o.cols));
    const hist = n => VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, second("Last " + n + " games, newest first", 13),
      HStack({ spacing: 0, maxWidth: "infinity" }, Array.from({ length: n }, (_, k) => { const r = s.results[k];
        return ZStack({ maxWidth: "infinity", height: 20, frameAlign: "leading", label: r === "W" ? "You won" : r === "L" ? "Widget won" : r === "D" ? "Draw" : "Not played yet" },
          r === "W" ? mark("X", 18, INK, 3) : r === "L" ? mark("O", 18, ACC, 3) : r === "D" ? Capsule({ fill: MUTED, width: 14, height: 3 }) : Circle({ fill: { color: INK, opacity: 0.18 }, width: 6, height: 6 })); })));
    const root = { ...base, design: "rounded" };

    if (f === "small") {
      if (!over) return VStack({ ...root, spacing: 4 }, t(status, 13, "semibold", { height: 16, ...LEFT }), board(W + 8, H - 16, 5, { margin: { horizontal: -4, bottom: -4 } }));
      // Game over: the result and New game on top, the board with its winning line below. Small leaves the score to larger sizes.
      return VStack({ ...root, spacing: 4 }, HStack({ spacing: 8, height: 32 }, t(status, 15, "semibold", LEFT),
        Button({ action: "newGame" }, Icon("arrow-counter-clockwise", { label: "New game", font: 17, weight: "bold", color: GROUND, background: INK, clip: "circle", width: 32, height: 32 }))),
        board(W + 8, H - 32, 5, { margin: { horizontal: -4, bottom: -4 } }));
    }
    if (f === "medium") {
      const S = ctx.height - 32;
      return HStack({ ...root, padding: { trailing: 4 }, spacing: 16 }, board(S, S, 8),
        VStack({ align: "leading", spacing: 0, ...FULL, padding: { top: 4 } }, t(status, 17, "semibold", { height: 22, ...LEFT }), Spacer({ minLength: 4 }), scores(15, 16), Spacer({ minLength: 4 }),
          HStack({ spacing: 8 }, btn(LV, "setLevel", { level: s.level === "hard" ? "easy" : "hard" }, false, { font: 13, height: 32, pad: 10 }), newBtn({ font: 13, height: 32, pad: 10 }))));
    }
    const header = HStack({ spacing: 8, height: 32 }, t(status, 17, "semibold", LEFT), levels());
    if (f === "large") {
      const S = H - 92;
      return VStack({ ...root, spacing: 12 }, header, HStack({ spacing: 16, align: "top", ...LEFT }, board(S, S, 8, { margin: { leading: -4 } }), VStack({ align: "leading", spacing: 12, ...LEFT }, stat("You", sc[0], 28), stat("Draws", sc[1], 28), stat("Widget", sc[2], 28))),
        newBtn({ wide: true, height: 40, margin: { horizontal: -4, bottom: -4 } }));
    }
    if (f === "extraLarge") {
      const S = H - 216;
      return VStack({ ...root, spacing: 0 }, header, Spacer({ minLength: 12 }), board(W + 8, S, 8, { margin: { horizontal: -4 } }), Spacer({ minLength: 16 }),
        scores(28, 0, { ...LEFT, cols: LEFT }), Spacer({ minLength: 16 }), hist(12), Spacer({ minLength: 12 }), newBtn({ wide: true, height: 40, margin: { horizontal: -4, bottom: -4 } }));
    }
    // iPad extraWide: the board at the left, status, score and history at the right.
    const col = (W - 32) / 2, S = Math.min(H + 8, col + 4);
    return HStack({ ...root, spacing: 32 }, VStack({ width: col, ...FULL, frameAlign: "leading" }, board(S, S, 8, { margin: { leading: -4, vertical: -4 } })),
      VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, header, Spacer({ minLength: 16 }), scores(28, 0, { ...LEFT, cols: LEFT }), Spacer({ minLength: 16 }), hist(12), Spacer({ minLength: 16 }),
        newBtn({ wide: true, height: 40, margin: { trailing: -4, bottom: -4 } })));
  },
};
