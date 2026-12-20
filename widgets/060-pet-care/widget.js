// Pet Care: for each pet, whether it has been fed and walked today. Tap a task to tick it; the ticks clear at midnight.
// The pets below are placeholders: put in your own pets' names and the tasks each one needs. The widget makes no web requests.
const PETS = [
  { name: "Buddy", kind: "dog", tasks: ["Fed", "Walked"] },
  { name: "Luna", kind: "cat", tasks: ["Fed"] },
];
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, label ? t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }) : null);
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, design: "rounded", ...FULL } }; };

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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const PEACH = "#FED2A0";
const { t, second, main, quiet, well, ink, muted, root } = system({ ground: P("#930660", "#61073F"), well: P("#79014E", "#49022E"), ink: "#FFFFFF", gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: PEACH, muted: P("#FFFFFFBF", "#FFFFFF9E") });
const ICON = { dog: "dog", cat: "cat", bird: "bird", fish: "fish", rabbit: "rabbit" };

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const key = (p, task) => (PETS[p] ? PETS[p].name : p) + ":" + task;   // by name, so reordering PETS keeps each tick with its pet
const isDone = (ctx, day, p, task) => !!((ctx.state.log || {})[day] || {})[key(p, task)];
const all = () => PETS.flatMap((pet, p) => pet.tasks.map(task => ({ pet, p, task })));
const doneCount = (ctx, day) => all().filter(x => isDone(ctx, day, x.p, x.task)).length;
const petDone = (ctx, day, p) => PETS[p].tasks.every(task => isDone(ctx, day, p, task));
const nextUp = ctx => all().find(x => !isDone(ctx, todayOf(ctx), x.p, x.task));
const say = x => x.pet.name + ", " + x.task.toLowerCase();
const total = Math.max(1, all().length);

// the motif: each pet's tag, a round plate with its animal, peach when all its tasks are done
const tag = (ctx, p, d) => { const done = petDone(ctx, todayOf(ctx), p);
  return ZStack({ width: d, height: d }, Circle({ fill: done ? PEACH : well }), Icon(ICON[PETS[p].kind] || "paw-print", { font: d >= 60 ? 28 : 17, style: "fill", color: done ? "#61073F" : "#FFFFFF", label: PETS[p].name + (done ? ", all done" : "") })); };
// a task as a tick button: an empty ring when open, a filled check when done
const tick = (ctx, p, task, w, words = task) => { const done = isDone(ctx, todayOf(ctx), p, task);   // w: the card's width
  return Button({ action: "tick", args: { pet: p, task } }, HStack({ spacing: 6, height: 32, width: w, padding: { horizontal: 8 }, border: { color: { color: "#FFFFFF", opacity: done ? 0 : 0.35 }, width: 1 }, background: done ? { color: PEACH, opacity: 0.25 } : "clear", clip: "capsule" },
    Icon(done ? "check-circle" : "circle", { font: 17, style: done ? "fill" : undefined, color: done ? PEACH : "#FFFFFF", label: (words === task ? PETS[p].name + " " + task.toLowerCase() + ", " : "") + (done ? "done" : "not yet") }), t(words, 15, "semibold", { maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 }))); };
// a pet's card: its tag and name, then a tick for each of its tasks
const card = (ctx, p, w, d) => VStack({ align: "leading", spacing: 8, width: w, maxHeight: "infinity", frameAlign: "top" },
  HStack({ spacing: 8, maxWidth: "infinity" }, tag(ctx, p, d), t(PETS[p].name, 20, "bold", { minScale: 0.7, ...LEFT })),
  PETS[p].tasks.map(task => tick(ctx, p, task, w)));
const cards = (ctx, w, d) => HStack({ spacing: 16, align: "top", maxWidth: "infinity" }, PETS.map((_, p) => card(ctx, p, (w - 16 * (PETS.length - 1)) / Math.max(1, PETS.length), d)));
const clock = (ctx, ms) => new Intl.DateTimeFormat(ctx.locale, { timeZone: ctx.timeZone, hour: "numeric", minute: "2-digit", hour12: ctx.units?.hours === 12 }).format(new Date(ms));
// when each task was ticked today
const times = ctx => { const day = (ctx.state.log || {})[todayOf(ctx)] || {};
  return VStack({ align: "leading", spacing: 0, ...LEFT }, t("Today", 17, "semibold", { height: 32 }), all().map(x => { const at = day[key(x.p, x.task)];
    return HStack({ spacing: 8, height: 36, ...LEFT }, t(say(x)[0].toUpperCase() + say(x).slice(1), 15, "semibold", { minScale: 0.8, ...LEFT }), second(typeof at === "number" ? clock(ctx, at) : at ? "Done" : "Not yet", 15)); })); };
// the day's ring: it closes as the tasks are ticked, the count inside
const ring = (ctx, d) => { const n = doneCount(ctx, todayOf(ctx));
  return ZStack({ width: d, height: d, label: n + " of " + total + " pet tasks done today" }, Circle({ stroke: { color: "#FFFFFF", opacity: 0.2 }, lineWidth: 10, width: d - 10, height: d - 10 }),
    Circle({ stroke: PEACH, lineWidth: 10, trim: [0, total ? n / total : 0], rotation: -90, lineCap: "round", width: d - 10, height: d - 10, accentable: true }),
    VStack({ spacing: 0 }, t(n + " of " + total, 28, "bold"), second("done", 15))); };
