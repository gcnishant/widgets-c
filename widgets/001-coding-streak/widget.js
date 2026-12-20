// Coding streak from GitHub: reads the public contribution calendar of USER (private work counts when the profile shows it).
// Set USER to your own GitHub username before you use this widget.
const USER = "your-github-username";
const SOURCE = "https://github.com/users/" + USER + "/contributions";
const PROFILE_KEY = USER.toLowerCase();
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
const MAX_CACHE_AGE = 24 * 3600000;
const validCount = n => Number.isSafeInteger(n) && n >= 0;
const validLevel = n => Number.isInteger(n) && n >= 0 && n <= 4;
function calendarDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const day = dayAt(+value.slice(0, 4), +value.slice(5, 7), +value.slice(8, 10));
  return new Date(day * DAY).toISOString().slice(0, 10) === value ? day : null;
}
function parseCount(text) {
  if (typeof text !== "string" || !/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(text.trim())) return null;
  const n = Number(text.trim().replace(/,/g, ""));
  return validCount(n) ? n : null;
}
function attr(tag, name) {
  const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i").exec(tag);
  return m ? m[1] ?? m[2] : null;
}
// GitHub's data-level is an intensity category (0–4), not a contribution count.
// Exact values come only from explicit count attributes or recognized tooltips.
function readCalendar(html, today) {
  const entries = new Map(), ids = new Map();
  const setCount = (entry, count) => {
    if (!validCount(count) || entry.conflict) return;
    if ((validCount(entry.count) && entry.count !== count) || (validLevel(entry.level) && (entry.level > 0) !== (count > 0))) entry.conflict = true;
    else entry.count = count;
  };
  for (const m of html.matchAll(/<td\b[^>]*>/gi)) {
    const day = calendarDay(attr(m[0], "data-date"));
    if (day === null || day < today - 400 || day > today) continue;
    const rawLevel = attr(m[0], "data-level"), parsedLevel = rawLevel === null ? null : Number(rawLevel);
    const level = /^[0-4]$/.test(rawLevel ?? "") && validLevel(parsedLevel) ? parsedLevel : null;
    const exact = parseCount(attr(m[0], "data-count")), id = attr(m[0], "id");
    const entry = entries.get(day) ?? { level, count: null, conflict: false };
    if (validLevel(level) && validLevel(entry.level) && level !== entry.level) entry.conflict = true;
    else if (validLevel(level) && !validLevel(entry.level)) entry.level = level;
    if (validLevel(entry.level) && validCount(entry.count) && (entry.level > 0) !== (entry.count > 0)) entry.conflict = true;
    if (entry.level === 0) setCount(entry, 0);
    if (exact !== null) setCount(entry, exact);
    entries.set(day, entry);
    if (id) ids.set(id, ids.has(id) && ids.get(id) !== day ? null : day);
  }
  if (!entries.size) throw new Error("no contribution calendar found");
  for (const m of html.matchAll(/(<tool-tip\b[^>]*>)([\s\S]*?)<\/tool-tip>/gi)) {
    const day = ids.get(attr(m[1], "for")), entry = entries.get(day);
    if (!entry) continue;
    const words = m[2].replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ").trim();
    const n = /^([\d,]+)\s+contributions?\b/i.exec(words);
    if (n) setCount(entry, parseCount(n[1]));
    else if (/^No contributions?\b/i.test(words)) setCount(entry, 0);
  }
  const days = {}, levels = {};
  for (const [day, e] of entries) {
    days[day] = !e.conflict && validCount(e.count) ? e.count : null;
    levels[day] = !e.conflict && validLevel(e.level) ? e.level : null;
  }
  const heading = /(?:^|[^\d,])([\d,]+)\s+contributions?\s+in the last year\b/i.exec(html);
  const reported = heading ? parseCount(heading[1]) : null;
  // Even an explicit heading is suspect if it is smaller than the visible minimum.
  // Only days in a conservative subset of the rolling year are used in this check.
  const minimum = Object.keys(days).map(Number).filter(day => day >= today - 364 && day <= today)
    .reduce((sum, day) => sum + (days[day] ?? (levels[day] > 0 ? 1 : 0)), 0);
  return { days, levels, total: reported !== null && reported >= minimum ? reported : null };
}
const strength = (s, d) => {
  const c = s.exact(d), l = s.levels[d];
  return c !== null ? (c > 0 ? Math.min(1, 0.35 + 0.065 * c) : 0) : validLevel(l) && l > 0 ? 0.35 + 0.16 * l : 0;
};

