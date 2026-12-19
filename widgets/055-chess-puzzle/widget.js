// Chess Puzzle: a position a day, white to move and mate in 1 or 2. Reveal shows the answer; it covers itself again at midnight.
// The 110 positions were made for this widget and checked move by move with the python-chess library: each has exactly one mating move
// (mate in 1), or exactly one first move that forces mate on the next move whatever Black plays (mate in 2), and no quicker mate.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.25 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// [position (the board part of a FEN, rank 8 first), mate in, the answer in standard notation]
const PUZZLES = [
  ["1Q6/6K1/8/b3p2k/8/8/6R1/8", 1, "Qh8#"],
  ["8/8/8/3rQ3/8/5PK1/R7/7k", 1, "Qe1#"],
  ["6k1/4Q3/8/6P1/8/5P2/3r1R2/1K6", 2, "1. Rxd2 Kh8 2. Rd8#"],
  ["8/8/2k1K3/3p4/P6p/1R6/8/7R", 1, "Rc1#"],
  ["8/8/8/1pp1p3/1P3Q1K/8/3R4/1k6", 1, "Qf1#"],
  ["4K2k/4p1R1/8/1pR5/8/8/7P/8", 2, "1. Kf7 e5 2. Rc8#"],
  ["8/8/8/7R/1k2K3/8/1P6/5Q2", 1, "Qb5#"],
  ["k5r1/5RQ1/8/8/4P3/8/2P2K2/8", 1, "Qxg8#"],
  ["5k1N/7B/3NK1p1/5p2/8/8/8/1n6", 2, "1. Kf6 Nc3 2. Nxg6#"],
  ["4k3/1Q6/p2K4/5P2/3b4/8/1P6/7B", 1, "Qe7#"],
  ["5Q2/8/1p1K4/1p6/3pk3/7P/4B2P/8", 1, "Qf3#"],
  ["8/R6p/6k1/3pn3/6P1/4Q3/3P2K1/8", 2, "1. Qxe5 d4 2. Qg7#"],
  ["5k2/4q3/6p1/3B4/p6Q/8/8/K7", 1, "Qh8#"],
  ["1K6/3B3n/5pp1/8/8/3N4/5Pk1/7R", 1, "Bc6#"],
  ["Q7/3NK2k/8/8/8/8/8/8", 2, "1. Kf6 Kh6 2. Qh8#"],
  ["7k/4Q3/8/2K5/2pp2p1/8/8/5R2", 1, "Rf8#"],
  ["7k/Q7/8/3p4/pR2p3/8/8/4K3", 1, "Rb8#"],
  ["8/8/3Q4/7B/5K2/5P2/8/7k", 2, "1. Kg3 Kg1 2. Qd1#"],
  ["k7/8/3R4/K6P/8/1Q6/4P3/8", 1, "Ra6#"],
  ["k2N4/8/8/8/2P5/3R3K/6PB/8", 1, "Ra3#"],
  ["8/R1p2p2/7k/8/8/6R1/8/3K4", 2, "1. Ra2 Kh7 2. Rh2#"],
  ["4k1K1/1R6/8/8/R7/8/4P3/8", 1, "Ra8#"],
  ["k7/8/3p1p2/5K2/3B3p/8/2Q3P1/8", 1, "Qc8#"],
  ["k5B1/8/8/1K3P2/3RP3/8/8/8", 2, "1. Kb6 Kb8 2. Rd8#"],
  ["5k2/6R1/7K/1P6/8/2R5/8/8", 1, "Rc8#"],
  ["8/8/2n5/1P1pp1Q1/8/P1N5/8/k6K", 1, "Qc1#"],
  ["1k6/8/K7/Pp6/2p5/4QN2/8/8", 2, "1. Kb6 Kc8 2. Qe8#"],
  ["7k/2rR4/8/8/8/8/5Q2/4K3", 1, "Qf8#"],
  ["8/2p2n2/4Q2p/2K3R1/k7/6P1/8/8", 1, "Qa2#"],
  ["2K5/6p1/8/2p2B2/2Q4P/8/7P/k4n2", 2, "1. Qb3 Nd2 2. Qa3#"],
  ["1k6/p5Q1/5R2/3P4/3Ppp2/8/5K2/8", 1, "Rf8#"],
  ["2K4k/7p/4p3/4p3/8/6P1/8/5Q2", 1, "Qf8#"],
  ["7k/KpqpQ3/8/5P2/6N1/8/2P5/8", 2, "1. Qf8+ Kh7 2. Nf6#"],
  ["5k2/5p2/1Q6/7N/KpP4P/8/8/8", 1, "Qd8#"],
  ["k7/8/8/1KB2Q1P/8/4r3/5P2/8", 1, "Qc8#"],
  ["5K2/5b2/8/3P4/1k2P1p1/8/R7/2Q5", 2, "1. Rb2+ Ka5 2. Qa1#"],
  ["1Q2K3/5p2/k7/p7/8/3P4/6B1/8", 1, "Qb7#"],
  ["kr6/7R/p2p4/8/2Q5/5P2/8/K7", 1, "Qxa6#"],
  ["4B3/1KpQ2p1/7k/5q2/8/8/8/8", 2, "1. Qxf5 g6 2. Qxg6#"],
  ["1k6/8/1K2R3/8/8/8/R7/8", 1, "Re8#"],
  ["7k/8/p2pp1Q1/3P4/8/8/4K3/1B6", 1, "Qh7#"],
  ["4K3/4Q2p/3pp3/8/4R3/7k/8/8", 2, "1. Qg5 Kh2 2. Rh4#"],
  ["1b6/3p4/4k3/2B5/3K4/8/8/6Q1", 1, "Qg6#"],
  ["8/5R2/1kp5/RP6/pK6/8/5P2/8", 1, "Ra6#"],
  ["1k3B2/8/8/2K5/8/6P1/8/Q7", 2, "1. Kc6 Kc8 2. Qa8#"],
  ["8/2pK1p1k/6R1/1Q6/2P5/8/6P1/8", 1, "Qh5#"],
  ["1b4k1/8/5K2/2p5/8/3BQ3/4P3/8", 1, "Qe8#"],
  ["2N4k/7p/7B/8/2p5/2K5/2R5/8", 2, "1. Rf2 Kg8 2. Rf8#"],
  ["7k/8/1p5p/p4N2/7P/1K6/1P6/6Q1", 1, "Qg7#"],
  ["k7/7Q/2K4p/7p/8/8/8/8", 1, "Qb7#"],
  ["8/k7/5K2/8/5R2/8/P7/3R4", 2, "1. Rb1 Ka8 2. Ra4#"],
  ["8/6K1/8/6pp/8/5r1B/4Q3/7k", 1, "Qg2#"],
  ["2k5/7R/8/8/3p4/3b4/5RK1/8", 1, "Rf8#"],
  ["5k2/3R3K/3p4/8/1pq5/1Q6/8/8", 2, "1. Qxc4 d5 2. Qc8#"],
  ["3k4/3nR3/2Q5/2p5/7p/8/8/2K5", 1, "Qxd7#"],
  ["K6k/6p1/8/4RB2/8/7b/8/8", 1, "Re8#"],
  ["7k/7N/7K/2P3r1/8/8/5Q2/8", 2, "1. Qf6+ Kg8 2. Qf8#"],
  ["3k4/p7/3K4/3Q2Pb/8/4R3/8/8", 1, "Qa8#"],
  ["k1K5/8/6R1/5rp1/6p1/8/4P3/8", 1, "Ra6#"],
  ["k7/2K5/8/6r1/2p4p/8/4R1P1/2N5", 2, "1. Ra2+ Ra5 2. Rxa5#"],
  ["k7/2K5/1R1n4/p2p4/4P3/8/1P6/8", 1, "Ra6#"],
  ["k3B3/1NK5/5p2/7p/5P2/4R3/5nP1/8", 1, "Ra3#"],
  ["1K3k2/7q/8/pp5B/8/5P2/2Q2P2/8", 2, "1. Qxh7 b4 2. Qf7#"],
  ["7k/5K1p/8/N5p1/P2P4/8/2Q5/8", 1, "Qc8#"],
  ["k7/p7/5K2/4P2p/6QP/8/3R3n/8", 1, "Qc8#"],
  ["1k6/8/4p3/p2N4/2P5/8/2q5/K5Q1", 2, "1. Qb6+ Kc8 2. Qc7#"],
  ["1k6/6R1/1K1Np2p/5p2/8/8/8/8", 1, "Rg8#"],
  ["7k/8/8/1P3K2/8/2P3R1/8/2R5", 1, "Rh1#"],
  ["8/5R2/p2p4/k1p5/8/6K1/8/7Q", 2, "1. Rb7 Ka4 2. Qa1#"],
  ["7k/1Q6/8/5p2/8/3R2b1/2P5/5K2", 1, "Rd8#"],
  ["8/2r1p3/4k3/p1Q2NP1/4P3/1K6/8/8", 1, "Qd5#"],
  ["1k4K1/1p2p3/pQ6/8/1N6/8/8/8", 2, "1. Nc6+ Kc8 2. Qd8#"],
  ["3k4/8/Q2K4/R6P/1p4p1/8/2n5/8", 1, "Qa8#"],
  ["7k/8/p7/8/Kp6/6Q1/8/5R2", 1, "Rh1#"],
  ["4k3/8/8/1p2K3/1n1p4/8/4Q1R1/8", 2, "1. Kd6+ Kf8 2. Qe7#"],
  ["7k/r6p/R2Q4/Pp6/8/6P1/2K5/8", 1, "Qf8#"],
  ["5r1k/6p1/8/p7/8/N3K3/2B1P1P1/5R2", 1, "Rxf8#"],
  ["r7/2p5/8/pK2R3/8/R7/7k/8", 2, "1. Re2+ Kh1 2. Ra1#"],
  ["8/1K6/8/8/8/8/7Q/Bk6", 1, "Qb2#"],
  ["k7/1R3p2/p7/8/8/n6K/8/2Q5", 1, "Qc8#"],
  ["8/pN6/8/8/k1bK4/4Q3/8/8", 2, "1. Kxc4 a6 2. Qb3#"],
  ["7k/5R2/8/4Kp2/4p3/2R5/5P2/8", 1, "Rc8#"],
  ["k2K4/2R3R1/p2p4/8/p7/8/8/8", 1, "Rc8#"],
  ["3k4/8/8/8/1KR5/6P1/8/R7", 2, "1. Ra7 Ke8 2. Rc8#"],
  ["k7/2Q5/2K5/5p1p/P7/6N1/8/8", 1, "Qb7#"],
  ["2R5/8/k7/8/8/1Q1K4/8/8", 1, "Ra8#"],
  ["8/6pk/2Q5/2P5/2pP4/5R2/K7/8", 2, "1. Rh3+ Kg8 2. Qe8#"],
  ["k7/8/1KR5/8/8/8/3r1B2/8", 1, "Rc8#"],
  ["7k/8/1R6/1p3P2/1K5p/8/2P3R1/8", 1, "Rh6#"],
  ["2k5/6K1/8/8/1R3P2/8/4P3/R7", 2, "1. Ra7 Kd8 2. Rb8#"],
  ["6k1/4R3/8/1R3P2/8/8/1K4P1/8", 1, "Rb8#"],
  ["8/7p/4p3/Q4p2/8/8/1P3R1P/2K3k1", 1, "Qe1#"],
  ["8/2K1k3/5R2/8/7R/8/8/8", 2, "1. Rhf4 Ke8 2. Re6#"],
  ["5k2/8/4Q3/K6B/7r/8/1P4P1/8", 1, "Qf7#"],
  ["8/4R3/8/8/5B1k/5K2/1r6/8", 1, "Rh7#"],
  ["5k2/2p5/6Qb/R7/2K5/8/8/8", 2, "1. Re5 Bg5 2. Re8#"],
  ["6b1/2p4k/K6B/6Q1/8/8/8/8", 1, "Qg7#"],
  ["5K2/5p1k/6p1/3R4/R7/6PP/8/8", 1, "Rh4#"],
  ["4K3/8/8/8/5Q1R/k7/3PP3/8", 2, "1. Qb8 Ka2 2. Ra4#"],
  ["8/8/2K5/k7/3P4/8/8/2Q5", 1, "Qa3#"],
  ["8/3Q1K2/k7/pN1p1P2/8/8/6P1/8", 1, "Qc6#"],
  ["4R3/8/4K2k/4P1R1/8/8/3P4/8", 2, "1. Kf6 Kh7 2. Rh5#"],
  ["6k1/8/p5K1/8/4R3/2b5/3B4/8", 1, "Re8#"],
  ["8/8/7R/8/2K5/8/1Q6/4k3", 1, "Rh1#"],
  ["8/p7/k7/1p4p1/BP3Q2/8/4K3/8", 2, "1. Qc7 bxa4 2. Qc6#"],
  ["4Q3/1k5p/8/P4R2/2P5/8/4K1b1/8", 2, "1. Rf7+ Ka6 2. Qb5#"],
  ["8/2R5/5R2/8/8/4PP2/6K1/1k6", 2, "1. Rb6+ Ka2 2. Ra7#"],
  ["1k6/6N1/K7/8/8/8/8/2BR4", 2, "1. Ne6 Kc8 2. Rd8#"],
  ["8/3K4/1Q5p/6b1/4B3/8/7k/8", 2, "1. Qf2+ Kh3 2. Bf5#"],
  ["6k1/4p3/K7/1PQ4p/8/2B5/8/8", 2, "1. Qxe7 h4 2. Qg7#"],
];

