// Coin Flip: one tap flips an original coin (a sun for heads, a moon for tails), with a tally and the last flips.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark });
const PALETTE = { ground: P("#121214", "#121214"), well: P("#232326", "#232326"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFB3", "#FFFFFFB3"), accent: P("#FEC394", "#FEC394"), muted: P("#FFFFFF8C", "#FFFFFF8C") };
const FACE = { H: "sun", T: "moon" }, WORD = { H: "Heads", T: "Tails" }, KEEP = 14;
// The longest run of one side in the kept flips (newest first), and the run that goes on now.
const runs = flips => { const best = { H: 0, T: 0 }; let n = 0; flips.forEach((f, i) => { n = i && flips[i - 1].s === f.s ? n + 1 : 1; best[f.s] = Math.max(best[f.s], n); });
  let now = 0; while (now < flips.length && flips[now].s === flips[0].s) now++; return { best, now }; };

widget = {
  layout: 2,
  initialState: { heads: 0, tails: 0, flips: [], n: 0, log: {} },   // flips: the newest first, 40 at most. log: [heads, tails] by day
  refreshMinutes: 720,
  actions: {
    flip(ctx) { const s = ctx.state, side = Math.random() < 0.5 ? "H" : "T", today = dayOf(ctx.now, ctx.timeZone), log = { ...(s.log || {}) };
      if (side === "H") s.heads++; else s.tails++;
      s.flips = [{ s: side, at: ctx.now }, ...(s.flips || [])].slice(0, 40); s.n = (s.n || 0) + 1;
      const day = log[today] || [0, 0]; log[today] = side === "H" ? [day[0] + 1, day[1]] : [day[0], day[1] + 1];
      for (const key of Object.keys(log)) if (+key < today - KEEP) delete log[key];
      s.log = log; },
    reset(ctx) { const s = ctx.state; s.heads = 0; s.tails = 0; s.flips = []; s.n = (s.n || 0) + 1; },
  },
  timeline(ctx) { return midnights(ctx.now, 2); },
  control: ctx => ({ title: "Flip a coin", value: ctx.state.flips?.length ? WORD[ctx.state.flips[0].s] : "No flip yet", icon: "coins", action: "flip" }),
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, s = ctx.state, flips = s.flips || [], last = flips[0]?.s, total = s.heads + s.tails, W = ctx.width - 40;
    const { t, second, main, quiet, round, root, ground, accent, ink, gray, muted } = system(PALETTE), TRACK = { color: ink, opacity: 0.15 };
    const word = last ? WORD[last] : "Ready";
    const side = k => HStack({ spacing: 4, label: WORD[k] + " " + (k === "H" ? s.heads : s.tails) }, Icon(FACE[k], { font: 17, style: "fill", color: accent }), t(k === "H" ? s.heads : s.tails, 15, "semibold", { contentTransition: "numericText", monospacedDigit: true }));
    // The coin: a flat disc with a sun or a moon. Before the first flip it is faint, with a question mark.
    const coin = (d, side, o = {}) => ZStack({ width: d, height: d, label: side ? WORD[side] : "Coin not flipped yet", ...o },
      Circle({ fill: side ? accent : { color: accent, opacity: 0.25 }, width: d, height: d }),
      Icon(side ? FACE[side] : "question", { font: Math.max(28, Math.round(d * 0.46)), style: "fill", color: side ? ground : accent, effect: { value: s.n || 0 }, id: "face" + (s.n || 0), transition: "scale" }));
    const tally = "Heads " + s.heads + " · Tails " + s.tails;
    const go = o => main("Flip", "flip", null, { icon: "coins", maxWidth: "infinity", ...o });
    const again = (d = 36) => round("arrow-counter-clockwise", "Reset the tally", "reset", null, { hidden: total === 0, width: d, height: d, color: ink, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, clip: "circle" });
    const share = (w = W) => { const k = total ? s.heads / total : 0, hw = total ? Math.round((w - 4) * k) : 0;
      return VStack({ spacing: 6, align: "leading", maxWidth: "infinity" },
        HStack({ spacing: 8 }, t("Heads " + s.heads, 15, "semibold", { contentTransition: "numericText", maxWidth: "infinity", frameAlign: "leading" }), t("Tails " + s.tails, 15, "semibold", { contentTransition: "numericText" })),
        HStack({ spacing: total && hw > 0 && hw < w - 4 ? 4 : 0, width: w, height: 10, label: total ? Math.round(k * 100) + " percent heads" : "No flips yet" },
          total ? [Capsule({ fill: accent, width: hw, height: 10, hidden: hw === 0 }), Capsule({ fill: { color: ink, opacity: 0.45 }, width: w - 4 - hw, height: 10, hidden: hw >= w - 4 })] : Capsule({ fill: TRACK, width: w, height: 10 }))); };
    const recent = (k, d, from = 0) => HStack({ spacing: Math.floor((W - k * d) / (k - 1)), width: W, frameAlign: "leading" }, Array.from({ length: k }, (_, i) => flips[from + i]
      ? ZStack({ width: d, height: d, label: WORD[flips[from + i].s] }, Circle({ fill: accent, width: d, height: d }), Icon(FACE[flips[from + i].s], { font: Math.round(d * 0.55), style: "fill", color: ground }))
      : Circle({ fill: TRACK, width: d, height: d })));
    const lastFlips = (k, rows = 1, d = 24) => VStack({ spacing: 6, align: "leading", maxWidth: "infinity" },
      HStack({ spacing: 8 }, second("Last flips", 15, { maxWidth: "infinity", frameAlign: "leading" }), t(flips.length ? "Newest first" : "None yet", 15, "regular", { color: muted })),
      Array.from({ length: rows }, (_, r) => recent(k, d, r * k)));
    const card = { ...root, design: "rounded", spacing: 0, align: "leading" }, gap = Spacer({ minLength: 0 });
    const head = (font = 34) => VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, second(last ? "Last flip" : "Heads or tails", 15), t(word, font, "bold", { contentTransition: "interpolate", accentable: true, height: Math.round(font * 1.2), frameAlign: "leading" }));
    if (f === "small") return VStack(card,
      HStack({ spacing: 8, align: "center" }, coin(56, last), VStack({ align: "trailing", spacing: 4, maxWidth: "infinity", frameAlign: "trailing" }, side("H"), side("T"))),
      Spacer({ minLength: 4 }), t(word, 17, "bold", { contentTransition: "interpolate", accentable: true }), Spacer({ minLength: 4 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, go({ height: 36, icon: undefined }), again(36)));
    if (f === "medium") return HStack({ ...card, spacing: 16 }, coin(104, last, { frameAlign: "center" }),
      VStack({ align: "leading", spacing: 0, maxWidth: "infinity", maxHeight: "infinity" }, head(28), second(tally, 15, { padding: { top: 4 }, contentTransition: "numericText" }), Spacer({ minLength: 8 }),
        HStack({ spacing: 8, margin: { trailing: -4, bottom: -4 } }, go({ height: 36 }), again(36))));
    const top = d => HStack({ spacing: 16, align: "center" }, coin(d, last), VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, head(34), second(count(total, "flip") + " in all", 15)));
    const buttons = o => HStack({ spacing: 8, ...o }, go({ height: 40 }), quiet("Reset", "reset", null, { icon: "arrow-counter-clockwise", hidden: total === 0, height: 40 }));
    if (f === "large") return VStack(card, top(120), gap, share(), gap, lastFlips(10), gap, buttons({ margin: { horizontal: -4, bottom: -4 } }));
    const r = runs(flips), todayLog = (s.log || {})[dayOf(ctx.now, ctx.timeZone)] || [0, 0];
    const stat = (label, value, w) => VStack({ align: "leading", spacing: 2, width: w }, second(label, 13), t(value, 15, "semibold", { contentTransition: "numericText" }));
    const streaks = (w = W) => VStack({ spacing: 6, align: "leading", maxWidth: "infinity" }, second("Runs in the last flips", 15),
      HStack({ spacing: 12 }, stat("Most heads", r.best.H, (w - 24) / 3), stat("Most tails", r.best.T, (w - 24) / 3), stat("Flips today", todayLog[0] + todayLog[1], (w - 24) / 3)));
    if (f === "extraWide") { const C = (ctx.width - 40 - 32) / 2;
      return HStack({ ...card, spacing: 32, align: "top" },
        VStack({ spacing: 0, align: "leading", width: C, maxHeight: "infinity" }, top(150), gap, buttons({ margin: { leading: -4, bottom: -4 } })),
        VStack({ spacing: 0, align: "leading", width: C, maxHeight: "infinity" }, share(C), gap, streaks(C), gap, second(flips.length ? "Now " + count(r.now, WORD[last].toLowerCase().slice(0, -1)) + " in a row" : "No run yet", 15))); }
    return VStack(card, top(160), gap, share(), gap, lastFlips(10, 2), gap, streaks(), gap, buttons({ margin: { horizontal: -4, bottom: -4 } }));
  },
};