const summary = ctx => { const n = doneCount(ctx, todayOf(ctx)); return n >= total ? "All done today" : n + " of " + total + " done"; };
// the week: a dot for each pet and day, filled when all its tasks were done
const week = (ctx, w) => { const t0 = todayOf(ctx), days = Array.from({ length: 7 }, (_, i) => t0 - 6 + i);
  return VStack({ align: "leading", spacing: 6, ...LEFT }, t("This week", 17, "semibold", { height: 32 }),
    PETS.map((pet, p) => HStack({ spacing: 8, height: 32, ...LEFT }, t(pet.name, 15, "regular", { color: muted, width: 72, frameAlign: "leading", minScale: 0.8 }),
      Dots({ data: days.map(d => petDone(ctx, d, p) ? 1 : 0), columns: 7, gap: 0.6, color: PEACH, empty: { color: "#FFFFFF", opacity: 0.2 }, today: 6, width: w - 80, height: (w - 80) / (7 + 6 * 0.6), label: pet.name + ", " + days.filter(d => petDone(ctx, d, p)).length + " of 7 days all done" }))),
    HStack({ spacing: 8, ...LEFT }, Spacer({ minLength: 72, maxWidth: 72 }), HStack({ spacing: 0, width: w - 80 }, days.map(d => t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === t0 ? "semibold" : "regular", { color: d === t0 ? ink : muted, maxWidth: "infinity" }))))); };

widget = {
  layout: 2,
  initialState: { log: {}, last: null },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    undo(ctx) { const l = ctx.state.last, d = todayOf(ctx); if (!l || l.day !== d) return; const log = { ...(ctx.state.log || {}) }, day = { ...(log[d] || {}) }; delete day[key(l.pet, l.task)]; log[d] = day; ctx.state.log = log; ctx.state.last = null; },
    tick(ctx, args) { const p = +args?.pet, task = args?.task; if (!PETS[p] || !PETS[p].tasks.includes(task)) return;
      const d = todayOf(ctx), log = { ...(ctx.state.log || {}) }, day = { ...(log[d] || {}) };
      if (day[key(p, task)]) { if (args?.value !== true) delete day[key(p, task)]; } else {   // value true only ticks: a stale small button never unticks
      day[key(p, task)] = ctx.now; ctx.state.last = { day: d, pet: p, task }; }
      log[d] = day; for (const k of Object.keys(log)) if (+k < d - 30) delete log[k]; ctx.state.log = log; },
  },
  render(ctx) {
    const f = ctx.family, col = { ...root, align: "leading", spacing: 0 }, x = nextUp(ctx);
    if (f === "small") return VStack(col, second("Pets"), t(summary(ctx), 20, "bold", { minScale: 0.8, lineLimit: 2, ...LEFT }), Spacer({ minLength: 4 }),
      second(x ? "Next: " + x.pet.name : "See you tomorrow", 15, { minScale: 0.8, ...LEFT }), Spacer({ minLength: 8 }),
      VStack({ margin: { horizontal: -4, bottom: -4 } }, x ? main(x.task, "tick", { pet: x.p, task: x.task, value: true }, { icon: "circle", height: 36, maxWidth: "infinity", label: say(x) })
        : quiet("Undo", "undo", null, { icon: "arrow-bend-up-left", height: 36, maxWidth: "infinity" })));
    if (f === "medium") return HStack({ ...root, spacing: 16, align: "top" },
      ring(ctx, 122),
      VStack({ spacing: 6, maxWidth: "infinity", maxHeight: "infinity", frameAlign: "top" }, all().slice(0, 3).map(x => tick(ctx, x.p, x.task, 160, x.pet.name + " " + x.task.toLowerCase()))));
    const head = HStack({ spacing: 8, ...LEFT }, VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, second("Pets today"), t(summary(ctx), 28, "bold", { minScale: 0.8, accentable: true })));
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 0, ...FULL }, head, Spacer({ minLength: 16 }), cards(ctx, 335, 64)),
      VStack({ align: "leading", spacing: 0, ...FULL }, week(ctx, 335), Spacer({ minLength: 12 }), times(ctx)));
    if (f === "large") return VStack(col, t(summary(ctx), 20, "bold", { minScale: 0.8, accentable: true, ...LEFT }), Spacer({ minLength: 12, maxHeight: 12 }), cards(ctx, 302, 48), Spacer({ minLength: 12, maxHeight: 16 }), week(ctx, 302), Spacer({ minLength: 0 }));
    return VStack(col, head, Spacer({ minLength: 12, maxHeight: 16 }), cards(ctx, 302, 48), Spacer({ minLength: 16, maxHeight: 20 }), week(ctx, 302), Spacer({ minLength: 16, maxHeight: 20 }), times(ctx), Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  leftOut: { medium: ["undo"], large: ["undo"], extraLarge: ["undo"] },   // medium shows the first 3 tasks; with more pets, large shows them all
  lockScreen: {
    circular: ctx => Gauge({ value: doneCount(ctx, todayOf(ctx)), max: total, valueLabel: String(doneCount(ctx, todayOf(ctx))), label: "Pets", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Pets", { font: 15, weight: "semibold" }),
      Text(summary(ctx), { font: 15, lineLimit: 1 }), Text(nextUp(ctx) ? "Next: " + say(nextUp(ctx)) : "See you tomorrow", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text("Pets " + doneCount(ctx, todayOf(ctx)) + " of " + total + " done"),
  },
};