const N = PUZZLES.length;
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const LIGHT = "#F0D9B5", DARK = "#B58863", PIECE = "#1A1A1A";
const { t, second, main, quiet, ink, muted, root } = system({ ground: P("#F7F3EC", "#1E1C1A"), well: P("#EDE6DA", "#2C2925"), ink: P("#2A2018", "#F3ECE2"), gray: P("#2A2018B8", "#F3ECE2B8"), accent: P("#7A4E21", "#E2B27A"), muted: P("#2A2018A0", "#F3ECE299") });
// outline glyphs for White, solid for Black; U+FE0E keeps them as text, not emoji
const GLYPH = { K: "\u2654", Q: "\u2655", R: "\u2656", B: "\u2657", N: "\u2658", P: "\u2659", k: "\u265A", q: "\u265B", r: "\u265C", b: "\u265D", n: "\u265E", p: "\u265F" };
const NAME = { K: "king", Q: "queen", R: "rook", B: "bishop", N: "knight", P: "pawn" };

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const puzzleOn = day => PUZZLES[((day % N) + N) % N];
const rows = fen => fen.split("/").map(r => { const out = []; for (const ch of r) if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) out.push(null); else out.push(ch); return out; });
const view = ctx => { const today = todayOf(ctx); return { today, p: puzzleOn(today), open: !!(ctx.state.seen || {})[today] }; };
const title = p => "Mate in " + p[1];
const sayBoard = fen => { const out = []; rows(fen).forEach((r, y) => r.forEach((c, x) => { if (c) out.push((c === c.toUpperCase() ? "White " : "Black ") + NAME[c.toUpperCase()] + " " + "abcdefgh"[x] + (8 - y)); })); return out.join(", "); };

