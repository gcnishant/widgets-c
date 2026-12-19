// Sketch Prompt: one drawing idea each day from the built-in list below. Tick Drew it when you've drawn it, and see the days you drew this week.
// The prompts were written for this widget.
const LIST = [
  ["Your coffee mug, from straight above"],
  ["The shoes you wore today"],
  ["A houseplant, leaf by leaf"],
  ["Your hand, holding a pencil"],
  ["A pile of keys"],
  ["A window and what you see through it"],
  ["A cloud that looks like an animal"],
  ["A cat curled up asleep"],
  ["A teapot with a face"],
  ["A bicycle, from memory"],
  ["The inside of your bag, emptied out"],
  ["A tree with no leaves"],
  ["A lighthouse at night"],
  ["A slice of cake"],
  ["A crumpled piece of paper"],
  ["Your favorite chair"],
  ["A snail on a leaf"],
  ["A street lamp in the rain"],
  ["A stack of books"],
  ["An open umbrella"],
  ["A fox in the snow"],
  ["A jar of buttons"],
  ["A paper boat on a puddle"],
  ["A mountain made of fruit"],
  ["A robot watering flowers"],
  ["A city skyline at sunset"],
  ["A pair of glasses on a table"],
  ["A spoon, and its reflection"],
  ["A sleeping dog"],
  ["Your toothbrush, very large"],
  ["A bird on a wire"],
  ["A pinecone, up close"],
  ["A house in a bottle"],
  ["A hot air balloon"],
  ["An apple cut in half"],
  ["A dragon the size of a mouse"],
  ["A kitchen sink with dishes"],
  ["A cactus wearing a hat"],
  ["A boat on a calm lake"],
  ["A face, drawn in one line"],
  ["A bowl of noodles"],
  ["A whale in the sky"],
  ["A tiny shop on a busy street"],
  ["A sneaker, drawn from three sides"],
  ["A garden gate"],
  ["A candle and its flame"],
  ["A rainy window with drops"],
  ["An owl at night"],
  ["Your own feet"],
  ["A bridge over a river"],
  ["A spider web with dew"],
  ["A bunch of grapes"],
  ["A castle on a cloud"],
  ["A shell on the sand"],
  ["A fish in a bowl"],
  ["A train going into a tunnel"],
  ["A sunflower turning to the sun"],
  ["A pile of autumn leaves"],
  ["An astronaut on a swing"],
  ["A pair of scissors, open"],
  ["A wooden ladder"],
  ["A frog on a lily pad"],
  ["A mug of hot chocolate with steam"],
  ["A treehouse"],
  ["A clock with no numbers"],
  ["A lemon, its peel half off"],
  ["A kite in the wind"],
  ["A cozy reading corner"],
  ["A banana, three ways"],
  ["A penguin in a scarf"],
  ["The view from your front door"],
  ["A paper lantern"],
  ["A sock lost under the bed"],
  ["A rocket made of cardboard"],
  ["A bee on a flower"],
  ["A loaf of bread, sliced"],
  ["Your phone, drawn very small"],
  ["A forest path"],
  ["A chair, drawn with your other hand"],
  ["A turtle carrying a tiny house"],
  ["A pair of headphones"],
  ["A rowboat on the sea"],
  ["A crescent moon over hills"],
  ["A ball of yarn and a cat"],
  ["A market stall of vegetables"],
  ["A mushroom village"],
  ["A bus stop in the morning"],
  ["An old key"],
  ["A hedgehog in a teacup"],
  ["A sailboat in a storm"],
  ["A stack of pancakes"],
  ["Your hand, open wide"],
  ["A watering can"],
  ["A mailbox with a letter"],
  ["A tent under the stars"],
  ["A tangle of headphone cables"],
  ["A greenhouse"],
  ["A giraffe looking in a window"],
  ["A pair of mittens"],
  ["A puddle that shows the sky"],
  ["A plate of sushi"],
  ["A sleepy volcano"],
  ["A garden snail race"],
  ["A fire escape with plants"],
  ["A bowl of fruit, lit from one side"],
];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Sketchbook page: white paper, graphite ink, an orange pencil mark for each day drawn.
const ORANGE = P("#C94A08", "#FF8A4C");
const { t, second, main, quiet, round, box, root, ground, ink } = system({ ground: P("#FFFFFF", "#1C1B19"), well: P("#F1EFEA", "#2A2925"), ink: P("#222222", "#F2EFE8"), gray: P("#222222B3", "#F2EFE8B3"), accent: ORANGE, muted: P("#2222229E", "#F2EFE88C") });

