// Pace Calculator: tap a race distance, set a finish time with the buttons, and read the running pace.
// Per km or per mile, as the iPhone's measurement system is set. The widget makes no web requests.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GROUND = P("#03642B", "#01421A"), WELL = P("#015122", "#003011"), LIME = P("#EFDD71", "#EFDD71"), WHITE = P("#FFFFFF", "#FFFFFF");
const { t, second, muted, root: base } = system({ ground: GROUND, well: WELL, ink: WHITE, gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: LIME, muted: P("#FFFFFFBF", "#FFFFFF9E") });

// Race distances in meters, with a starting finish time for each (seconds).
const DISTS = [
  { name: "1 mile", chip: "1 mi", m: 1609.344, start: 600 },
  { name: "5K", chip: "5K", m: 5000, start: 1800 },
  { name: "10K", chip: "10K", m: 10000, start: 3600 },
  { name: "Half marathon", chip: "Half", m: 21097.5, start: 8100 },
  { name: "Marathon", chip: "Full", m: 42195, start: 16200 },
];
const MAX = 12 * 3600, minOf = i => Math.round(DISTS[i].start * 0.3);   // a floor faster than any world record
const unitOf = ctx => (ctx.units.system === "metric" ? { m: 1000, word: "km", speed: "km/h" } : { m: 1609.344, word: "mi", speed: "mph" });
const clock = sec => { sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60, two = n => String(n).padStart(2, "0"); return h ? h + ":" + two(m) + ":" + two(s) : m + ":" + two(s); };
const timeOf = (s, i) => s.times[i] ?? DISTS[i].start;
const facts = ctx => { const s = ctx.state, i = s.d, d = DISTS[i], sec = timeOf(s, i), u = unitOf(ctx), pace = sec / (d.m / u.m);
  return { i, d, sec, u, pace, speed: (d.m / u.m) / (sec / 3600) }; };
const speedText = (f, locale) => (Math.round(f.speed * 10) / 10).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " " + f.u.speed;

const chip = (i, on, w) => Button({ action: "pick", args: { i } }, t(DISTS[i].chip, 15, on ? "bold" : "semibold", { label: DISTS[i].name + (on ? ", chosen" : ""), color: on ? GROUND : WHITE, background: on ? LIME : WELL, border: on ? { color: WHITE, width: 2 } : undefined, width: w, height: 32, textAlign: "center", cornerRadius: 10 }));
const chips = w => ctx => HStack({ spacing: 8, width: w }, DISTS.map((_, i) => chip(i, i === ctx.state.d, (w - 32) / 5)));
const step = (by, label, w = 40, h = 40) => Button({ action: "adjust", args: { by } }, t(label, 15, "semibold", { width: w, height: h, textAlign: "center", background: WELL, cornerRadius: 10, color: WHITE }));
const plusMinus = (by, icon, label) => Button({ action: "adjust", args: { by } }, Icon(icon, { font: 17, weight: "bold", color: GROUND, background: LIME, width: 40, height: 40, cornerRadius: 10, label }));
const others = (ctx, f) => DISTS.map((d, i) => ({ d, i })).filter(x => x.i !== f.i).map(({ d }) =>
  HStack({ spacing: 8, height: ctx.family === "extraWide" ? 30 : 24, maxWidth: "infinity" }, second(d.name, 15, LEFT), t(clock(f.pace * d.m / f.u.m), 15, "semibold", { monospacedDigit: true })));
// Split marks: the smallest step of 1, 2, 5 or 10 units that gives at most 5 marks before the finish.
const splits = f => { const units = f.d.m / f.u.m, every = [1, 2, 5, 10].find(e => Math.floor((units - 0.01) / e) <= 5) || 10, marks = [];
  for (let k = every; k < units - 0.01; k += every) marks.push(k);
  return [...marks.map(k => [(f.u.word === "mi" ? "Mile " : "Km ") + k, f.pace * k]), ["Finish", f.sec]]; };
const splitGrid = (f, w) => { const cells = splits(f), cw = (w - 16) / 3;
  return VStack({ spacing: 8, width: w }, Array.from({ length: Math.ceil(cells.length / 3) }, (_, r) => HStack({ spacing: 8, width: w }, cells.slice(r * 3, r * 3 + 3).map(([a, b]) =>
    VStack({ align: "leading", spacing: 2, width: cw }, second(a, 13), t(clock(b), 15, "semibold", { monospacedDigit: true })))))); };

