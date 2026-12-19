// Tea Timer: one tap starts a steep timer for green, black or herbal tea, with the water temperature for each. It can't ring: it shows Ready when the time is up.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };

const P = (light, dark) => ({ light, dark });
// One hue for each tea: ground light, ground dark, tea light, tea dark.
const HUES = ["#D3EDC4 #15281A #1B642B #8EDB7A", "#FAD9B0 #2E1C0D #86390A #F2AA5E", "#FBD6DF #2F141D #9E1E47 #F58CA8"];
// Usual steep times and water heat. Taste can differ: change min here.
const TEAS = [{ id: "green", name: "Green", min: 3, f: 175, c: 80 }, { id: "black", name: "Black", min: 4, f: 200, c: 93 }, { id: "herbal", name: "Herbal", min: 5, f: 212, c: 100 }];
const READY_FOR = 1800000;   // Ready shows for 30 minutes after the time is up
const isReady = (ctx, s) => s.end > 0 && s.end <= ctx.now && ctx.now < s.end + READY_FOR;
const teaOf = s => TEAS.find(t => t.id === s.tea) ?? TEAS[0];
const heat = (ctx, tea) => (ctx.units?.temperature === "celsius" ? tea.c + "°C" : tea.f + "°F");
const until = (ctx, at) => "Until " + formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hourCycle: ctx.units?.hours === 24 ? "h23" : undefined }).format(new Date(at));

