// Memory Match: flip tiles to find the pairs. Each size has its own board and its own game.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // the same chance at each render
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, root: base, ground: GROUND, ink: INK, gray: GRAY, accent: ACC } = system({ ground: P("#FFFFFF", "#121419"), ink: P("#1A1C22", "#EEF0F4"), gray: P("#1A1C22B3", "#EEF0F4B3"), accent: P("#2F6FEB", "#4A86F7") });
const DIAMOND = [["M", 0.5, 0], ["L", 1, 0.5], ["L", 0.5, 1], ["L", 0, 0.5], ["Z"]];   // the mark on the back of each tile
const COVER = P("#C5CCDA", "#4A5163"), OPEN = P("#E9ECF2", "#262A33"), ON_ACC = "#FFFFFF";

// Boards: columns x rows for each size. Tiles stay 32 pt or more with 8 pt gaps.
const CFG = { small: [3, 2], medium: [4, 3], large: [4, 4], extraLarge: [4, 6], extraWide: [6, 4] };
const POOL = ["star", "heart", "moon", "sun", "leaf", "drop", "lightning", "bell", "music-note", "paw-print", "crown", "anchor", "flower", "fish", "cat", "bird"];
const SEED = { small: 11, medium: 23, large: 37, extraLarge: 51, extraWide: 67 };
const cfgOf = f => CFG[f] || CFG.large;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(rnd() * (i + 1))); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// A new game: n icons from the pool, each twice, shuffled. tiles hold indices into POOL. up: open tiles that are not matched (2 at most). got: matched tiles.
const makeGame = (f, rnd) => { const [c, r] = cfgOf(f), n = (c * r) / 2, ids = shuffle(POOL.map((_, i) => i), rnd).slice(0, n); return { tiles: shuffle([...ids, ...ids], rnd), up: [], got: [], moves: 0, was: null }; };
// Before the first tap each size shows a fixed shuffle, so the tiles you see are the tiles you tap.
const gameOf = (s, f) => s.games?.[f] || makeGame(f, dice(SEED[f] || 5));