widget = {
  layout: 2,
  initialState: { d: 1, times: {} },
  actions: {
    pick(ctx, args) { const i = Math.max(0, Math.min(DISTS.length - 1, args?.i | 0)); ctx.state.d = i; },
    adjust(ctx, args) { const s = ctx.state, by = Number(args?.by) || 0; s.times[s.d] = Math.max(minOf(s.d), Math.min(MAX, timeOf(s, s.d) + by)); },
  },
  leftOut: { small: ["pick"] },
  render(ctx) {
    const f = facts(ctx), fam = ctx.family, w = ctx.width - 40, paceText = clock(f.pace) + " /" + f.u.word;
    const time = (font = 20, label = "Finish time") => VStack({ spacing: 0, maxWidth: "infinity" }, second(label, 15), t(clock(f.sec), font, "semibold", { monospacedDigit: true, contentTransition: "numericText" }));
    if (fam === "small")
      return VStack({ ...base, align: "leading", spacing: 2 }, second(f.d.name + " pace", 15, { minScale: 0.8 }),
        t(paceText, 28, "bold", { contentTransition: "numericText", accentable: true, color: LIME, minScale: 0.7 }),
        second("Finish " + clock(f.sec), 15, { monospacedDigit: true }), Spacer({ minLength: 0 }),
        HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, Button({ action: "adjust", args: { by: -60 } }, Icon("minus", { font: 17, weight: "bold", color: GROUND, background: LIME, height: 40, maxWidth: "infinity", cornerRadius: 10, label: "1 minute less" })),
          Button({ action: "adjust", args: { by: 60 } }, Icon("plus", { font: 17, weight: "bold", color: GROUND, background: LIME, height: 40, maxWidth: "infinity", cornerRadius: 10, label: "1 minute more" }))));
    const hero = (font, label = f.d.name + " pace") => VStack({ align: "leading", spacing: 2, ...LEFT }, second(label, 15, { minScale: 0.8 }), t(paceText, font, "bold", { contentTransition: "numericText", accentable: true, color: LIME, minScale: 0.8 }), second(speedText(f, ctx.locale), 15));
    if (fam === "medium")
      return VStack({ ...base, spacing: 12 }, VStack({ margin: { horizontal: -4, top: -4 } }, chips(w + 8)(ctx)),
        HStack({ spacing: 8, maxWidth: "infinity", height: 82 }, VStack({ padding: { horizontal: 12, vertical: 6 }, background: WELL, cornerRadius: "concentric", ...LEFT }, hero(28, "Pace")),
          HStack({ spacing: 6, margin: { trailing: -4 } }, plusMinus(-60, "minus", "1 minute less"), VStack({ width: 70 }, time(17, "Finish")), plusMinus(60, "plus", "1 minute more"))));
    const cw = fam === "extraWide" ? 335 : w;
    const stepper = HStack({ spacing: 8, width: cw + 8, margin: { horizontal: -4 } }, step(-60, "−1m", 48), step(-10, "−10s", 48), time(20), step(10, "+10s", 48), step(60, "+1m", 48));
    const table = VStack({ align: "leading", spacing: 3, maxWidth: "infinity" }, t("At this pace", 15, "semibold"), others(ctx, f));
    const split = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("Splits for " + f.d.name, 15, "semibold"), splitGrid(f, cw));
    const other = { m: f.u.m === 1000 ? 1609.344 : 1000, word: f.u.m === 1000 ? "mi" : "km" }, cell = (a, b) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(a, 13), t(b, 15, "semibold"));
    const both = HStack({ spacing: 8, maxWidth: "infinity" }, cell("Per " + f.u.word, clock(f.pace)), cell("Per " + other.word, clock(f.pace * other.m / f.u.m)), cell("Speed", speedText(f, ctx.locale)));
    if (fam === "extraWide")
      return HStack({ ...base, align: "top", spacing: 32 }, VStack({ spacing: 16, width: 335 }, hero(48), VStack({ margin: { horizontal: -4 } }, chips(343)(ctx)), stepper, both, Spacer({ minLength: 0 })),
        VStack({ spacing: 16, width: 335 }, table, split, Spacer({ minLength: 0 })));
    return VStack({ ...base, spacing: 12 }, hero(28), VStack({ margin: { horizontal: -4 } }, chips(w + 8)(ctx)), stepper, table, fam === "extraLarge" ? both : null, fam === "extraLarge" ? split : null, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
};
