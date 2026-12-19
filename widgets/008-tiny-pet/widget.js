// Tiny Pet: Byte, a little antenna blob that lives on the Home Screen. Feed it and play with it, or it gets grumpy.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GROUND = P("#FFC79B", "#3C1E01"), INK = P("#321800", "#FEEFE3"), ACCENT = P("#6B3900", "#FFB578");
const { t, second, main, quiet, round, box: panel, gray, muted, root: base } = system({ ground: GROUND, well: P("#FFB06E", "#512A01"), ink: INK, gray: P("#321800BF", "#FEEFE3B8"), accent: ACCENT, muted: P("#321800B8", "#FEEFE39E") });

// Dates (from start.js, as they are)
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);

// The pet
const NAME = "Byte", MAX = 5, FOOD_MS = 2.5 * 3600000, FUN_MS = 3 * 3600000;   // 1 food cell lasts 2.5 h, 1 fun cell 3 h
const FACE = "#2A1A0C";
const BODY = { gone: P("#BBAA9A", "#8F7F70"), happy: P("#5ED1B4", "#5ED1B4"), okay: P("#7CCFB9", "#56B89F"), hungry: P("#A9C8B3", "#7FA894"), bored: P("#A9C8B3", "#7FA894"), grumpy: P("#BBAA9A", "#8F7F70"), sleep: P("#7CCFB9", "#56B89F") };
const LED = { gone: P("#32180040", "#FEEFE340"), happy: "#22B35E", okay: "#22B35E", hungry: "#F0A020", bored: "#F0A020", grumpy: "#E5484D", sleep: P("#32180040", "#FEEFE340") };
const WORD = { gone: "Ran off", happy: "Happy", okay: "Okay", hungry: "Hungry", bored: "Bored", grumpy: "Grumpy", sleep: "Asleep" };
const ICON = { meal: "bowl-food", play: "tennis-ball", egg: "egg" };
const clamp = v => Math.max(0, Math.min(MAX, v));
const foodOf = ctx => clamp(ctx.state.food - (ctx.now - (ctx.state.foodAt || ctx.now)) / FOOD_MS);
const funOf = ctx => clamp(ctx.state.fun - (ctx.now - (ctx.state.funAt || ctx.now)) / FUN_MS);
const hourOf = ctx => Number(new Intl.DateTimeFormat("en-US", { timeZone: ctx.timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(ctx.now)));
const midnight = at => new Date(at).setHours(0, 0, 0, 0);
const fresh = ctx => !!ctx.state.say && ctx.now - ctx.state.sayAt < 60000;
const emptyAt = ctx => { const s = ctx.state; return Math.max((s.foodAt || ctx.now) + s.food * FOOD_MS, (s.funAt || ctx.now) + s.fun * FUN_MS); };   // when both meters hit 0
const goneOf = ctx => !!ctx.state.born && ctx.now >= emptyAt(ctx) + DAY;   // a whole day with no food and no fun: Byte wanders off
const moodOf = ctx => { if (goneOf(ctx)) return "gone"; const f = Math.ceil(foodOf(ctx)), g = Math.ceil(funOf(ctx)), hr = hourOf(ctx);
  if ((hr >= 22 || hr < 7) && !fresh(ctx)) return "sleep";
  return f === 0 || g === 0 ? "grumpy" : f <= 1 ? "hungry" : g <= 1 ? "bored" : f >= 4 && g >= 4 ? "happy" : "okay"; };
const egg = ctx => ({ born: ctx.now, food: 3, foodAt: ctx.now, fun: 3, funAt: ctx.now, log: [{ k: "egg", t: "Hatched", at: ctx.now }], days: {}, hop: 0, say: "Hello!", sayAt: ctx.now });
const hatch = ctx => { if (!ctx.state.born) Object.assign(ctx.state, egg(ctx)); };
const note = (ctx, k, title, say) => { const s = ctx.state; if (k) s.log = [{ k, t: title, at: ctx.now }, ...s.log].slice(0, 12); s.say = say; s.sayAt = ctx.now; };
const tally = (ctx, i) => { const s = ctx.state, d = dayOf(ctx.now, ctx.timeZone); s.days[d] = s.days[d] || [0, 0]; s.days[d][i]++; for (const k of Object.keys(s.days)) if (+k < d - 40) delete s.days[k]; };

// Byte, drawn from shapes in a square of s points
const pet = (mood, hop, s, label) => {
  const at = (x, y, w, h, node) => box(x * s, y * s, w * s, h * s, node), body = BODY[mood];
  const mouth = { happy: [["M", 0.4, 0.6], ["Q", 0.5, 0.73, 0.6, 0.6]], okay: [["M", 0.43, 0.62], ["Q", 0.5, 0.67, 0.57, 0.62]], hungry: [["M", 0.545, 0.64], ["A", 0.5, 0.64, 0.045, 0, 359]],
    bored: [["M", 0.42, 0.64], ["L", 0.58, 0.64]], gone: [], grumpy: [["M", 0.41, 0.68], ["Q", 0.5, 0.58, 0.59, 0.68], ["M", 0.29, 0.35], ["L", 0.42, 0.4], ["M", 0.71, 0.35], ["L", 0.58, 0.4]], sleep: [["M", 0.45, 0.64], ["Q", 0.5, 0.67, 0.55, 0.64]] }[mood];
  const eyes = mood === "sleep" ? [at(0.3, 0.455, 0.14, 0.035, Capsule({ fill: FACE })), at(0.56, 0.455, 0.14, 0.035, Capsule({ fill: FACE }))]
    : [at(0.32, 0.42, 0.1, 0.1, Circle({ fill: FACE })), at(0.58, 0.42, 0.1, 0.1, Circle({ fill: FACE }))];
  if (mood === "gone") return ZStack({ align: "topLeading", width: s, height: s, label }, at(0.26, 0.2, 0.48, 0.64, Ellipse({ fill: { color: FACE, opacity: 0.18 } })), at(0.2, 0.82, 0.6, 0.06, Capsule({ fill: { color: FACE, opacity: 0.12 } })));   // only an egg is left
  return ZStack({ align: "topLeading", width: s, height: s, label },
    ZStack({ align: "topLeading", width: s, height: s, offset: { x: 0, y: hop ? -0.05 * s : 0 }, animation: { curve: "bouncy", value: hop } },
      at(0.4825, 0.1, 0.035, 0.14, Capsule({ fill: FACE })),
      at(0.43, 0, 0.14, 0.14, Circle({ fill: LED[mood] })),
      at(0.24, 0.78, 0.18, 0.12, Capsule({ fill: body })), at(0.58, 0.78, 0.18, 0.12, Capsule({ fill: body })),
      at(0.08, 0.22, 0.84, 0.62, RoundedRectangle({ radius: 0.28 * s, fill: body })),
      mood === "happy" ? [at(0.21, 0.54, 0.09, 0.07, Ellipse({ fill: "#F2789A" })), at(0.7, 0.54, 0.09, 0.07, Ellipse({ fill: "#F2789A" }))] : null,
      eyes,
      Path({ d: mouth, width: s, height: s, stroke: FACE, lineWidth: Math.max(2, s * 0.035), lineCap: "round" })));
};
// A meter: 5 cells for food or fun
const meter = (icon, name, v, cw, ch, words) => { const n = Math.ceil(v);
  return HStack({ spacing: words ? 6 : 4 }, Icon(icon, { font: 17, color: ACCENT, style: "fill" }), words ? second(name, 15, { width: 38, frameAlign: "leading" }) : null,
    HStack({ spacing: 3, label: name + " " + n + " of 5" }, [0, 1, 2, 3, 4].map(i => Capsule({ fill: i < n ? ACCENT : { color: INK, opacity: 0.18 }, width: cw, height: ch })))); };

widget = {
  layout: 2,
  initialState: { born: 0, food: 3, foodAt: 0, fun: 3, funAt: 0, log: [], days: {}, hop: 0, say: "", sayAt: 0 },
  refreshMinutes: 360,
  async load(ctx) { hatch(ctx); },
  timeline(ctx) { const s = ctx.state, out = [], d = new Date(ctx.now), day = (n, h) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h).getTime() + 1000;
    for (let k = Math.ceil(foodOf(ctx)) - 1; k >= 0; k--) out.push((s.foodAt || ctx.now) + (s.food - k) * FOOD_MS + 1000);
    for (let k = Math.ceil(funOf(ctx)) - 1; k >= 0; k--) out.push((s.funAt || ctx.now) + (s.fun - k) * FUN_MS + 1000);
    out.push(emptyAt(ctx) + DAY + 1000, s.sayAt + 61000, day(0, 7), day(0, 22), day(1, 0), day(1, 7), day(1, 22));
    return [...new Set(out)].filter(at => at > ctx.now).sort((a, b) => a - b).slice(0, 40).map(at => ({ at, state: { hop: 0 } })); },
  actions: {
    feed(ctx) { hatch(ctx); if (goneOf(ctx)) return; const s = ctx.state, f = foodOf(ctx);
      if (f > MAX - 1) return note(ctx, null, "", s.say === "Full!" && fresh(ctx) ? "No more!" : "Full!");
      s.food = Math.min(MAX, f + 2); s.foodAt = ctx.now; s.hop = 0; tally(ctx, 0); note(ctx, "meal", "Fed", "Yum!"); },
    play(ctx) { hatch(ctx); if (goneOf(ctx)) return; const s = ctx.state, f = foodOf(ctx), g = funOf(ctx);
      if (f <= 0) return note(ctx, null, "", "Feed me!");
      if (g > MAX - 1) return note(ctx, null, "", "So tired!");
      s.fun = Math.min(MAX, g + 2); s.funAt = ctx.now; s.food = Math.max(0, f - 0.5); s.foodAt = ctx.now; s.hop = s.hop ? 0 : 1; tally(ctx, 1); note(ctx, "play", "Played", "Whee!"); },
    restart(ctx) { Object.assign(ctx.state, egg(ctx)); },
  },
  control: ctx => ({ title: "Feed " + NAME, value: goneOf(ctx) ? NAME + " ran off" : NAME + " is " + WORD[moodOf(ctx)].toLowerCase(), icon: "fork-knife", action: "feed" }),
  extraWide: ctx => widget.render(ctx),
  render(ctx) { const W = ctx.width, H = ctx.height, f = ctx.family, s = ctx.state, w = W - 40, h = H - 40;
    const mood = moodOf(ctx), gone = mood === "gone", word = fresh(ctx) ? s.say : WORD[mood], food = foodOf(ctx), fun = funOf(ctx);
    const age = "Day " + (Math.round((midnight(ctx.now) - midnight(s.born || ctx.now)) / DAY) + 1), look = gone ? NAME + " ran off, an egg is left" : NAME + " looks " + WORD[mood].toLowerCase();
    const root = { ...base, design: "rounded" }, d = 36;
    const clock = (ms, long) => new Intl.DateTimeFormat(ctx.locale, { ...(long ? { weekday: "short" } : {}), hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
    const log = s.log.length ? s.log : [{ k: "egg", t: "Hatched", at: ctx.now }];
    const key = (action, icon, label) => Button({ action, style: "plain" }, Icon(icon, { label, font: 17, width: d, height: d, clip: "circle",
      ...(action === "feed" ? { style: "fill", color: GROUND, background: INK } : action === "play" ? { style: "bold", color: INK, border: { color: { color: INK, opacity: 0.2 }, width: 1 } } : { color: gray, clip: undefined, frameAlign: "bottomTrailing", padding: { trailing: 4, bottom: 4 } }) }));
    const keys = [key("feed", "bowl-food", "Feed"), key("play", "tennis-ball", "Play"), key("restart", "arrow-counter-clockwise", "Start over")];
    const info = (font, cw, ch) => VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "leading" },
      VStack({ align: "leading", spacing: 2 }, second(NAME + " \u00B7 " + age), t(word, font, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 })),
      Spacer({ minLength: 0 }), gone ? second("It left an egg", 15) : [meter("bowl-food", "Food", food, cw, ch, true), meter("tennis-ball", "Fun", fun, cw, ch, true)]);
    const row = (e, rh) => HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, Icon(ICON[e.k], { font: 17, color: ACCENT }), t(e.t, 15, "semibold", LEFT), second(clock(e.at, true), 15, { fixedSize: true }));
    const diary = rh => List({ id: "diary", spacing: 2 }, Header({ height: 24 }, t("Diary", 17, "semibold", LEFT)), log.map(e => row(e, rh)));
    const fit = room => room / Math.min(Math.floor(room / 36), Math.max(3, log.length)) - 2;
    const buttons = gone ? HStack({ height: 40, margin: { horizontal: -4 } }, main("Hatch a new egg", "restart", undefined, { icon: "egg", maxWidth: "infinity" })) : HStack({ spacing: 8, height: 40, margin: { horizontal: -4 } }, main("Feed", "feed", undefined, { icon: "bowl-food", maxWidth: "infinity" }), quiet("Play", "play", undefined, { icon: "tennis-ball", maxWidth: "infinity", height: 40 }),
      round("arrow-counter-clockwise", "Start over", "restart", undefined, { width: 40, height: 40, clip: "circle", border: { color: { color: INK, opacity: 0.2 }, width: 1 } }));
    const week = (cw, corner) => { const today = dayOf(ctx.now, ctx.timeZone), days = daysFrom(today - 6, 7), v = days.map(x => s.days[x] || [0, 0]);
      const meals = v.reduce((a, x) => a + x[0], 0), plays = v.reduce((a, x) => a + x[1], 0);
      return panel({ spacing: 8, maxWidth: "infinity", ...(corner ? { cornerRadius: "concentric" } : { margin: { horizontal: -4 } }) }, HStack(t("This week", 15, "semibold", LEFT), second(count(meals, "meal") + ", " + count(plays, "play"), 13, { fixedSize: true })),
        HStack({ spacing: 0 }, days.map((x, i) => VStack({ spacing: 4, width: cw },
          ZStack({ align: "bottom", width: 12, height: 36, label: sayDay(x, ctx.locale, { weekday: "long" }) + ", " + count(v[i][0] + v[i][1], "visit") },
            Capsule({ fill: v[i][0] + v[i][1] > 0 || x === today ? ACCENT : { color: INK, opacity: 0.2 }, width: 10, height: Math.max(10, Math.min(1, (v[i][0] + v[i][1]) / 6) * 36) })),
          t(sayDay(x, ctx.locale, { weekday: "narrow" }), 13, x === today ? "semibold" : "regular", { color: x === today ? INK : muted }))))); };
    if (f === "small") { const top = h + 4 - d - 8;
      return VStack({ ...root, spacing: 8 },
        VStack({ spacing: 4, height: top, maxWidth: "infinity" },
          HStack({ maxWidth: "infinity", height: 18 }, t(word, 15, "semibold", LEFT), second(age, 13, { fixedSize: true })),
          HStack({ spacing: 8, maxHeight: "infinity" }, pet(mood, s.hop, 56, look), VStack({ align: "leading", spacing: 10 }, meter("bowl-food", "Food", food, 4, 10), meter("tennis-ball", "Fun", fun, 4, 10)))),
        gone ? HStack({ height: d, margin: { horizontal: -4, bottom: -4 } }, main("New egg", "restart", undefined, { icon: "egg", height: d, maxWidth: "infinity" })) : HStack({ spacing: 16, height: d, margin: { bottom: -4 } }, keys.slice(0, 2))); }
    if (f === "medium")
      return HStack({ ...root, spacing: 12 }, VStack({ margin: { leading: -4 } }, pet(mood, s.hop, h, look)), info(28, 9, 10),
        VStack({ spacing: (h + 8 - 3 * d) / 2, width: d, margin: { vertical: -4, trailing: -4 } }, gone ? [keys[2]] : keys));
    if (f === "extraWide") { const ps = 170;
      return HStack({ ...root, spacing: 32, padding: { horizontal: 4, top: 4 } },
        VStack({ spacing: 16, ...FULL }, HStack({ spacing: 16, ...FULL }, pet(mood, s.hop, ps, look), info(28, 11, 12)), buttons),
        VStack({ spacing: 16, ...FULL }, week(((W - 40 - 32) / 2 - 24) / 7, true), diary(fit(h + 4 - 106 - 16 - 24 - 16)))); }
    const xl = f === "extraLarge", top = xl ? 160 : 112, strip = xl ? 106 + 16 : 0, room = h + 4 - top - strip - 40 - 32 - 24;
    return VStack({ ...root, spacing: 16, padding: { horizontal: 4, top: 4 } },
      HStack({ spacing: 16, height: top, maxWidth: "infinity" }, pet(mood, s.hop, Math.min(top, w - 16 - 142), look), info(28, 11, 12)),
      xl ? week((w - 24) / 7) : null,
      buttons,
      diary(fit(room)));
  },
};