widget = {
  layout: 2,
  initialState: { games: {}, best: {} },   // games by family. best: fewest moves by number of pairs
  actions: {
    flip(ctx, a) { const s = ctx.state, f = ctx.family, g = JSON.parse(JSON.stringify(gameOf(s, f))), n = g.tiles.length, i = a?.i;
      if (!(i >= 0 && i < n) || g.got.length === n || g.got.includes(i)) return;
      if (g.up.length === 1 && g.up[0] === i) return;   // the one open tile stays open
      if (g.up.length === 2) g.up = [];                   // a pair that did not match turns back at the next tap
      g.up.push(i);
      if (g.up.length === 2) { g.moves++; const [x, y] = g.up;
        if (g.tiles[x] === g.tiles[y]) { g.got.push(x, y); g.up = [];
          if (g.got.length === n) { const k = String(n / 2), old = s.best?.[k]; g.was = old ?? null; s.best = { ...(s.best || {}), [k]: old == null ? g.moves : Math.min(old, g.moves) }; } } }
      s.games = { ...(s.games || {}), [f]: g }; },
    newGame(ctx) { ctx.state.games = { ...(ctx.state.games || {}), [ctx.family]: makeGame(ctx.family, Math.random) }; },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const s = ctx.state, f = ctx.family, g = gameOf(s, f), [cols, rows] = cfgOf(f), n = g.tiles.length / 2, found = g.got.length / 2, won = found === n;
    const W = ctx.width - 40, H = ctx.height - 40, best = s.best?.[String(n)];
    const pairs = won ? "All " + n + " pairs" : found + " of " + n + " pairs", moves = count(g.moves, "move");
    const bestLine = won && (g.was == null || g.moves < g.was) ? "New best" : best != null ? "Best " + count(best, "move") : "No best yet";
    const tile = (i, w, h, r, fs) => { const id = g.tiles[i], got = g.got.includes(i), up = g.up.includes(i), name = POOL[id];
      const face = ZStack({ width: w, height: h, background: up ? ACC : got ? OPEN : COVER, cornerRadius: r, label: "Tile " + (i + 1) + ", " + (up || got ? name.replace("-", " ") + (got ? ", matched" : ", open") : "face down") },
        up || got ? Icon(name, { font: fs, style: "fill", color: up ? ON_ACC : GRAY }) : Path({ d: DIAMOND, fill: ACC, width: Math.round(Math.min(w, h) * 0.26), height: Math.round(Math.min(w, h) * 0.26) }));
      return !won && !got && !(up && g.up.length === 1) ? Button({ action: "flip", args: { i } }, face) : face; };
    const board = (w, h, o = {}) => { const tw = (w - 8 * (cols - 1)) / cols, th = (h - 8 * (rows - 1)) / rows, m = Math.min(tw, th), r = Math.min(12, Math.round(m / 4)), fs = m < 46 ? 20 : m < 66 ? 28 : 34;
      return VStack({ spacing: 8, width: w, height: h, ...o }, Array.from({ length: rows }, (_, y) => HStack({ spacing: 8 }, Array.from({ length: cols }, (_, x) => tile(y * cols + x, tw, th, r, fs))))); };
    const newBtn = (o = {}) => Button({ action: "newGame", args: o.args, margin: o.margin, maxWidth: o.wide ? "infinity" : undefined },
      t("New game", o.font ?? 15, "semibold", { color: won ? GROUND : INK, height: o.height ?? 32, padding: { horizontal: 12 }, maxWidth: o.wide ? "infinity" : undefined, background: won ? INK : "clear", clip: "capsule", border: { color: won ? INK : { color: INK, opacity: 0.2 }, width: 1 } }));
    const fewest = () => VStack({ align: "leading", spacing: 6, ...LEFT }, second("Fewest moves", 13),
      HStack({ spacing: 0, ...LEFT }, [3, 6, 8, 12].map(p => VStack({ align: "leading", spacing: 2, ...LEFT }, second(p + " pairs", 13), t(s.best?.[p] ?? "–", 15, "semibold", { color: p === n ? ACC : INK })))));
    const head = () => HStack({ spacing: 8, height: 44 }, VStack({ align: "leading", spacing: 6, ...LEFT }, t(pairs, 17, "semibold", { accentable: true }), second(moves + " · " + (bestLine === "No best yet" ? "no best yet" : bestLine.toLowerCase()), 15, { minScale: 0.8 })), newBtn({ margin: { trailing: -4 } }));
    // The pairs as a row of marks: found ones solid in the accent, the rest faint.
    const marks = size => HStack({ spacing: 4, label: found + " of " + n + " pairs found" }, Array.from({ length: n }, (_, k) => RoundedRectangle({ radius: 3, fill: k < found ? ACC : { color: INK, opacity: 0.18 }, width: size, height: size })));
    // The share of pairs found as one bar with round ends on a faint track.
    const bar = (w, h) => ZStack({ align: "leading", width: w, height: h, label: found + " of " + n + " pairs found" }, Capsule({ fill: { color: INK, opacity: 0.15 }, width: w, height: h }), Capsule({ fill: ACC, width: Math.max(h, w * found / n), height: h, hidden: !found }));
    const root = { ...base, design: "rounded" };

    if (f === "small") {
      const bh = H - 36 - 8 + 4;
      return VStack({ ...root, spacing: 8 },
        HStack({ spacing: 8, height: 36 }, VStack({ align: "leading", spacing: 4, ...LEFT }, t(moves, 13, "semibold", { minScale: 0.8 }), second(found + "/" + n + " pairs", 13)),
          // New game in the corner once a game is under way; a fresh board and the win (which has its own button) keep the slot empty.
          !won && (g.moves || g.up.length) ? Button({ action: "newGame" }, Icon("arrow-counter-clockwise", { label: "New game", font: 17, weight: "semibold", color: GRAY, width: 32, height: 32, frameAlign: "trailing" })) : ZStack({ width: 32, height: 32 })),
        won ? VStack({ spacing: 4, width: W + 8, height: bh, margin: { horizontal: -4, bottom: -4 } }, t("All pairs found", 13, "semibold"), second(bestLine, 13), VStack({ padding: { top: 4 }, maxWidth: "infinity" }, newBtn({ wide: true, height: 36 })))
          : board(W + 8, bh, { margin: { horizontal: -4, bottom: -4 } }));
    }
    if (f === "medium") {
      const bh = ctx.height - 32, bw = Math.min(4 * 36 + 24, Math.round(4 * ((bh - 16) / 3) + 24));
      return HStack({ ...root, padding: { trailing: 4 }, spacing: 16 }, board(bw, bh),
        VStack({ align: "leading", spacing: 4, ...FULL, padding: { top: 4 } }, t(pairs, 15, "semibold", { accentable: true }), bar(W - bw + 4 - 16, 10), second(moves, 13, { minScale: 0.8 }), second(bestLine, 13, { minScale: 0.8 }), Spacer({ minLength: 0 }), newBtn()));
    }
    if (f === "large") return VStack({ ...root, spacing: 16 }, head(), board(W + 8, H - 60 + 4, { margin: { horizontal: -4, bottom: -4 } }));
    if (f === "extraLarge") return VStack({ ...root, spacing: 16 }, head(), board(W + 8, H - 44 - 16 - 16 - 58, { margin: { horizontal: -4 } }), fewest());
    // iPad extraWide: the board at the left, the count, the bests and New game at the right.
    const col = (W - 32) / 2;
    return HStack({ ...root, spacing: 32 }, VStack({ width: col, ...FULL, frameAlign: "leading" }, board(col + 4, H + 8, { margin: { leading: -4, vertical: -4 } })),
      VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, second("Pairs found", 15), t(found + " of " + n, 34, "bold", { accentable: true, contentTransition: "numericText" }),
        second(moves + " · " + bestLine.toLowerCase(), 15, { padding: { top: 6 }, minScale: 0.8 }), Spacer({ minLength: 16 }), fewest(), Spacer({ minLength: 16 }), newBtn({ wide: true, height: 40, margin: { trailing: -4, bottom: -4 } })));
  },
};
