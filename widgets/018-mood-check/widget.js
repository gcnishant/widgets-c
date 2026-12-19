// Mood Check: tap a face once a day and see your week. Tap the same face again to clear it, or another to change it.
const MOODS = [{ word: "Rough", icon: "smiley-sad" }, { word: "Low", icon: "smiley-nervous" }, { word: "Okay", icon: "smiley-meh" }, { word: "Good", icon: "smiley" }, { word: "Great", icon: "smiley-wink" }];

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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// Sticker row on soft sky blue: the chosen sticker solid deep blue, the others pale wells.
const GROUND = P("#EEF4FF", "#0D1428"), WELL = P("#D6E3FF", "#1E2A4D"), INK = P("#15254A", "#E6ECFF"), GRAY = P("#15254AB3", "#E6ECFFB3"), MUTED = P("#15254A9E", "#E6ECFF8C"), BLUE = P("#2F5BD3", "#7FA2FF"), ON_BLUE = P("#FFFFFF", "#0D1428");
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, tint: BLUE, color: INK, lineGap: 3, padding: 4, design: "rounded", ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const moodOn = (ctx, d) => ctx.state.log[d] ?? 0;   // 1 to 5, 0 when not logged
const today = ctx => moodOn(ctx, todayOf(ctx));
const days7 = ctx => Array.from({ length: 7 }, (_, i) => todayOf(ctx) - 6 + i);
const logged = (ctx, n) => Array.from({ length: n }, (_, i) => moodOn(ctx, todayOf(ctx) - i)).filter(Boolean).length;

// A sticker you can tap: solid blue once chosen.
const sticker = (ctx, i, size) => { const on = today(ctx) === i + 1, m = MOODS[i];
  return Button({ action: "pick", args: { mood: i + 1 }, label: on ? m.word + ", chosen" : m.word }, ZStack({ width: size, height: size },
    Circle({ fill: on ? BLUE : WELL, width: size, height: size, accentable: on }),
    Icon(m.icon, { font: size >= 44 ? 28 : 17, style: on ? "fill" : undefined, weight: "semibold", color: on ? ON_BLUE : INK, privacy: true }))); };
const stickers = (ctx, size, w) => HStack({ spacing: 0, width: w }, MOODS.map((m, i) => [i ? Spacer({ minLength: 4 }) : null, sticker(ctx, i, size)]));
// The week: a small face for each logged day, a dot for an empty one.
const week = (ctx, w, size) => HStack({ spacing: 0, width: w }, days7(ctx).map((d, i) => { const v = moodOn(ctx, d), isToday = d === todayOf(ctx);
  return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: size + 4 },
    ZStack({ width: size, height: size, privacy: true, label: v ? MOODS[v - 1].word : "Not logged" }, Circle({ fill: v ? BLUE : WELL, width: v ? size : size / 2.5, height: v ? size : size / 2.5 }), v && size >= 26 ? Icon(MOODS[v - 1].icon, { font: 17, style: "fill", color: ON_BLUE }) : null),
    t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, isToday ? "bold" : "regular", { color: isToday ? INK : MUTED }))]; }));
const word = ctx => (today(ctx) ? MOODS[today(ctx) - 1].word : "Not yet");
const hero = (ctx, font) => VStack({ align: "leading", spacing: 2, ...LEFT }, second("Mood today"), t(word(ctx), font, "bold", { privacy: true, accentable: true, contentTransition: "numericText", ...LEFT }));
// The last 4 weeks: how many days of each mood.
const breakdown = (ctx, w) => { const d0 = todayOf(ctx), tally = MOODS.map((m, i) => Array.from({ length: 28 }, (_, k) => moodOn(ctx, d0 - k)).filter(v => v === i + 1).length), most = Math.max(1, ...tally);
  return VStack({ align: "leading", spacing: 8, width: w }, HStack({ maxWidth: "infinity" }, t("Last 4 weeks", 15, "semibold"), Spacer(), second(count(logged(ctx, 28), "day") + " logged", 13, { privacy: true })),
    MOODS.slice().reverse().map((m, k) => { const i = MOODS.length - 1 - k, n = tally[i];
      return HStack({ spacing: 12, height: 22, ...LEFT }, Icon(m.icon, { font: 17, color: INK, width: 20 }), t(m.word, 13, "regular", { color: GRAY, width: 44, frameAlign: "leading" }),
        ZStack({ align: "leading", maxWidth: "infinity", height: 10, privacy: true }, Capsule({ fill: WELL, maxWidth: "infinity", height: 10 }), n ? Capsule({ fill: BLUE, width: Math.max(10, (w - 140) * n / most), height: 10 }) : null),
        t(n, 13, "semibold", { width: 28, textAlign: "trailing", frameAlign: "trailing", monospacedDigit: true, privacy: true })); })); };

widget = {
  layout: 2,
  initialState: { log: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    pick(ctx, a) { const v = +a?.mood; if (!(v >= 1 && v <= 5)) return; const d = todayOf(ctx), log = Object.fromEntries(Object.entries(ctx.state.log).filter(([k]) => +k > d - 60));
      if (log[d] === v) delete log[d]; else log[d] = v; ctx.state.log = log; },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height;
    const BASE = { ...ROOT, align: "leading", spacing: 0 };
    if (f === "small") return VStack(BASE, HStack({ maxWidth: "infinity" }, second("Mood"), Spacer(), t(word(ctx), 15, "semibold", { privacy: true })), Spacer({ minLength: 6 }),
      VStack({ spacing: 8 }, HStack({ spacing: 7 }, [0, 1, 2].map(i => sticker(ctx, i, 36))), HStack({ spacing: 7 }, [3, 4].map(i => sticker(ctx, i, 36)))), Spacer({ minLength: 0 }));
    if (f === "medium") return VStack(BASE, HStack({ align: "top", spacing: 12 }, hero(ctx, 28), week(ctx, 150, 14)), Spacer({ minLength: 8 }), stickers(ctx, 44, W - 40));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...ROOT, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, hero(ctx, 34), Spacer({ minLength: 16 }), stickers(ctx, 52, col), Spacer({ minLength: 16 }), t("This week", 15, "semibold"), Spacer({ minLength: 8 }), week(ctx, col, 28)),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, breakdown(ctx, col), Spacer({ minLength: 0 }))); }
    const big = f === "extraLarge";
    return VStack(BASE, hero(ctx, 34), Spacer({ minLength: 16 }), stickers(ctx, 52, W - 40), Spacer({ minLength: 16 }),
      HStack({ maxWidth: "infinity" }, t("This week", 15, "semibold"), Spacer(), second(count(logged(ctx, 7), "day") + " logged", 15, { privacy: true })), Spacer({ minLength: 8 }), week(ctx, W - 40, 28),
      big ? [Spacer({ minLength: 16 }), breakdown(ctx, W - 40)] : null, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon(today(ctx) ? MOODS[today(ctx) - 1].icon : "smiley-blank", { font: 24, label: today(ctx) ? "Mood logged" : "Mood not logged", privacy: true }), Text("Mood", { font: 13, lineLimit: 1 })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Mood", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(today(ctx) ? word(ctx) + " today" : "Not logged today", { font: 15, lineLimit: 1, minScale: 0.6, privacy: true }),
      Text(logged(ctx, 7) + " of the last 7 days", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text("Mood: " + (today(ctx) ? word(ctx) : "not logged"), { lineLimit: 1, minScale: 0.6, privacy: true }),
  },
};
