// Coding streak from GitHub: reads the public contribution calendar of USER (private work counts when the profile shows it).
// Set USER to your own GitHub username before you use this widget.
const USER = "your-github-username";
const SOURCE = "https://github.com/users/" + USER + "/contributions";
const PROFILE = "https://github.com/" + USER;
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
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const bestStreak = (markOf, first, today) => { let best = 0, run = 0; for (let day = first; day <= today; day++) { run = markOf(day) ? run + 1 : 0; best = Math.max(best, run); } return best; };

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const C = system({ ground: { light: "#03642B", dark: "#01421A" }, well: { light: "#015122", dark: "#003011" }, ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFC7", dark: "#FFFFFFB8" }, accent: { light: "#EFDD71", dark: "#EFDD71" }, muted: { light: "#FFFFFFBF", dark: "#FFFFFF9E" } });
const { t, second, round, hero, pair, root, accent } = C;
const EMPTY = { color: "#FFFFFF", opacity: 0.16 };
const strength = c => (c > 0 ? Math.min(1, 0.35 + 0.065 * c) : 0);   // 1 contribution shows, 10 or more is full

// Everything the views need, worked out once per render.
const info = ctx => {
  const days = ctx.state.days || {}, today = dayOf(ctx.now, ctx.timeZone), mark = d => (days[d] > 0 ? true : undefined);
  const known = Object.keys(days).map(Number).filter(d => d <= today), first = known.length ? Math.min(...known) : today;
  const week = weekOf(today).filter(d => days[d] > 0).length, weekCount = weekOf(today).reduce((a, d) => a + (days[d] || 0), 0);
  return { days, today, n: streak(mark, today), done: days[today] > 0, todayCount: days[today] || 0, best: bestStreak(mark, first, today), week, weekCount, total: ctx.state.total, loaded: ctx.state.at > 0 };
};
const stateLine = s => (!s.loaded ? "Reading GitHub" : s.done ? count(s.todayCount, "contribution") + " today" : s.n > 0 ? "None yet today" : "Push today to start");
const refresh = o => round("arrow-clockwise", "Refresh", "refresh", {}, o);

// The commit grid: weeks are columns, weekdays rows, today ringed.
const grid = (s, weeks, h) => {
  const start = weekOf(s.today)[0] - 7 * (weeks - 1), size = h / (7 + 6 * 0.3);
  return Dots({ data: daysFrom(start, weeks * 7).map(d => (d > s.today ? 0 : strength(s.days[d] || 0))), rows: 7, gap: 0.3, shape: "rounded", color: accent, empty: EMPTY, today: s.today - start,
    width: Math.floor(weeks * size + (weeks - 1) * size * 0.3), height: h, label: "Contributions, last " + weeks + " weeks" });
};
const weekRow = s => { const days = weekOf(s.today); return Dots({ data: days.map(d => (d > s.today ? 0 : strength(s.days[d] || 0))), columns: 7, gap: 0.3, shape: "rounded", color: accent, empty: EMPTY, today: days.indexOf(s.today), maxWidth: "infinity", height: 14, label: "This week, " + s.week + " of 7 days with contributions" }); };
const weekStrip = (s, ctx, size) => VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, second("This week, " + count(s.weekCount, "contribution"), 13),
  HStack({ spacing: 0, maxWidth: "infinity" }, weekOf(s.today).map((d, i) => {
    const c = s.days[d] || 0, now = d === s.today, r = Math.round(size * 0.25);
    return [VStack({ spacing: 4 },
      ZStack({ width: size, height: size, label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + count(c, "contribution") },
        RoundedRectangle({ radius: r, fill: c > 0 ? accent : EMPTY }), now && c === 0 ? RoundedRectangle({ radius: r, stroke: C.ink, lineWidth: 2 }) : null,
        c > 0 ? t(c, 15, "bold", { color: C.ground, minScale: 0.6 }) : null),
      (now ? t : second)(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, ...(now ? ["semibold"] : []), { fixedSize: true })), i < 6 ? Spacer({ minLength: 0 }) : null];
  })));
const stats = s => HStack({ spacing: 12, maxWidth: "infinity" },
  pair(s.week + " of 7", "days this week", 13), pair(count(s.best, "day"), "best streak", 13), pair(s.total == null ? "–" : s.total.toLocaleString("en-US"), "in the last year", 13));

widget = {
  layout: 2,
  initialState: { days: {}, total: null, at: 0 },
  refreshMinutes: 240,   // every few hours, to go easy on GitHub
  timeline(ctx) { return midnights(ctx.now); },
  async load(ctx) {
    const r = await fetch(SOURCE, { headers: { Accept: "text/html" } });
    if (!r.ok) throw new Error("HTTP " + r.status + " for contributions: " + (await r.text()).slice(0, 200));
    const html = await r.text(), ids = {}, days = {};
    for (const m of html.matchAll(/<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
      const id = /\bid="([^"]+)"/.exec(m[0]), level = /data-level="(\d)"/.exec(m[0]), day = dayOf(m[1]);
      days[day] = level && +level[1] > 0 ? +level[1] : 0;
      if (id) ids[id[1]] = day;
    }
    if (!Object.keys(days).length) throw new Error("no contribution calendar found");
    for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*([^<]*)/g)) {
      const day = ids[m[1]]; if (day == null) continue;
      const n = /^([\d,]+) contributions?/.exec(m[2].trim());
      if (n) days[day] = +n[1].replace(/,/g, ""); else if (/^No contributions/.test(m[2].trim())) days[day] = 0;
    }
    const total = /([\d,]+)\s+contributions?\s+in the last year/.exec(html);
    ctx.state.days = days; ctx.state.total = total ? +total[1].replace(/,/g, "") : Object.values(days).reduce((a, b) => a + b, 0); ctx.state.at = ctx.now;
  },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, s = info(ctx), H = ctx.height, W = ctx.width, card = { ...root, spacing: 0, align: "leading" };
    const value = count(s.n, "day");
    if (f === "small") return VStack(card,
      hero("Coding streak", value, 28, { minScale: 0.7 }),
      second(stateLine(s), 13, { padding: { top: 4 }, minScale: 0.8 }),
      Spacer({ minLength: 6 }),
      HStack({ spacing: 8, align: "center", margin: { trailing: -4, bottom: -4 } }, weekRow(s), refresh()));
    if (f === "medium") return HStack({ ...card, spacing: 16, align: "center" },
      grid(s, 7, H - 40),
      VStack({ align: "leading", spacing: 0, ...FULL },
        HStack({ spacing: 4, align: "top", maxWidth: "infinity" }, hero("Coding streak", value, 28, { minScale: 0.7 }), Spacer({ minLength: 0 }), refresh({ fixedSize: true, layoutPriority: 1 })),
        second(stateLine(s), 15, { padding: { top: 6 }, minScale: 0.8 }),
        Spacer({ minLength: 8 }),
        second("Best " + count(s.best, "day"), 13)));
    const top = HStack({ spacing: 16, align: "top", maxWidth: "infinity" },
      VStack({ align: "leading", spacing: 6, maxWidth: "infinity", frameAlign: "leading" }, hero("Coding streak", value, 34, { minScale: 0.7 }), second(stateLine(s))),
      refresh({ fixedSize: true, layoutPriority: 1 }));
    const history = (cols, h) => VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, second("Last " + cols + " weeks on GitHub", 13), grid(s, cols, h));
    if (f === "extraWide") {
      const colW = (W - 40 - 32) / 2, h = H - 40 - 40, size = h / 8.8, n = Math.floor((colW + size * 0.3) / (size * 1.3)), start = weekOf(s.today)[0] - 7 * (n - 1);
      return HStack({ ...card, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: colW, maxHeight: "infinity" },
          VStack({ align: "leading", spacing: 6 }, hero("Coding streak", value, 34, { minScale: 0.7 }), second(stateLine(s))), Spacer({ minLength: 16 }), weekStrip(s, ctx, 40), Spacer({ minLength: 16 }), stats(s)),
        VStack({ align: "leading", spacing: 8, width: colW, maxHeight: "infinity" },
          HStack({ spacing: 8, height: 32, maxWidth: "infinity" }, second("Last " + n + " weeks on GitHub", 13, { maxWidth: "infinity", frameAlign: "leading" }), refresh({ fixedSize: true })),
          grid(s, n, h)));
    }
    const big = f === "extraLarge", cols = big ? 15 : 20, gridH = Math.floor(((W - 40) / (cols + (cols - 1) * 0.3)) * 8.8);
    return VStack(card, top, Spacer({ minLength: 16 }), history(cols, gridH), Spacer({ minLength: 16 }),
      big ? [weekStrip(s, ctx, 36), Spacer({ minLength: 16 })] : null, stats(s));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = info(ctx); return VStack({ spacing: 0 }, Icon("fire", { font: 17, style: s.done ? "fill" : undefined, label: s.done ? "Coded today" : "Not yet today" }), Text(String(s.n), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const s = info(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Coding streak", { font: 15, weight: "semibold", lineLimit: 1 }), Text(count(s.n, "day"), { font: 15, lineLimit: 1, minScale: 0.6 }), Text(stateLine(s), { font: 15, color: "secondary", lineLimit: 1 })); },
    inline: ctx => Text(count(info(ctx).n, "day") + " coding streak"),
  },
};