// Preserve activity-only information while making unavailable exact totals clear.
const info = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), loaded = ctx.state.schema === 2 && ctx.state.profile === PROFILE_KEY && Number.isFinite(ctx.state.at) &&
    ctx.state.at > 0 && ctx.now >= ctx.state.at && ctx.now - ctx.state.at < MAX_CACHE_AGE;
  const days = loaded ? ctx.state.days ?? {} : {}, levels = loaded ? ctx.state.levels ?? {} : {};
  const exact = d => validCount(days[d]) ? days[d] : null;
  const mark = d => exact(d) !== null ? exact(d) > 0 : validLevel(levels[d]) ? levels[d] > 0 : null;
  const todayMark = mark(today), done = todayMark === true;
  let n = 0, cursor = done ? today : today - 1;
  while (mark(cursor) === true && n < 400) { n++; cursor--; }
  const uncertain = todayMark === null || mark(cursor) === null;
  const streakText = !loaded || (uncertain && n === 0) ? "–" : (uncertain ? "≥" : "") + count(n, "day");
  let best = 0, run = 0, bestPartial = false, knownDays = 0;
  // The calendar is a rolling year, not an all-time record.
  const first = Math.min(today - 364, ...Object.keys(days).map(Number).filter(d => Number.isSafeInteger(d) && d >= today - 400 && d <= today));
  for (let day = first; day <= today; day++) {
    const active = mark(day);
    if (active === null) bestPartial = true; else knownDays++;
    run = active === true ? run + 1 : 0; best = Math.max(best, run);
  }
  const elapsed = weekOf(today).filter(d => d <= today), week = elapsed.filter(d => mark(d) === true).length;
  const weekPartial = elapsed.some(d => mark(d) === null), weekCount = elapsed.every(d => exact(d) !== null) ? elapsed.reduce((a,d) => a + exact(d), 0) : null;
  return { days, levels, today, mark, exact, n, uncertain, streakText, done, todayMark, todayCount: exact(today), best, bestText: !loaded || !knownDays || (bestPartial && best === 0) ? "–" : (bestPartial ? "≥" : "") + count(best, "day"),
    week, weekPartial, weekCount: validCount(weekCount) ? weekCount : null, total: loaded && validCount(ctx.state.total) ? ctx.state.total : null, loaded,
    stale: ctx.state.at > 0 && !loaded, error: !!ctx.loadError };
};
const stateLine = s => !s.loaded ? (s.stale ? "Refresh calendar" : s.error ? "Calendar unavailable" : "Reading GitHub") : s.todayMark === null ? "Today unavailable" : s.done ? s.todayCount === null ? "Active today · count unavailable" : count(s.todayCount, "contribution") + " today" : s.n > 0 ? "None yet today" : "No contributions yet";
const refresh = o => round("arrow-clockwise", "Refresh", "refresh", {}, o);

