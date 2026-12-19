// Rock Paper Scissors: play a round against the widget, with a running score. The widget picks at random on the phone.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GOLD = P("#FFD57B", "#FFD57B"), WHITE = P("#FFFFFF", "#FFFFFF"), WELL = P("#810010", "#4F0107"), GROUND = P("#9E0117", "#69040D");
const { t, second, round, muted, root: base } = system({ ground: GROUND, well: WELL, ink: WHITE, gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: GOLD, muted: P("#FFFFFFBF", "#FFFFFF9E") });

const PICKS = ["rock", "paper", "scissors"];
const NAME = { rock: "Rock", paper: "Paper", scissors: "Scissors" };
const ICON = { rock: "hand-fist", paper: "hand-palm", scissors: "scissors" };
const BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };
const outcome = (you, it) => (you === it ? "tie" : BEATS[you] === it ? "win" : "loss");
const VERDICT = { win: "You win", loss: "Widget wins", tie: "A tie" };
const SMALL = { win: "You win", loss: "You lose", tie: "A tie" };
const SHORT = { win: "Win", loss: "Loss", tie: "Tie" };

// The face-off: your hand in gold, the widget's in white. Before the first round both show a question mark.
const hand = (pick, mine, size, label) => VStack({ spacing: 4 }, Icon(pick ? ICON[pick] : "question", { font: size, style: "fill", color: mine ? GOLD : WHITE, opacity: pick ? 1 : 0.5, label: label + ": " + (pick ? NAME[pick] : "no pick yet"), width: size * 1.2, height: size * 1.2 }));
const score = s => s.you + " : " + s.it;
const pickButton = (pick, w, h) => Button({ action: "play", args: { pick } }, Icon(ICON[pick], { font: 20, style: "fill", color: GOLD, label: "Play " + NAME[pick], width: w, height: h, background: WELL, cornerRadius: "concentric" }));
const pickRow = (w, h, extra) => HStack({ spacing: 8, width: w }, PICKS.map(p => pickButton(p, (w - 8 * (extra ? 3 : 2) - (extra ? 32 : 0)) / 3, h)), extra);
const RULE = [["rock", "scissors"], ["scissors", "paper"], ["paper", "rock"]];

