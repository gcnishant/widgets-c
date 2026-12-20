// Sticker Chart: a child's chores for the week. Tap a chore when it's done today and it gets a gold star; the stars add up toward a treat.
// The name, chores, goal and treat below are placeholders: put in your own. The chart starts fresh each Monday. The widget makes no web requests.
const KID = "Sam";
const CHORES = ["Make bed", "Brush teeth", "Tidy toys", "Clothes away"];
const GOAL = 20;
const TREAT = "Movie night";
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

const weekOf = (day, firstWeekday = 0) => Array.from({ length: 7 }, (_, i) => day - (partsOf(day).weekday - firstWeekday + 7) % 7 + i);
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GOLD = P("#B86E00", "#FFC53D");
const { t, second, main, quiet, well, ink, muted, root } = system({ ground: P("#D7ECFF", "#0E2236"), well: P("#BCDDFB", "#17324D"), ink: P("#12324F", "#E8F2FF"), gray: P("#12324FBF", "#E8F2FFB8"), accent: GOLD, muted: P("#12324FB0", "#E8F2FF99") });
const EMPTY = { color: P("#12324F", "#E8F2FF"), opacity: 0.2 };

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const has = (ctx, day, c) => !!((ctx.state.stars || {})[day] || {})[c];
const thisWeek = ctx => weekOf(todayOf(ctx), 1);
const weekStars = (ctx, days = thisWeek(ctx)) => days.reduce((n, d) => n + CHORES.filter((_, c) => has(ctx, d, c)).length, 0);
const todayStars = ctx => CHORES.filter((_, c) => has(ctx, todayOf(ctx), c)).length;
const nextChore = ctx => CHORES.findIndex((_, c) => !has(ctx, todayOf(ctx), c));
const name = (o = {}) => t(KID + "'s stars", 15, "semibold", { privacy: true, ...o });

// the motif: gold stars, earned one by one, filling the chart
const star = (on, font, label) => Icon("star", { font, style: "fill", color: on ? GOLD : EMPTY, accentable: on, label });
const choreButton = (ctx, c, w, h = 40) => { const on = has(ctx, todayOf(ctx), c);
  return Button({ action: "star", args: { chore: c } }, HStack({ spacing: 8, width: w, height: h, padding: { horizontal: 10 }, background: well, cornerRadius: 12 },
    star(on, 17, on ? "Star" : "No star yet"), t(CHORES[c], 15, "semibold", { minScale: 0.8, ...LEFT }))); };
const bar = (ctx, w) => { const n = Math.min(weekStars(ctx), GOAL);
  return ZStack({ align: "leading", width: w, height: 12, clip: "capsule" }, Rectangle({ fill: EMPTY }), Rectangle({ fill: GOLD, width: Math.max(n ? 12 : 0, w * n / GOAL), accentable: true })); };
const toTreat = ctx => { const n = weekStars(ctx); return n >= GOAL ? TREAT + " earned" : (GOAL - n) + " more for " + TREAT.toLowerCase(); };
// last week, chore by chore: how many of the 7 days got a star
const lastWeek = (ctx) => { const days = thisWeek(ctx).map(d => d - 7);
  return VStack({ align: "leading", spacing: 0, ...LEFT }, t("Last week", 17, "semibold", { height: 32 }), CHORES.map((ch, c) => { const k = days.filter(d => has(ctx, d, c)).length;
    return HStack({ spacing: 8, height: 32, ...LEFT }, t(ch, 15, "regular", LEFT), star(k > 0, 17, ""), t(k + " of 7", 15, "semibold", { width: 48, frameAlign: "trailing" })); })); };
// the chart: a row for each chore, a cell for each day of the week, today's cells tappable
function chart(ctx, w, cell, rowH = cell) {
  const days = thisWeek(ctx), t0 = todayOf(ctx), nameW = w - 7 * cell;
  return VStack({ align: "leading", spacing: 0, ...LEFT },
    HStack({ spacing: 0 }, Spacer({ minLength: nameW, maxWidth: nameW }), days.map(d => t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === t0 ? "bold" : "regular", { width: cell, color: d === t0 ? ink : muted }))),
    CHORES.map((ch, c) => HStack({ spacing: 0, height: rowH }, t(ch, 13, "semibold", { width: nameW, frameAlign: "leading", lineLimit: 2 }),
      days.map(d => d === t0 ? Button({ action: "star", args: { chore: c } }, ZStack({ width: cell, height: Math.min(rowH, cell + 8), background: well, cornerRadius: 8 }, star(has(ctx, d, c), 17, ch + ", today, " + (has(ctx, d, c) ? "star" : "no star yet"))))
        : ZStack({ width: cell, height: cell }, d > t0 || !has(ctx, d, c) ? Circle({ fill: EMPTY, width: 6, height: 6, label: d > t0 ? undefined : ch + ", " + sayDay(d, ctx.locale, { weekday: "long" }) + ", no star" }) : star(has(ctx, d, c), 17, ch + ", " + sayDay(d, ctx.locale, { weekday: "long" }) + (has(ctx, d, c) ? ", star" : ", no star")))))));
}

