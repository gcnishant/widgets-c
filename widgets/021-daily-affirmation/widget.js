// Daily Affirmation: one short, kind line a day from a built-in list, the same in every size. It changes at local midnight.
// "Another" moves to the next line of the list for today only: the day is kept in the state, so it starts again at midnight.
// The look: a warm paper note with its corner folded down at the bottom right.
const LINES = ("I am doing my best.|I can take my time.|I am allowed to rest.|I can begin again.|I am kind to myself.|I trust my own pace.|I let today be enough.|I choose calm." +
  "|I am learning each day.|I can ask for help.|I make room for joy.|I breathe and slow down.|I value my small wins.|I talk to myself kindly.|I deserve good things.|I can say no with care." +
  "|I am safe to feel this.|I give myself patience.|I notice what is good.|I am more than one day.|I keep going, gently.|I let old worries go.|I am open to new things.|I can rest and return." +
  "|I bring warmth today.|I have done hard things.|I am growing, slowly.|I am soft and strong.|I welcome a quiet start.|I listen to my needs.|I forgive my mistakes.|I am at home in myself." +
  "|I can face today.|I give and take care.|I celebrate who I am.|I have time to think.|I am worth my own care.|I meet today with hope.|I can change my mind.|I choose to be curious." +
  "|I am steady inside.|I return to my breath.|I hold my plans lightly.|I am glad to be here.|I make peace with today.|I trust myself more.|I can do one thing now.|I see my own progress." +
  "|I am a good friend.|I let myself laugh.|I can handle change.|I honor my own word.|I welcome kind people.|I am patient with me.|I choose what matters.|I leave room to rest." +
  "|I find courage in me.|I go easy on myself.|I share my light.|I am calm and clear.|I can slow this down.|I like who I'm becoming.|I end the day in peace.|I am ready for today.").split("|");
const N = LINES.length, STEP = 27;   // STEP is odd and N is 64, so day after day the pick goes through every line before one comes back

// from start.js, as they are
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" };
const ACCENT = P("#A8452A", "#F2A07C"), FLAP = P("#EBD2BC", "#4A3026"), DESK = P("#C8664A", "#A9503A");
const { t, second, main, quiet, tile, pair, root } = system({ ground: P("#FBEFE3", "#2B1B15"), well: P("#F4DFCB", "#3B271F"), ink: P("#3B1E12", "#FBEFE3"),
  gray: P("#3B1E12B3", "#FBEFE3B3"), muted: P("#3B1E129E", "#FBEFE38C"), accent: ACCENT });

const today = ctx => dayOf(ctx.now, ctx.timeZone);
const skipOf = ctx => (ctx.state.day === today(ctx) ? ctx.state.skip || 0 : 0);   // a skip from another day counts for nothing
const lineOf = (day, skip = 0) => LINES[(((day * STEP) % N + N) % N + skip) % N];
const todays = ctx => lineOf(today(ctx), skipOf(ctx));
const FOLD = { small: 30, medium: 36, large: 44, extraLarge: 52, extraWide: 44 };

// The folded corner: the desk shows where the corner is gone, the flap lies over the paper.
const fold = (ctx, s) => [
  box(ctx.width - s, ctx.height - s, s, s, Path({ d: [["M", 0, 1], ["L", 1, 0], ["L", 1, 1], ["Z"]], fill: DESK, width: s, height: s })),
  box(ctx.width - s, ctx.height - s, s, s, Path({ d: [["M", 0, 1], ["L", 0, 0], ["L", 1, 0], ["Z"]], fill: FLAP, width: s, height: s })),
];
const note = (ctx, s, words) => ZStack({ ...root, padding: 0, fullBleed: true, align: "topLeading" },
  ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading" }, fold(ctx, s)),
  words);
const hero = (ctx, font, lines, o = {}) => t(todays(ctx), font, "bold", { lineLimit: lines, minScale: 0.72, accentable: true, contentTransition: "interpolate", ...LEFT, ...o });
const dayName = (ctx, k) => (k === 1 ? "Yesterday" : sayDay(today(ctx) - k, ctx.locale, { weekday: "long" }));
const earlier = (ctx, n) => VStack({ align: "leading", spacing: 14, ...LEFT },
  Array.from({ length: n }, (_, i) => pair(lineOf(today(ctx) - i - 1), dayName(ctx, i + 1))));
const head = ctx => HStack({ spacing: 12, height: 36, ...LEFT }, tile("sun-horizon", { label: "Today" }), second("Today · " + sayDay(today(ctx), ctx.locale)));
const gap = n => Spacer({ minLength: n, maxHeight: n });

widget = {
  layout: 2,
  initialState: { day: null, skip: 0 },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    another(ctx) {
      const d = today(ctx);
      if (ctx.state.day !== d) { ctx.state.day = d; ctx.state.skip = 0; }
      ctx.state.skip = ((ctx.state.skip || 0) + 1) % N;
    },
  },
  render(ctx) {
    const f = ctx.family, s = FOLD[f] ?? 36, words = { align: "leading", spacing: 0, padding: 20, ...FULL };
    const bottom = button => HStack({ spacing: 0, margin: { leading: -4, bottom: -4 }, ...WIDE }, button, Spacer({ minLength: s - 8 }));
    if (f === "small") return note(ctx, s, VStack(words,
      hero(ctx, 17, 3), Spacer({ minLength: 8 }),
      bottom(quiet("Another", "another"))));
    if (f === "medium") return note(ctx, s, VStack(words,
      HStack({ spacing: 8, height: 32, ...WIDE }, second("Today · " + sayDay(today(ctx), ctx.locale), 15, LEFT), VStack({ margin: { top: -4, trailing: -4 } }, quiet("Another", "another"))),
      gap(4), hero(ctx, 28, 2, { padding: { trailing: 16 }, height: 72, frameAlign: "topLeading" }), Spacer()));
    if (f === "extraWide") return note(ctx, s, HStack({ ...words, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, ...FULL }, head(ctx), gap(16), hero(ctx, 34, 3, { height: 128, frameAlign: "topLeading" }), Spacer(),
        HStack({ margin: { leading: -4, bottom: -4 }, ...WIDE }, main("Another", "another", undefined, WIDE))),
      VStack({ align: "leading", spacing: 0, ...FULL }, second("Earlier", 15, { height: 36 }), gap(16), earlier(ctx, 4), Spacer())));
    const xl = f === "extraLarge";
    return note(ctx, s, VStack(words,
      head(ctx), gap(16),
      hero(ctx, xl ? 48 : 28, xl ? 3 : 2, { height: xl ? 179 : 70, frameAlign: "topLeading" }), gap(16),
      second("Earlier", 15), gap(8), earlier(ctx, xl ? 3 : 2), Spacer({ minLength: 8 }),
      bottom(main("Another", "another", undefined, WIDE))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Icon("sun-horizon", { font: 28, style: "fill", label: "Today's affirmation" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, ...LEFT },
      Text("Today", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(todays(ctx), { font: 15, lineLimit: 2, minScale: 0.6 })),
    inline: ctx => Text(todays(ctx), { lineLimit: 1, minScale: 0.6 }),
  },
};
