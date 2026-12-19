// Journal Prompt: one built-in prompt a day, Another for a different one, and a "Wrote it" mark for today.
// All prompts are original. Nothing the person writes is stored: only which days they marked.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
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
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;

const PROMPTS = [
  "What made you smile today?", "Describe your morning in five words.", "What small thing are you looking forward to?", "Write about a meal you still remember.",
  "What did you notice on your last walk?", "Name three sounds you heard today.", "What would you do with a free afternoon?", "Describe the view from your window.",
  "What is something you learned this week?", "Write a note to yourself a year from now.", "Which song fits your mood right now?", "Where is a place you feel calm?",
  "Describe a favorite room from when you were small.", "What is a habit you are proud of?", "Write about a friend who makes you laugh.", "What is the best advice you ever got?",
  "What would a perfect Sunday look like?", "Describe today's weather as a feeling.", "What is a book you would read again?", "What is something you made with your hands?",
  "Write about a time you tried something new.", "What does your ideal desk look like?", "Which season suits you best, and why?", "What is a word you love the sound of?",
  "Describe a smell that takes you back.", "What question do you wish people asked you?", "Write about a small kindness you saw.", "What would you tell your younger self?",
  "What is on your mind as the day starts?", "What is one thing to remember about today?", "Describe a street you know well.", "What is a skill you would like to learn?",
  "Write about your favorite way to rest.", "What is a tradition you enjoy?", "Describe a color you saw today.", "What made today different from yesterday?",
  "Write about a trip you would love to take.", "What is a compliment you still remember?", "What are you curious about lately?", "Describe your perfect cup of tea or coffee.",
  "What is a small win from this week?", "Write about a game you loved as a kid.", "What always cheers you up?", "Describe someone you admire in three lines.",
  "What would you name your own café?", "What is one thing you could say no to?", "Write about the last time you laughed hard.", "What does home mean to you?",
  "Describe your favorite time of day.", "What object would you never give away?", "What is a plan you have for the weekend?", "Write a short letter to a friend you miss.",
  "What is something you changed your mind about?", "Describe a tree you often walk past.", "What hobby would you like to pick up?", "What is the most peaceful sound you know?",
  "Write about a recent talk you enjoyed.", "What movie scene do you often think about?", "What are three things on your desk right now?", "Describe the last thing you cooked.",
  "What is one goal for this month?", "Write about a moment you felt brave.", "What does a good day feel like?", "What are you getting better at?",
  "Describe your neighborhood to a stranger.", "What is a gift you loved giving?", "Write about a time you got lost.", "What would you do with no plans today?",
  "What is a quote you keep coming back to?", "Describe the sky right now.", "What is a little luxury you enjoy?", "Write about a teacher you remember.",
  "What would you put in a time capsule?", "What is a place you want to see again?", "Describe your favorite pair of shoes.", "What do you do better than most people?",
  "Write about a rainy day you enjoyed.", "What is one thing you can let go of today?", "What made you feel proud recently?", "Describe a photo you took that you like.",
  "What is your favorite thing about mornings?", "Write about a surprise that went well.", "What would you like to do more often?", "What is a small change that helped you?",
  "Describe a vacation you remember.", "What is a question you keep thinking about?", "Write about an animal you have met.", "What is a talent of someone close to you?",
  "What are you looking forward to this year?", "Describe the best bench or seat you know.", "What sound means summer to you?", "Write about a time you helped someone.",
  "What is a recipe you want to try?", "What would your perfect bookshop have?", "Describe something you saw for the first time.", "What routine makes your day easier?",
  "Write about a favorite piece of clothing.", "What small thing went right today?", "What do you want to spend more time on?", "Describe a market or shop you like.",
  "What is a lesson a friend taught you?", "Write about the first job you had.", "What would you invent if you could?", "What view do you never get tired of?",
  "Describe your evening so far.", "What letter would you like to receive?", "Write about a time you were patient.", "What song do you know every word of?",
  "What is your favorite thing to do outside?", "Describe a path or road you like.", "What are you thankful for today?", "Write about a photo on your wall or phone.",
  "What do you want to try before the year ends?", "What story do your people like to retell?", "Describe a cozy corner you know.", "What small risk are you glad you took?",
  "Write about your favorite snack.", "What did you make time for today?", "What city would you like to live in?", "Describe a sunset you remember.",
  "What piece of music calms you?", "Write about a neighbor you know.", "What is a dream you had lately?", "What is the kindest thing you did this week?",
  "Describe today in one long sentence.", "What plant or flower do you like?", "Write about feeling at home somewhere new.", "What board or card game do you enjoy?",
];
const N = PROMPTS.length;
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" }, LOW = { horizontal: -4, bottom: -4 };
const out = (margin, button) => VStack({ margin }, button);
const ACCENT = "#FED2A0", INK = "#FFFFFF";
const { t, second, main, quiet, pair, root } = system({ ground: P("#930660", "#61073F"), well: P("#79014E", "#49022E"), ink: INK, gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: ACCENT, muted: P("#FFFFFFBF", "#FFFFFF9E") });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const firstWeekday = locale => (/^(en-US|en-CA|ja|he|pt-BR|es-MX|ko|zh-TW)/.test(locale || "") ? 0 : 1);
const pick = (day, skip) => PROMPTS[((dayOfYear(day) - 1 + skip) % N + N) % N];
const view = ctx => {
  const s = ctx.state, today = todayOf(ctx), skip = s.skipDay === today ? s.skip : 0, wrote = s.wrote || {};
  const week = weekOf(today, firstWeekday(ctx.locale)), n = week.filter(d => d <= today && wrote[d]).length;
  return { today, skip, done: !!wrote[today], week, n, wrote, prompt: pick(today, skip) };
};