widget = {
  layout: 2,
  initialState: { tea: "green", end: 0, cups: 0 }, refreshMinutes: 60,
  actions: {
    pick(ctx, a) { if (TEAS.some(t => t.id === a?.id)) { ctx.state.tea = a.id; ctx.state.end = 0; } },
    start(ctx) { ctx.state.end = ctx.now + teaOf(ctx.state).min * 60000; ctx.state.cups = (ctx.state.cups ?? 0) + 1; },
    stop(ctx) { ctx.state.end = 0; },
    toggle(ctx) { if (ctx.state.end > ctx.now) ctx.state.end = 0; else widget.actions.start(ctx); },
  },
  timeline(ctx) { return [ctx.state.end, ctx.state.end + READY_FOR].filter(at => at > ctx.now).map(at => ({ at, state: {} })); },
  relevantNow(ctx) { return ctx.state.end + 300000 > ctx.now; },
  render(ctx) {
    const f = ctx.family, s = ctx.state, tea = teaOf(s), on = s.end > ctx.now, ready = isReady(ctx, s), xl = f === "extraLarge", n = TEAS.indexOf(tea), [a, b, c, d] = HUES[n].split(" ");
    const GROUND = P(a, b), INK = P(b, "#F5F1EA"), TEA = P(c, d), CUP = P("#FFFFFF", "#56544E"), { t, second, pair, box, round, root, gray } = system({ ground: GROUND, well: P("#FFFFFF80", "#FFFFFF14"), ink: INK, gray: P(b + "B3", "#F5F1EAB3"), accent: TEA });
    const cup = (y, w, fill) => Path({ d: [["M", 0, y], ["C", .25, y - w, .5, y + w, .76, y], ["L", .76, .8], ["Q", .76, 1, .56, 1], ["L", .2, 1], ["Q", 0, 1, 0, .8], ["Z"]], fill }), line = (dd, lineWidth, stroke, opacity) => Path({ d: dd, stroke, lineWidth, lineCap: "round", opacity });
    const mug = (w, o) => ZStack({ width: w, height: w, label: ready ? "Mug of tea, ready" : on ? "Mug of tea, steeping" : "Empty mug", ...o }, line([.18, .38, .58].flatMap(x => [["M", x, .22], ["C", x - .1, .15, x + .1, .1, x, .04]]), w / 18, TEA, ready ? 1 : on ? .5 : .2),
      line([["M", .76, .45], ["A", .76, .62, .17, -90, 90]], w / 11, CUP, 1), cup(.32, 0, CUP), cup(ready ? .42 : on ? .6 : .78, .08, TEA));
    const face = { font: 34, weight: "bold", lineLimit: 1, height: 41, maxWidth: "infinity", frameAlign: "leading", accentable: true };
    const time = on ? Text({ timerInterval: [s.end - tea.min * 60000, s.end], countsDown: true, monospacedDigit: true, ...face }) : Text(ready ? "Ready" : tea.min + ":00", ready ? { ...face, font: 28 } : face);
    const hero = label => VStack({ align: "leading", spacing: 2 }, label, time);
    const bar = ZStack({ height: 8, maxWidth: "infinity" }, on ? Progress({ timerInterval: [s.end - tea.min * 60000, s.end], tint: TEA }) : Progress({ value: ready ? 1 : 0, total: 1, tint: TEA }));
    const go = o => Button({ action: on || ready ? "stop" : "start" }, HStack({ spacing: 6, height: 40, background: INK, clip: "capsule", ...o },
      Icon(on ? "stop" : ready ? "arrow-counter-clockwise" : "play", { label: on ? "Stop" : ready ? "Clear" : "Start", font: 17, weight: "semibold", color: GROUND }), f === "small" ? null : t(on ? "Stop" : ready ? "Clear" : "Start", 15, "semibold", { color: GROUND, padding: { trailing: 4 } })));
    const chip = (k, o = {}) => Button({ action: "pick", args: { id: k.id } }, box({ height: xl ? 84 : 68, maxWidth: "infinity", ...(k.id === s.tea ? { label: "Selected" } : {}), ...o, ...(k.id === s.tea ? { border: { color: TEA, width: 2 } } : {}) },
      HStack({ spacing: 12 }, xl ? Icon(k.id === s.tea ? "check-circle" : "circle", { font: 17, style: k.id === s.tea ? "fill" : "regular", color: k.id === s.tea ? TEA : gray }) : null,
        pair(k.name, k.min + " min"), xl ? second(heat(ctx, k)) : null)));
    const swap = round("arrows-clockwise", "Next tea: " + TEAS[(n + 1) % 3].name, "pick", { id: TEAS[(n + 1) % 3].id }, { color: INK, width: 40, height: 40, border: { color: { color: INK, opacity: 0.2 }, width: 1 }, clip: "circle" });
    const card = { ...root, design: "rounded", spacing: 0, align: "leading" }, gap = Spacer({ minLength: 0 }), wide = { maxWidth: "infinity" }, out = { horizontal: -4, bottom: -4 }, name = tea.name + " tea", both = HStack({ spacing: 8, margin: out }, go(wide), swap);
    const state = second(on ? "Steeping" : ready ? "Take the leaves out" : "Steep time", 15, on || ready ? { color: TEA } : {});
    if (f === "small") return VStack(card, HStack({ spacing: 0, align: "top" }, hero(second(name)), mug(40, { margin: { top: 12, trailing: -9 } })), gap, both);
    if (f === "medium") return HStack({ ...card, spacing: 28 }, VStack({ spacing: 0 }, hero(second(name + " · " + heat(ctx, tea))), gap, both), mug(126, { margin: out }));
    const top = HStack({ height: 168 }, VStack({ spacing: 0, padding: { bottom: 10 } }, pair(name, "Water at " + heat(ctx, tea)), gap, hero(state)), mug(168));
    if (f === "extraWide") { const col = (ctx.width - 40 - 32) / 2;
      return HStack({ ...card, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top, Spacer({ minLength: 12 }), bar, gap, go({ ...wide, margin: out })),
        VStack({ spacing: 8, width: col, maxHeight: "infinity", margin: { trailing: -4, bottom: -4 } }, TEAS.map(k => chip(k, { cornerRadius: "concentric" })), gap, second(s.cups ? "Cups started here: " + s.cups : "Pick a tea, then Start", 15, { maxWidth: "infinity", frameAlign: "leading", padding: { leading: 4 } }))); }
    return VStack(card, top, bar, gap,
      VStack({ spacing: 16, margin: out }, (xl ? VStack : HStack)({ spacing: 8 }, TEAS.map(k => chip(k))), go(wide)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = ctx.state, tea = teaOf(s), on = s.end > ctx.now;
      return on ? Progress({ timerInterval: [s.end - tea.min * 60000, s.end], style: "circular", label: tea.name + " tea" }) : VStack({ spacing: 0 }, Icon("coffee", { font: 20, style: "fill", label: "Tea" }), Text(isReady(ctx, s) ? "Ready" : tea.min + "m", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const s = ctx.state, tea = teaOf(s), on = s.end > ctx.now;
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(tea.name + " tea", { font: 15, weight: "semibold", lineLimit: 1 }),
        on ? Text({ timerInterval: [s.end - tea.min * 60000, s.end], countsDown: true, font: 15, monospacedDigit: true, lineLimit: 1 }) : Text(isReady(ctx, s) ? "Ready" : tea.min + " min at " + heat(ctx, tea), { font: 15, lineLimit: 1, minScale: 0.6 }),
        on ? Progress({ timerInterval: [s.end - tea.min * 60000, s.end] }) : null); },
    inline: ctx => { const s = ctx.state, tea = teaOf(s), on = s.end > ctx.now;
      return on ? HStack(Text(tea.name + " tea"), Text({ date: s.end, style: "timer" })) : Text(isReady(ctx, s) ? tea.name + " tea is ready" : tea.name + " tea, " + tea.min + " min"); },
  },
  control: ctx => { const s = ctx.state, on = s.end > ctx.now; return { title: "Start or stop", value: on ? until(ctx, s.end) : teaOf(s).name + " tea", icon: "coffee", action: "toggle" }; },
};
