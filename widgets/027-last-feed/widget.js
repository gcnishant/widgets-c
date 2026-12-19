// Last Feed: one tap logs a feed now (left, right, bottle, or a plain feed), the time since the last feed runs live,
// and today's feeds are listed. It only counts and shows: no advice on how often to feed, and no name.
const KEEP = 2 * 86400000;   // feeds of about the last 2 days stay in the state, no more
const MAX_FEEDS = 60;
const SIDES = { L: "Left", R: "Right", B: "Bottle", F: "Feed" };

// from start.js, as they are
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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const S = system({ ground: { light: "#FEC4BE", dark: "#431614" }, well: { light: "#FFABA3", dark: "#572220" }, ink: { light: "#371210", dark: "#FFEDEB" }, gray: { light: "#371210BF", dark: "#FFEDEBB8" }, accent: { light: "#8A0314", dark: "#FFB0A9" }, muted: { light: "#371210B8", dark: "#FFEDEB9E" } });
const { t, second, root } = S;
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// The feeds: [{at, side}], oldest first. Only those of the last 2 days count.
const feedsOf = ctx => (Array.isArray(ctx.state.feeds) ? ctx.state.feeds : []).filter(f => f && typeof f.at === "number" && f.at > ctx.now - KEEP && SIDES[f.side]);
const todayOf = (ctx, feeds) => { const d = dayOf(ctx.now, ctx.timeZone); return feeds.filter(f => dayOf(f.at, ctx.timeZone) === d); };
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));

// The side tag: a letter on the accent, or the baby icon for a plain feed.
const tag = (side, d = 28) => { const font = d < 28 ? 13 : d < 40 ? 15 : 20, icon = d < 40 ? font + 2 : 28;
  return ZStack({ width: d, height: d }, Circle({ fill: side ? S.accent : { color: S.accent, opacity: 0.2 } }),
    !side ? Icon("baby", { font: icon, color: S.ink, label: "No feed yet" })
      : side === "F" ? Icon("baby", { font: icon, weight: "bold", color: S.ground, label: "Feed" })
      : t(side, font, "bold", { color: S.ground, label: SIDES[side] })); };

// The hero: the label with the side of the last feed, and the time since it, live. Its height is fixed.
function hero(ctx, last, font, withSide) {
  const label = last && withSide && last.side !== "F" ? "Last feed · " + SIDES[last.side] : "Last feed";
  return VStack({ align: "leading", spacing: 2, height: Math.ceil(font * 1.2) + 20, ...LEFT },
    second(label, 15),
    last ? Text({ date: last.at, style: "timer" }, { font, weight: "bold", color: S.ink, monospacedDigit: true, lineLimit: 1, minScale: 0.6, accentable: true, ...LEFT })
      : t("—", font, "bold", { accentable: true, label: "No feed logged yet", ...LEFT }));
}

const undo = feeds => Button({ action: "undo", hidden: feeds.length === 0 },
  Icon("arrow-bend-up-left", { label: "Undo last feed", font: 17, weight: "semibold", color: S.ink, width: 40, height: 40, border: { color: { color: S.ink, opacity: 0.35 }, width: 1 }, clip: "circle" }));
const plainButton = () => Button({ action: "log", args: { side: "F" } }, HStack({ spacing: 6, maxWidth: "infinity", height: 40, background: S.ink, clip: "capsule" },
  Icon("baby", { font: 17, weight: "semibold", color: S.ground }), t("Feed", 15, "semibold", { color: S.ground, padding: { trailing: 4 } })));
const sideButton = side => Button({ action: "log", args: { side } }, HStack({ maxWidth: "infinity", height: 40, background: S.ink, clip: "capsule" },
  t(SIDES[side], 15, "semibold", { color: S.ground })));
const buttons = (feeds, o = {}) => HStack({ spacing: 8, margin: { horizontal: -4 }, ...o }, sideButton("L"), sideButton("R"), sideButton("B"), undo(feeds));

// A row of today's list: the tag, the kind, the time.
const row = (ctx, f, h) => HStack({ spacing: 12, height: h, maxWidth: "infinity" }, tag(f.side), t(SIDES[f.side], 15, "semibold", LEFT), second(clock(ctx, f.at), 15, { monospacedDigit: true, fixedSize: true }));
function todayList(ctx, todays, h, n) {
  if (!todays.length) return VStack({ spacing: 0, ...FULL }, t("Today", 17, "semibold", { height: 32, ...LEFT }), VStack({ spacing: 6, ...FULL },
    Icon("baby", { font: 28, style: "duotone", color: S.gray, fill: S.well }), second("None yet today", 15)));
  const rh = Math.max(32, Math.min(56, Math.floor((h - 32) / n)));
  const head = Header({ height: 32 }, t(count(todays.length, "feed") + " today", 17, "semibold", { minScale: 0.8, ...LEFT }));
  return List({ id: "today", spacing: 0 }, head, todays.slice().reverse().map(f => row(ctx, f, rh)));
}

// Today by kind: a tag for each side with its count.
const byKind = todays => HStack({ spacing: 8 }, ["L", "R", "B"].map(side => HStack({ spacing: 8, maxWidth: "infinity", frameAlign: "leading" }, tag(side, 34),
  VStack({ align: "leading", spacing: 6 }, t(String(todays.filter(f => f.side === side).length), 15, "bold", { monospacedDigit: true, contentTransition: "numericText" }), second(SIDES[side], 13)))));