widget = {
  layout: 2,
  initialState: { you: 0, it: 0, ties: 0, last: null, log: [], byDay: {} },
  actions: {
    play(ctx, args) { const s = ctx.state, you = PICKS.includes(args?.pick) ? args.pick : "rock", it = PICKS[Math.floor(Math.random() * 3)], r = outcome(you, it);
      if (r === "win") s.you++; else if (r === "loss") s.it++; else s.ties++;
      s.last = { you, it, r, at: ctx.now };
      s.log = [{ you, it, r }, ...s.log].slice(0, 12);
      const day = new Date(ctx.now).toISOString().slice(0, 10); s.byDay[day] = (s.byDay[day] || 0) + 1;
      for (const k of Object.keys(s.byDay).sort().slice(0, -30)) delete s.byDay[k]; },
    reset(ctx) { Object.assign(ctx.state, { you: 0, it: 0, ties: 0, last: null, log: [] }); },
  },
  render(ctx) {
    const s = ctx.state, f = ctx.family, w = ctx.width - 40, L = s.last, verdict = L ? VERDICT[L.r] : "Pick a hand", played = s.you + s.it + s.ties;
    const reset = round("arrow-counter-clockwise", "Reset the score", "reset", undefined, { hidden: played === 0 });
    const mini = (pick, mine) => Icon(pick ? ICON[pick] : "question", { font: 17, style: "fill", color: mine ? GOLD : WHITE, opacity: pick ? 1 : 0.5, label: (mine ? "You: " : "Widget: ") + (pick ? NAME[pick] : "no pick yet") });
    if (f === "small")
      return VStack({ ...base, align: "leading", spacing: 4 },
        HStack({ spacing: 4, align: "top", maxWidth: "infinity" }, VStack({ align: "leading", spacing: 0, ...LEFT }, second("You : widget", 15), t(score(s), 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 })), VStack({ margin: { trailing: -4, top: -4 } }, reset)),
        HStack({ spacing: 6 }, mini(L?.you, true), mini(L?.it, false), t(L ? SMALL[L.r] : "Pick one", 15, "semibold", { color: L?.r === "win" ? GOLD : WHITE })),
        Spacer({ minLength: 0 }), VStack({ margin: { horizontal: -4, bottom: -4 } }, pickRow(130, 36)));
    const face = (size, scoreFont) => HStack({ spacing: 12, maxWidth: "infinity" }, hand(L?.you, true, size, "You"),
      VStack({ spacing: 2, maxWidth: "infinity" }, second("You : widget", 15), t(score(s), scoreFont, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 }), t(verdict, 17, "semibold", { color: L?.r === "win" ? GOLD : WHITE })),
      hand(L?.it, false, size, "Widget"));
    if (f === "medium")
      return VStack({ ...base, spacing: 8 }, face(36, 28), Spacer({ minLength: 0 }), VStack({ margin: { horizontal: -4, bottom: -4 } }, pickRow(w + 8, 40, reset)));
    const rowH = 36, row = (e, i) => HStack({ spacing: 8, height: rowH, maxWidth: "infinity" },
      Icon(ICON[e.you], { font: 17, style: "fill", color: GOLD, label: "You: " + NAME[e.you] }), t(NAME[e.you] + " vs " + NAME[e.it], 15, "regular", LEFT),
      t(SHORT[e.r], 15, "semibold", { color: e.r === "win" ? GOLD : e.r === "loss" ? WHITE : muted, fixedSize: true }));
    const rules = rh => VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("Who beats whom", 17, "semibold"),
      RULE.map(([a, b]) => HStack({ spacing: 12, height: rh }, Icon(ICON[a], { font: 20, style: "fill", color: GOLD, label: NAME[a] }), Icon(ICON[b], { font: 20, style: "fill", color: WHITE, label: NAME[b] }), t(NAME[a] + " beats " + NAME[b].toLowerCase(), 15, "regular", { color: muted, ...LEFT, padding: { leading: 4 } }))));
    const note = second("Your last 12 rounds show here.", 15, LEFT);
    const history = s.log.length ? ZStack({ align: "topTrailing", ...FULL }, List({ id: "rounds", spacing: 0 }, Header({ height: 32, padding: { trailing: 36 } }, t(count(played, "round") + " played", 17, "semibold", { ...LEFT, minScale: 0.88 })), s.log.map(row)), VStack({ margin: { trailing: -4 } }, reset))
      : VStack({ align: "leading", spacing: 16, ...FULL, frameAlign: "topLeading" }, rules(f === "extraLarge" ? 48 : 36), f === "extraLarge" ? note : null);
    const ww = f === "extraWide" ? 335 : w - 8;
    const top = VStack({ spacing: 12, maxWidth: "infinity", height: 140 }, face(40, 34), VStack({ margin: { horizontal: -4 } }, pickRow(ww + 8, 44)));
    const rate = played ? Math.round(s.you / played * 100) : 0, mostYou = PICKS.map(p => [p, s.log.filter(e => e.you === p).length]).sort((a, b) => b[1] - a[1])[0];
    const stat = (label, value) => VStack({ align: "leading", spacing: 4, ...LEFT }, second(label, 13), t(value, 15, "semibold"));
    const stats = HStack({ spacing: 8, maxWidth: "infinity" }, stat("You won", played ? rate + "%" : "–"), stat("Ties", String(s.ties)), stat("Your usual", mostYou[1] ? NAME[mostYou[0]] : "–"));
    if (f === "extraWide")
      return HStack({ ...base, align: "top", spacing: 32 }, VStack({ spacing: 16, width: 335 }, top, rules(32), Spacer({ minLength: 0 })), VStack({ spacing: 16, width: 335, maxHeight: "infinity" }, stats, s.log.length ? history : VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "topLeading" }, t("No rounds yet", 17, "semibold"), note)));
    return VStack({ ...base, spacing: 16 }, top, f === "extraLarge" ? stats : null, history);
  },
  extraWide: ctx => widget.render(ctx),
};
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