// the motif: the board itself. The light squares are 1 panel, the dark ones 1 Dots node over it, the pieces over both.
const glyphFont = sq => sq >= 26 ? 28 : sq >= 17 ? 15 : 13;
function board(fen, size, coords) {
  const sq = size / 8, data = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) data.push((x + y) % 2 ? 1 : null);
  const pieces = VStack({ spacing: 0 }, rows(fen).map(r => HStack({ spacing: 0 }, r.map(c => c
    ? Text(GLYPH[c] + "\uFE0E", { font: glyphFont(sq), color: PIECE, width: sq, height: sq, lineLimit: 1, minScale: 0.6 })
    : Rectangle({ fill: "clear", width: sq, height: sq })))));
  const b = ZStack({ width: size, height: size, background: LIGHT, label: "White to move. " + sayBoard(fen) }, Dots({ data, columns: 8, gap: 0, shape: "square", color: DARK, width: size, height: size }), pieces);
  if (!coords) return b;
  return HStack({ spacing: 4, align: "top" }, VStack({ spacing: 0 }, [8, 7, 6, 5, 4, 3, 2, 1].map(n => t(n, 15, "regular", { color: muted, height: sq, width: 12 }))),
    VStack({ spacing: 2 }, b, HStack({ spacing: 0 }, [..."abcdefgh"].map(l => t(l, 15, "regular", { color: muted, width: sq })))));
}
const answer = (v, font, lines = 1) => v.open
  ? t(v.p[2], font, "bold", { minScale: 0.7, lineLimit: lines, ...LEFT, accentable: true })
  : second("Answer hidden", font, { weight: "semibold", ...LEFT });