// Today and yesterday on a line of 24 hours: a dot for each feed, where it fell in the day.
const minuteOf = (ctx, ms) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: ctx.timeZone, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(ms))) p[type] = +value; return (p.hour % 24) * 60 + p.minute; };
function dayLine(ctx, feeds, w) {
  const today = dayOf(ctx.now, ctx.timeZone), track = w - 88, d = 12;
  const line = (label, day) => HStack({ spacing: 8, height: 20 }, second(label, 13, { width: 80, frameAlign: "leading" }),
    ZStack({ align: "leading", width: track, height: 20 }, Capsule({ fill: { color: S.ink, opacity: 0.15 }, height: 6, width: track }),
      feeds.filter(f => dayOf(f.at, ctx.timeZone) === day).map(f => Circle({ fill: S.accent, width: d, height: d, offset: { x: (track - d) * minuteOf(ctx, f.at) / 1440 } }))));
  return VStack({ align: "leading", spacing: 6, height: 92 }, t("Today and yesterday", 15, "semibold"), line("Today", today), line("Yesterday", today - 1),
    HStack({ spacing: 0, width: track, margin: { leading: 88 } }, t("Midnight", 13, "regular", { color: S.muted }), Spacer(), t("Noon", 13, "regular", { color: S.muted }), Spacer(), t("Midnight", 13, "regular", { color: S.muted })));
}

function lastLine(ctx, last, todays) {
  return last ? "At " + clock(ctx, last.at) : "None logged yet";
}

widget = {
  layout: 2,
  initialState: { feeds: [] },
  refreshMinutes: 720,
  // The time since the last feed runs live by itself; today's list and count start again at each midnight.
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    log(ctx, args) {
      const side = SIDES[args?.side] ? args.side : "F";
      ctx.state.feeds = feedsOf(ctx).concat([{ at: ctx.now, side }]).slice(-MAX_FEEDS);
    },
    undo(ctx) {
      const feeds = feedsOf(ctx);
      feeds.pop();
      ctx.state.feeds = feeds;
    },
  },
  render(ctx) {
    const f = ctx.family, feeds = feedsOf(ctx), last = feeds[feeds.length - 1], todays = todayOf(ctx, feeds);
    const frame = (...kids) => VStack({ ...root, design: "rounded", align: "leading", spacing: 0 }, kids);
    if (f === "small") return frame(hero(ctx, last, 34, false), Spacer({ minLength: 8 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, plainButton(), undo(feeds)));
    if (f === "medium") {
      const recent = todays.slice(-2).reverse();
      return frame(HStack({ align: "top", spacing: 12, height: 66 }, tag(last?.side, 52), hero(ctx, last, 28, false),
        VStack({ align: "leading", spacing: 4, width: 104 },
          t(count(todays.length, "feed") + " today", 13, "semibold"),
          recent.map(r => second(SIDES[r.side] + " " + clock(ctx, r.at), 13, { monospacedDigit: true })))),
        Spacer({ minLength: 8 }), buttons(feeds, { margin: { horizontal: -4, bottom: -4 } }));
    }
    // large and up: fixed parts 16 apart, then today's list takes the rest
    const top = [hero(ctx, last, 34, true), byKind(todays), buttons(feeds, { height: 40 })], room = ctx.height - 40;
    const stack = (...kids) => VStack({ ...root, design: "rounded", align: "leading", spacing: 16 }, kids);
    if (f === "large") return stack(top, todayList(ctx, todays, room - 183, 2));
    if (f === "extraLarge") return stack(top, dayLine(ctx, feeds, ctx.width - 40), todayList(ctx, todays, room - 183 - 108, 4));
    // extraWide (iPad): the hero, kinds and buttons at the left, the day line and today's list at the right
    return HStack({ ...root, design: "rounded", align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, hero(ctx, last, 34, true), second(lastLine(ctx, last, todays), 15), Spacer({ minLength: 16 }), byKind(todays), Spacer({ minLength: 16 }), buttons(feeds, { height: 40 })),
      VStack({ align: "leading", spacing: 16, ...FULL }, dayLine(ctx, feeds, (ctx.width - 72) / 2), todayList(ctx, todays, room - 92 - 16, 4)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const feeds = feedsOf(ctx), last = feeds[feeds.length - 1];
      return VStack({ spacing: 1 }, Icon("baby", { font: 17, weight: "semibold", label: "Last feed" }),
        last ? Text({ date: last.at, style: "timer" }, { font: 13, weight: "semibold", monospacedDigit: true, lineLimit: 1, minScale: 0.6, textAlign: "center" }) : Text("—", { font: 13 })); },
    rectangular: ctx => { const feeds = feedsOf(ctx), last = feeds[feeds.length - 1], todays = todayOf(ctx, feeds);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(last && last.side !== "F" ? "Last feed · " + SIDES[last.side] : "Last feed", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        last ? Text({ date: last.at, style: "timer" }, { font: 15, monospacedDigit: true, lineLimit: 1 }) : Text("None logged yet", { font: 15, lineLimit: 1 }),
        Text(count(todays.length, "feed") + " today", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const feeds = feedsOf(ctx), last = feeds[feeds.length - 1];
      return last ? HStack(Text("Last feed"), Text({ date: last.at, style: "timer" })) : Text("No feed logged yet"); },
  },
  control: ctx => { const feeds = feedsOf(ctx), last = feeds[feeds.length - 1];
    return { title: "Log a feed", value: last ? "Last " + clock(ctx, last.at) : "None yet", icon: "baby", action: "log", args: { side: "F" } }; },
};