// the margin line of a ruled page beside the prompt
const margin = h => Capsule({ fill: ACCENT, width: 3, height: h });
const promptBlock = (text, font, lines, h) => HStack({ align: "top", spacing: 12, height: h, ...LEFT },
  margin(h), t(text, font, "bold", { lineLimit: lines, minScale: font > 20 ? 0.75 : 0.87, height: h, ...LEFT, frameAlign: "topLeading", accentable: true }));
const wroteBtn = (v, big) => (big ? main : quiet)("Wrote it", "wrote", { value: !v.done }, { icon: v.done ? "check-circle" : "circle", label: v.done ? "Done" : "Not done", ...WIDE });
const anotherBtn = o => quiet("Another", "another", undefined, { icon: "shuffle", ...o });
const weekRow = (ctx, v) => HStack({ spacing: 0, ...WIDE }, v.week.map(d => {
  const on = !!v.wrote[d], isToday = d === v.today;
  return VStack({ spacing: 4, ...WIDE },
    t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, isToday ? "bold" : "regular", { color: isToday ? INK : { color: INK, opacity: 0.6 } }),
    Circle({ fill: on ? ACCENT : { color: INK, opacity: 0.18 }, width: 16, height: 16, border: isToday && !on ? { color: INK, width: 2 } : undefined, label: sayDay(d, ctx.locale, { weekday: "long" }) + (on ? ", written" : ", not written") }));
}));
const weekMarks = v => Dots({ data: v.week.map(d => (v.wrote[d] ? 1 : 0)), columns: 7, gap: 0.4, color: ACCENT, empty: { color: INK, opacity: 0.18 }, today: v.week.indexOf(v.today), width: 82, height: 10, label: count(v.n, "day") + " written this week" });
const weekBlock = (ctx, v) => VStack({ align: "leading", spacing: 8, ...LEFT },
  second(count(v.n, "day") + " written this week", 15, { contentTransition: "numericText" }), weekRow(ctx, v));