const N = LIST.length, STRIDE = 41;   // 41 shares no factor with the count, so each prompt comes once a round
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const skipOf = ctx => (ctx.state.day === today(ctx) ? ctx.state.skip ?? 0 : 0);
const at = k => (((k * STRIDE) % N) + N) % N;
// Another jumps half the list away each time, so it never shows tomorrow's item.
const now = ctx => at(today(ctx) + skipOf(ctx) * Math.floor(N / 2));
const drew = (ctx, day) => !!ctx.state.drew?.[day];
const week = ctx => weekOf(today(ctx));
const weekCount = ctx => week(ctx).filter(d => drew(ctx, d)).length;
// The week as 7 pencil marks: a filled orange stroke for a day drawn, a faint dot for one not drawn, a ring on today.
const marks = (ctx, w, h, labels) => { const d0 = today(ctx), names = weekdayLabels(ctx.locale), cw = Math.floor((w - 6 * 6) / 7);
  return ZStack({ label: count(weekCount(ctx), "day") + " drawn this week" }, HStack({ spacing: 6, width: w }, week(ctx).map((d, k) => VStack({ spacing: 4, width: cw },
    ZStack({ align: "bottom", width: cw, height: h }, Capsule({ fill: drew(ctx, d) ? ORANGE : { color: ink, opacity: 0.16 }, width: Math.min(cw, 10), height: drew(ctx, d) ? h : Math.min(cw, 10), border: d === d0 && !drew(ctx, d) ? { color: ORANGE, width: 2 } : undefined, accentable: drew(ctx, d) })),
    labels ? t(names[k], 13, d === d0 ? "semibold" : "regular", { color: d === d0 ? ink : { color: ink, opacity: 0.6 } }) : null)))); };
const tick = (ctx, o = {}) => { const done = drew(ctx, today(ctx));
  const icon = o.icon === null ? undefined : done ? "check" : "pencil-simple";
  return done ? quiet("Drawn", "toggle", {}, { height: 36, ...o, icon }) : main("Drew it", "toggle", {}, { height: 36, ...o, icon }); };
const another = ctx => round("arrow-right", "Another prompt", "another", {}, { color: ORANGE });
const back = ctx => round("arrow-counter-clockwise", "Back to today's prompt", "today", {}, { hidden: skipOf(ctx) === 0 });
const earlier = (ctx, h, n) => { const d0 = today(ctx);
  return List({ id: "earlier", spacing: 0 }, Header({ height: 32 }, t("Earlier days", 17, "semibold", { minScale: 0.8, ...LEFT })),
    Array.from({ length: n }, (_, k) => { const d = d0 - 1 - k, i = at(d);
      return HStack({ spacing: 12, height: h, maxWidth: "infinity" }, Icon(drew(ctx, d) ? "check-circle" : "circle", { font: 17, style: drew(ctx, d) ? "fill" : "regular", color: drew(ctx, d) ? ORANGE : { color: ink, opacity: 0.45 }, label: drew(ctx, d) ? "Drawn" : "Not drawn" }),
        t(LIST[i][0], 13, "regular", LEFT)); })); };
const month = (ctx, w) => { const d0 = today(ctx), days = daysFrom(d0 - 27, 28), n = days.filter(d => drew(ctx, d)).length;
  return box({ width: w, spacing: 8, cornerRadius: "concentric" }, HStack({ maxWidth: "infinity" }, t("Last 4 weeks", 15, "semibold"), Spacer(), second(count(n, "day") + " drawn", 15)),
    Dots({ data: days.map(d => (d > d0 ? null : drew(ctx, d) ? 1 : 0)), columns: 14, gap: 0.4, color: ORANGE, empty: { color: ink, opacity: 0.12 }, today: days.indexOf(d0), width: w - 24, height: Math.floor(2 * (w - 24) / 14 / 1.2), label: count(n, "day") + " drawn in the last 4 weeks" })); };