const reveal = (v, o = {}) => quiet(v.open ? "Hide" : "Reveal", "reveal", { value: !v.open }, { icon: v.open ? "eye-slash" : "eye", width: 112, ...o });

widget = {
  layout: 2,
  initialState: { seen: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    reveal(ctx, args) {
      const today = todayOf(ctx), seen = { ...(ctx.state.seen || {}) }, on = args?.value ?? !seen[today];
      if (on) seen[today] = true; else delete seen[today];
      for (const k of Object.keys(seen)) if (+k < today - 60) delete seen[k];
      ctx.state.seen = seen;
    },
  },
  render(ctx) {
    const f = ctx.family, v = view(ctx), col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col,
      HStack({ spacing: 8, ...LEFT }, Icon("horse", { font: 28, style: "duotone", color: ink, fill: P("#B58863", "#B58863"), label: "Chess" }), Spacer()),
      Spacer({ minLength: 0 }), t(title(v.p), 20, "bold", { ...LEFT, padding: { bottom: 6 } }),
      v.open ? t(v.p[2].replace(/^1\. /, "").split(" ")[0], 15, "semibold", { ...LEFT, accentable: true }) : second("White to move", 15, LEFT),
      Spacer({ minLength: 8 }), VStack({ margin: { horizontal: -4, bottom: -4 } }, main(v.open ? "Hide" : "Reveal", "reveal", { value: !v.open }, { icon: v.open ? "eye-slash" : "eye", height: 36, maxWidth: "infinity" })));
    if (f === "medium") return HStack({ ...root, spacing: 16 }, board(v.p[0], 122, false),
      VStack({ align: "leading", spacing: 0, ...FULL }, second("White to move", 15, { padding: { bottom: 6 } }), t(title(v.p), 28, "bold", LEFT), Spacer({ minLength: 4 }), answer(v, 15, 2), Spacer({ minLength: 8 }), reveal(v)));
    const head = (font) => HStack({ spacing: 8, ...LEFT }, VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, second("White to move"), t(title(v.p), font, "bold")), reveal(v));
    const yday = () => { const y = puzzleOn(v.today - 1); return VStack({ align: "leading", spacing: 4, ...LEFT }, second("Yesterday, mate in " + y[1], 13), t(y[2], 15, "semibold", { minScale: 0.9, ...LEFT })); };
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 }, board(v.p[0], 290, true),
      VStack({ align: "leading", spacing: 16, ...FULL, frameAlign: "topLeading" }, head(34), answer(v, 20), Spacer({ minLength: 0 }), yday()));
    const big = f === "extraLarge";
    return VStack(col, head(big ? 34 : 28), Spacer({ minLength: 8, maxHeight: 16 }), HStack(board(v.p[0], big ? 280 : 160, big), { maxWidth: "infinity" }), Spacer({ minLength: 8, maxHeight: 16 }),
      answer(v, big ? 20 : 17), Spacer({ minLength: 8, maxHeight: 16 }), yday(), Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
};