const label = (ctx, v) => HStack({ spacing: 8, ...LEFT }, Icon("pencil-simple", { font: 17, color: ACCENT, style: "duotone", fill: ACCENT }), second("Today's prompt"), Spacer(), second(sayDay(v.today, ctx.locale), 15, { color: { color: INK, opacity: 0.7 } }));
const nearBlock = (ctx, v) => VStack({ align: "leading", spacing: 16, ...LEFT },
  pair("Yesterday", null), t(pick(v.today - 1, 0), 15, "regular", { color: P("#FFFFFFC7", "#FFFFFFB8"), lineLimit: 2, ...LEFT, padding: { top: -10 } }),
  pair("Tomorrow", null), t(pick(v.today + 1, 0), 15, "regular", { color: P("#FFFFFFC7", "#FFFFFFB8"), lineLimit: 2, ...LEFT, padding: { top: -10 } }));
const buttons = v => out(LOW, HStack({ spacing: 8, ...WIDE }, wroteBtn(v, true), anotherBtn({ height: 40 })));

widget = {
  layout: 2,
  initialState: { skip: 0, skipDay: null, wrote: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    another(ctx) { const s = ctx.state, today = todayOf(ctx); if (s.skipDay !== today) { s.skip = 0; s.skipDay = today; } s.skip = (s.skip + 1) % N; },
    wrote(ctx, args) {
      const s = ctx.state, today = todayOf(ctx), w = { ...(s.wrote || {}) }, on = args?.value ?? !w[today];
      if (on) w[today] = true; else delete w[today];
      for (const k of Object.keys(w)) if (+k < today - 60) delete w[k];
      s.wrote = w;
    },
  },
  render(ctx) {
    const f = ctx.family, v = view(ctx), col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, promptBlock(v.prompt, v.prompt.length > 36 ? 13 : 15, 4, 82), Spacer({ minLength: 8 }),
      out(LOW, HStack({ spacing: 8, ...WIDE }, quiet("Another", "another", undefined, { padding: { horizontal: 8 }, ...WIDE }),
        Button({ action: "wrote", args: { value: !v.done } }, Icon(v.done ? "check-circle" : "circle", { font: 20, style: v.done ? "fill" : undefined, color: v.done ? ACCENT : INK, width: 36, height: 32, label: v.done ? "Wrote it today, done" : "Wrote it today, not yet", border: { color: { color: INK, opacity: 0.2 }, width: 1 }, clip: "capsule" })))));
    if (f === "medium") return VStack(col,
      HStack({ spacing: 8, ...LEFT }, Icon("pencil-simple", { font: 17, color: ACCENT, style: "duotone", fill: ACCENT }), second(count(v.n, "day") + " this week", 15, { contentTransition: "numericText" }), Spacer(), weekMarks(v)),
      Spacer({ minLength: 6, maxHeight: 6 }), promptBlock(v.prompt, 20, 2, 52), Spacer({ minLength: 8 }),
      out(LOW, HStack({ spacing: 8, ...WIDE }, wroteBtn(v, false), anotherBtn({ ...WIDE }))));
    const hero = [label(ctx, v), Spacer({ minLength: 12, maxHeight: 12 }), promptBlock(v.prompt, 28, 4, 146)];
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, hero, Spacer({ minLength: 16 }), buttons(v)),
      VStack({ align: "leading", spacing: 0, ...FULL }, weekBlock(ctx, v), Spacer({ minLength: 24, maxHeight: 24 }), nearBlock(ctx, v), Spacer()));
    return VStack(col, hero, Spacer({ minLength: 16, maxHeight: 16 }), weekBlock(ctx, v),
      f === "extraLarge" ? [Spacer({ minLength: 24, maxHeight: 24 }), nearBlock(ctx, v)] : null, Spacer({ minLength: 16 }), buttons(v));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx); return Gauge({ value: v.n, min: 0, max: 7, valueLabel: String(v.n), label: "Days", style: "circularCapacity" }); },
    rectangular: ctx => { const v = view(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon("pencil-simple", { font: 14, style: "fill" }), Text("Journal", { font: 15, weight: "semibold", lineLimit: 1 })),
      Text(v.done ? "Wrote today" : "Not written yet", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(count(v.n, "day") + " this week", { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => Text("Journal · " + count(view(ctx).n, "day") + " written"),
  },
  control: ctx => { const v = view(ctx); return { title: "Log writing", value: v.done ? "Done today" : "Not yet today", icon: "pencil-simple", action: "wrote", args: { value: true } }; },
};