// The commit grid: weeks are columns, weekdays rows, today ringed.
const grid = (s, weeks, h) => {
  const start = weekOf(s.today)[0] - 7 * (weeks - 1), size = h / (7 + 6 * 0.3);
  return Dots({ data: daysFrom(start, weeks * 7).map(d => (d > s.today ? 0 : strength(s, d))), rows: 7, gap: 0.3, shape: "rounded", color: accent, empty: EMPTY, today: s.today - start,
    width: Math.floor(weeks * size + (weeks - 1) * size * 0.3), height: h, label: "Contributions, last " + weeks + " weeks" });
};
const weekRow = s => { const days = weekOf(s.today); return Dots({ data: days.map(d => (d > s.today ? 0 : strength(s, d))), columns: 7, gap: 0.3, shape: "rounded", color: accent, empty: EMPTY, today: days.indexOf(s.today), maxWidth: "infinity", height: 14, label: "This week, " + (s.weekPartial ? "at least " : "") + s.week + " days with contributions" }); };
const weekStrip = (s, ctx, size) => VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, second(s.weekCount === null ? "This week · count unavailable" : "This week, " + count(s.weekCount, "contribution"), 13),
  HStack({ spacing: 0, maxWidth: "infinity" }, weekOf(s.today).map((d, i) => {
    const c = d <= s.today ? s.exact(d) : null, active = d <= s.today ? s.mark(d) : null, now = d === s.today, r = Math.round(size * 0.25);
    return [VStack({ spacing: 4 },
      ZStack({ width: size, height: size, label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + (d > s.today ? "Future date" : c !== null ? count(c, "contribution") : active ? "Activity, count unavailable" : "No data") },
        RoundedRectangle({ radius: r, fill: active ? accent : EMPTY }), now && !active ? RoundedRectangle({ radius: r, stroke: C.ink, lineWidth: 2 }) : null,
        active ? t(c === null ? "✓" : c, 15, "bold", { color: C.ground, minScale: 0.6 }) : d <= s.today && active === null ? t("?", 15, "bold", { minScale: 0.6 }) : null),
      (now ? t : second)(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, ...(now ? ["semibold"] : []), { fixedSize: true })), i < 6 ? Spacer({ minLength: 0 }) : null];
  })));
const stats = s => HStack({ spacing: 12, maxWidth: "infinity" },
  pair(!s.loaded ? "–" : (s.weekPartial ? "≥" : "") + s.week + " of 7", "days this week", 13), pair(s.bestText, "best in calendar", 13), pair(s.total == null ? "–" : s.total.toLocaleString("en-US"), "in the last year", 13));

widget = {
  layout: 2,
  initialState: { schema: 2, profile: null, days: {}, levels: {}, total: null, at: 0 },
  refreshMinutes: 240,   // every few hours, to go easy on GitHub
  timeline(ctx) {
    const ticks = midnights(ctx.now), expires = ctx.state.at + MAX_CACHE_AGE;
    if (ctx.state.at > 0 && expires > ctx.now) ticks.push({ at: expires, state: {} });
    return ticks.sort((a,b) => a.at - b.at);
  },
  async load(ctx) {
    const r = await fetch(SOURCE, { headers: { Accept: "text/html" } });
    if (!r.ok) throw new Error("HTTP " + r.status + " for contributions: " + (await r.text()).slice(0, 200));
    const calendar = readCalendar(await r.text(), dayOf(ctx.now, ctx.timeZone));
    Object.assign(ctx.state, calendar, { schema: 2, profile: PROFILE_KEY, at: ctx.now });
  },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, s = info(ctx), H = ctx.height, W = ctx.width, card = { ...root, spacing: 0, align: "leading" };
    const value = s.streakText;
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
        second("Best " + s.bestText, 13)));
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
    circular: ctx => { const s = info(ctx); return VStack({ spacing: 0 }, Icon("fire", { font: 17, style: s.done ? "fill" : undefined, label: !s.loaded || s.todayMark === null ? "Today unavailable" : s.done ? "Contributed today" : "Not yet today" }), Text(s.streakText === "–" ? "–" : (s.uncertain ? "≥" : "") + s.n, { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const s = info(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Coding streak", { font: 15, weight: "semibold", lineLimit: 1 }), Text(s.streakText, { font: 15, lineLimit: 1, minScale: 0.6 }), Text(stateLine(s), { font: 15, color: "secondary", lineLimit: 1 })); },
    inline: ctx => { const s = info(ctx); return Text(s.streakText === "–" ? "Coding streak unavailable" : s.streakText + " coding streak"); },
  },
};