widget = {
  layout: 2,
  initialState: { stars: {}, last: null },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    undo(ctx) { const l = ctx.state.last, d = todayOf(ctx); if (!l || l.day !== d) return; const all = { ...(ctx.state.stars || {}) }, day = { ...(all[d] || {}) }; delete day[l.chore]; all[d] = day; ctx.state.stars = all; ctx.state.last = null; },
    star(ctx, args) { const c = +args?.chore; if (!(c >= 0 && c < CHORES.length)) return;
      const d = todayOf(ctx), all = { ...(ctx.state.stars || {}) }, day = { ...(all[d] || {}) };
      if (day[c]) { if (args?.value !== true) delete day[c]; } else { day[c] = true; ctx.state.last = { day: d, chore: c }; } all[d] = day;   // value true only adds a star
      for (const k of Object.keys(all)) if (+k < d - 21) delete all[k]; ctx.state.stars = all; },
  },
  render(ctx) {
    const f = ctx.family, col = { ...root, align: "leading", spacing: 0 }, nx = nextChore(ctx), n = weekStars(ctx);
    if (f === "small") return VStack(col, name({ ...LEFT, minScale: 0.8 }), HStack({ spacing: 6, ...LEFT }, star(true, 28, "Stars"), t(n + " of " + GOAL, 28, "bold", { minScale: 0.7, contentTransition: "numericText" })),
      second(nx >= 0 ? "Next: " + CHORES[nx] : "All done today", 15, { minScale: 0.8, ...LEFT }), Spacer({ minLength: 8 }),
      VStack({ margin: { horizontal: -4, bottom: -4 } }, nx >= 0 ? main("Done", "star", { chore: nx, value: true }, { icon: "star", height: 36, maxWidth: "infinity" })
        : quiet("Undo", "undo", null, { icon: "arrow-bend-up-left", height: 36, maxWidth: "infinity", hidden: !(ctx.state.last && ctx.state.last.day === todayOf(ctx)) })));
    if (f === "medium") return VStack(col, HStack({ spacing: 8, ...LEFT }, star(true, 34, "Stars"), VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, name({ font: 15, weight: "regular", color: P("#12324FBF", "#E8F2FFB8") }), t(n + " of " + GOAL + " this week", 20, "bold", { minScale: 0.8 }))), Spacer({ minLength: 8 }),
      VStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, [0, 2].map(i => HStack({ spacing: 8 }, [i, i + 1].filter(c => c < CHORES.length).map(c => choreButton(ctx, c, 151, 32))))));
    const head = HStack({ spacing: 12, ...LEFT }, VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, name({ color: P("#12324FBF", "#E8F2FFB8"), weight: "regular" }), t(n + " of " + GOAL + " stars", 28, "bold", { minScale: 0.8, accentable: true })), star(n >= GOAL, 34, n >= GOAL ? "Goal reached" : "Goal not reached yet"));
    const treat = VStack({ align: "leading", spacing: 8, ...LEFT }, bar(ctx, 302), second(toTreat(ctx), 15, { minScale: 0.8 }));
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 16, ...FULL, frameAlign: "topLeading" }, head, VStack({ align: "leading", spacing: 8, ...LEFT }, bar(ctx, 335), second(toTreat(ctx), 15)), lastWeek(ctx)),
      VStack({ align: "leading", spacing: 0, ...FULL }, chart(ctx, 335, 32, 64), Spacer({ minLength: 0 })));
    const big = f === "extraLarge";
    return VStack(col, head, Spacer({ minLength: 12, maxHeight: 16 }), chart(ctx, 302, 32, 38), Spacer({ minLength: 12, maxHeight: 16 }), treat,
      big ? [Spacer({ minLength: 16, maxHeight: 20 }), lastWeek(ctx)] : null, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  leftOut: { medium: ["undo"], large: ["undo"], extraLarge: ["undo"] },   // there a star taps on and off
  lockScreen: {
    circular: ctx => Gauge({ value: Math.min(weekStars(ctx), GOAL), max: GOAL, valueLabel: String(weekStars(ctx)), label: "Stars", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Stars this week", { font: 15, weight: "semibold" }),
      Text(weekStars(ctx) + " of " + GOAL, { font: 15, lineLimit: 1 }), Progress({ value: Math.min(weekStars(ctx), GOAL), total: GOAL })),
    inline: ctx => Text(weekStars(ctx) + " of " + GOAL + " stars"),
  },
};