widget = {
  layout: 2,
  initialState: { day: null, skip: 0, drew: {} },
  refreshMinutes: 720,
  actions: {
    another(ctx) { const d = today(ctx); ctx.state.skip = (ctx.state.day === d ? ctx.state.skip ?? 0 : 0) + 1; ctx.state.day = d; },
    today(ctx) { ctx.state.skip = 0; ctx.state.day = today(ctx); },
    toggle(ctx) { const d = today(ctx), m = { ...(ctx.state.drew ?? {}) }; if (m[d]) delete m[d]; else m[d] = true;
      // Keep about a year of days.
      for (const k of Object.keys(m)) if (+k < d - 400) delete m[k]; ctx.state.drew = m; },
    drew(ctx) { const d = today(ctx); ctx.state.drew = { ...(ctx.state.drew ?? {}), [d]: true }; },
  },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["today", "drew"], medium: ["today", "drew"], large: ["drew"], extraLarge: ["drew"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, i = now(ctx), prompt = LIST[i][0], n = weekCount(ctx);
    const COL = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(COL, t(prompt, 17, "bold", { lineLimit: 3, ...LEFT, maxHeight: "infinity", frameAlign: "topLeading" }), Spacer({ minLength: 4 }),
      HStack({ spacing: 4, margin: { horizontal: -4, bottom: -4 } }, tick(ctx, { maxWidth: "infinity", icon: null }), another(ctx)));
    if (f === "medium") return VStack(COL, HStack({ spacing: 8 }, second("Today's sketch", 15, LEFT), second(count(n, "day") + " this week", 15)), Spacer({ minLength: 4, maxHeight: 6 }),
      t(prompt, 20, "bold", { lineLimit: 2, ...LEFT, maxHeight: "infinity", frameAlign: "topLeading" }), Spacer({ minLength: 4 }),
      HStack({ spacing: 8, margin: { trailing: -4, bottom: -4 } }, marks(ctx, 130, 32, false), Spacer({ minLength: 0 }), another(ctx), tick(ctx, { width: 116 })));
    const top = w => VStack({ align: "leading", spacing: 6, width: w },
      HStack({ spacing: 4, maxWidth: "infinity", margin: { trailing: -4 } }, second("Today's sketch", 15, LEFT), back(ctx), another(ctx)), t(prompt, 28, "bold", { lineLimit: 2, minScale: 0.8, height: 70, ...LEFT, frameAlign: "topLeading" }));
    const weekBlock = (w, h) => VStack({ align: "leading", spacing: 8, width: w }, HStack({ maxWidth: "infinity" }, t("This week", 15, "semibold"), Spacer(), second(count(n, "day") + " drawn", 15)), marks(ctx, w, h, true));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...COL, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(col), Spacer({ minLength: 12 }), weekBlock(col, 56), Spacer({ minLength: 12 }), tick(ctx, { maxWidth: "infinity", height: 40, margin: { horizontal: -4, bottom: -4 } })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, earlier(ctx, Math.floor((H - 40 - 32) / 5), 8))); }
    const xl = f === "extraLarge";
    if (!xl) return VStack(COL, top(W - 40), Spacer({ minLength: 12 }), weekBlock(W - 40, 72), Spacer({ minLength: 12 }), tick(ctx, { maxWidth: "infinity", height: 40, margin: { horizontal: -4, bottom: -4 } }));
    return VStack(COL, top(W - 40), Spacer({ minLength: 10 }), weekBlock(W - 40, 28), Spacer({ minLength: 12 }), month(ctx, W - 40), Spacer({ minLength: 8 }), earlier(ctx, 32, 8), Spacer({ minLength: 12 }), tick(ctx, { maxWidth: "infinity", height: 40, margin: { horizontal: -4, bottom: -4 } }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: weekCount(ctx), min: 0, max: 7, valueLabel: String(weekCount(ctx)), label: "Days drawn", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Sketch · " + weekCount(ctx) + " of 7 days", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text(LIST[now(ctx)][0], { font: 15, lineLimit: 2, maxWidth: "infinity", frameAlign: "leading" })),
    inline: ctx => Text("Sketched " + count(weekCount(ctx), "day") + " this week", { lineLimit: 1, minScale: 0.6 }),
  },
  control: ctx => ({ title: "Drew it", value: count(weekCount(ctx), "day") + " drawn", icon: "pencil-simple", action: "drew" }),
};
