// Team Clocks: 4 cities, who is at work, awake or asleep, and the next hours when most of them work at once.
const CITIES = [
  { name: "San Francisco", code: "SF", zone: "America/Los_Angeles" },
  { name: "New York", code: "NYC", zone: "America/New_York" },
  { name: "London", code: "LDN", zone: "Europe/London" },
  { name: "Bengaluru", code: "BLR", zone: "Asia/Kolkata" },
];
const WORK = [9, 18], AWAKE = [7, 23], N = CITIES.length;
const HOUR = 3600000, SLOT = 1800000, AHEAD = 96 * 2;   // half-hour slots, 4 days ahead

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const P = (light, dark) => ({ light, dark });
const { t, second, ink, gray, muted, accent, root: base } = system({
  ground: P("#FBFAF7", "#15161B"), well: P("#F0EDE6", "#22242B"), ink: P("#1B1D24", "#F1EFEA"),
  gray: P("#1B1D24B3", "#F1EFEAB3"), muted: P("#1B1D249E", "#F1EFEA8C"), accent: P("#D94F2B", "#F2734F"),
});
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// The state of a city at a moment: 2 at work (weekdays 9 to 6), 1 awake, 0 asleep. 1 Intl call per zone and hour.
const OFFSETS = new Map();
const offsetOf = (zone, at) => {
  const key = zone + Math.floor(at / HOUR);
  let o = OFFSETS.get(key);
  if (o === undefined) {
    const p = {}, minute = Math.floor(at / 60000) * 60000;
    for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(minute))) p[type] = +value;
    o = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - minute;
    if (OFFSETS.size > 4000) OFFSETS.clear();
    OFFSETS.set(key, o);
  }
  return o;
};
const stateAt = (zone, at) => {
  const l = new Date(at + offsetOf(zone, at)), h = l.getUTCHours() + l.getUTCMinutes() / 60, weekday = l.getUTCDay() > 0 && l.getUTCDay() < 6;
  return { v: weekday && h >= WORK[0] && h < WORK[1] ? 2 : h >= AWAKE[0] && h < AWAKE[1] ? 1 : 0, weekday };
};
const word = s => (s.v === 2 ? "At work" : s.v === 0 ? "Asleep" : s.weekday ? "Awake" : "Weekend");
const strength = v => (v === 2 ? 1 : v === 1 ? 0.35 : 0);

function plan(ctx) {
  const now = ctx.now, d = new Date(now), hour12 = ctx.units?.hours !== 24;
  const time = (zone, at) => formatOf(ctx.locale, { timeZone: zone, hour: "numeric", minute: "2-digit", hour12 }).format(new Date(at));
  const cities = CITIES.map(c => { const s = stateAt(c.zone, now); return { ...c, s, time: time(c.zone, now), word: word(s) }; });
  // Half-hour slots from now: how many cities work in each.
  const s0 = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes() < 30 ? 0 : 30).getTime();
  const working = k => CITIES.filter(c => stateAt(c.zone, s0 + k * SLOT + 60000).v === 2);
  const counts = Array.from({ length: AHEAD }, (_, k) => working(k).length), most = Math.max(...counts);
  let start = -1, end = -1;
  if (most >= 2) { start = counts.indexOf(most); end = start; while (end + 1 < AHEAD && counts[end + 1] === most) end++; }
  const win = start < 0 ? null : { from: Math.max(s0 + start * SLOT, start === 0 ? now : 0), to: s0 + (end + 1) * SLOT, out: CITIES.filter(c => !working(start).includes(c)), now: start === 0, count: most };
  // Words for the window, in the iPhone's own time.
  const zone = ctx.timeZone, partsOf = at => formatOf(ctx.locale, { timeZone: zone, hour: "numeric", minute: "2-digit", hour12 }).formatToParts(new Date(at));
  const join = ps => ps.map(p => p.value).join("").trim();
  let range = "", day = "", fromText = "", toText = "";
  if (win) {
    const a = partsOf(win.from), b = partsOf(win.to), pa = a.find(p => p.type === "dayPeriod"), pb = b.find(p => p.type === "dayPeriod");
    const first = pa && pb && pa.value === pb.value ? a.filter(p => p.type !== "dayPeriod") : a;
    range = win.now ? "until " + join(b) : join(first) + "–" + join(b);
    fromText = win.now ? "Now" : join(a); toText = "until " + join(b);
    const dayOf = at => formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).format(new Date(at));
    if (!win.now && dayOf(win.from) !== dayOf(now)) day = dayOf(win.from) === dayOf(now + 86400000) ? "Tomorrow" : formatOf(ctx.locale, { timeZone: zone, weekday: "long" }).format(new Date(win.from));
  }
  const label = !win ? "Next overlap" : win.now ? "Overlap now" : (day || "Today") + "’s overlap";
  const who = !win ? "No two cities work at once" : win.count === N ? "All " + N + " at work" : win.count + " of " + N + " at work, " + win.out.map(c => c.code).join(", ") + " off";
  const short = !win ? "No overlap" : win.now ? "Overlap now" : (day ? day.slice(0, 3) + " " : "Meet ") + join(partsOf(win.from));
  // 24 hour columns from this hour: each city's state, and the overlap's hours.
  const h0 = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()).getTime();
  const ribbon = cities.map(c => Array.from({ length: 24 }, (_, j) => strength(stateAt(c.zone, h0 + j * HOUR + SLOT + 60000).v)));
  const best = Array.from({ length: 24 }, (_, j) => { const at = h0 + j * HOUR + SLOT; return win && at >= s0 + start * SLOT && at < win.to ? 1 : 0; });
  const ticks = [0, 6, 12, 18].map(j => j === 0 ? "Now" : time(zone, h0 + j * HOUR));
  return { cities, win, fromText: fromText || "None", toText: toText || "in the next 4 days", day, range: range || "None soon", label, who, short, ribbon, best, ticks, time };
}

// Parts shared by the families. A clock face redraws each minute, so each family keeps to 13 parts.
const col = (lines, font, weight, o = {}) => Text(lines.join("\n"), { font, weight, color: ink, lineLimit: lines.length, lineGap: 3, ...o });
// One dot for each city row. The rows of text stand q apart (a line of the font plus its line gap), so each dot is q / 1.5 wide with
// half a dot between: the dots then stand q apart too, and the offset centers each dot on its line of text.
const states = (cities, q, font) => { const d = q / 1.5;
  return Dots({ data: cities.map(c => strength(c.s.v)), columns: 1, gap: 0.5, color: accent, width: d, height: cities.length * q - q / 3, offset: { y: (font * 1.2 - d) / 2 }, label: "States: " + cities.map(c => c.code + " " + c.word).join(", ") }); };
const table = (p, o = {}) => HStack({ spacing: 12, align: "top", maxWidth: "infinity", ...o },
  col(p.cities.map(c => c.name), 15, "semibold", LEFT),
  col(p.cities.map(c => c.word), 15, "regular", { color: gray }),
  col(p.cities.map(c => c.time), 15, "semibold", { monospacedDigit: true, textAlign: "trailing", contentTransition: "numericText" }));
const hero = p => [second(p.label, 15), t(p.range, 28, "bold", { accentable: true, minScale: 0.7 }), second(p.who, 15, { minScale: 0.8 })];
const caption = (o = {}) => second("Ribbons: the next 24 hours, from now", 13, { color: muted, ...o });
const ribbons = (p, w, o = {}, thick = false) => {
  const cw = w - 40, q = cw / 24, rows = [], blank = Array(24).fill(null), k = thick ? 4 : 2;
  p.ribbon.forEach(r => { rows.push(...r, ...(thick ? [...r, ...blank, ...blank] : blank)); });
  const best = p.best.map(b => (b ? ink : null));
  rows.push(...best, ...(thick ? best : []));
  const codes = [...p.cities.map(c => c.code), "Meet"];
  return HStack({ spacing: 0, align: "top", ...o },
    col(thick ? codes.flatMap((c, i) => (i < N ? [c, ""] : [c])) : codes, 13, "regular", { color: muted, width: 40, lineGap: (k * q) / (thick ? 2 : 1) - 15.6, frameAlign: "topLeading", fixedSize: true, offset: { y: thick ? (q * 2 - 15.6) / 2 : 0 } }),
    Dots({ data: rows, columns: 24, gap: 0.22, shape: "rounded", color: accent, width: cw, label: "The next 24 hours of each city, and the overlap" }));
};
const hoursIn = p => Text(["Their 9 to 6 in your time", ...p.cities.map(c => c.code + "  " + p.time(p.zone, c.workFrom) + "–" + p.time(p.zone, c.workTo))].join("\n"),
  { font: 15, color: gray, lineLimit: N + 1, lineGap: 3, monospacedDigit: true, padding: 12, background: P("#F0EDE6", "#22242B"), cornerRadius: "concentric", maxWidth: "infinity", frameAlign: "leading", margin: { top: 16 } });

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 15,
  timeline(ctx) {   // 1 picture for each coming minute: the clocks need no data
    const first = Math.floor(ctx.now / 60000) * 60000;
    return Array.from({ length: 60 }, (_, i) => ({ at: first + (i + 1) * 60000, state: {} }));
  },
  relevantNow(ctx) { const p = plan(ctx); return !!(p.win && p.win.now); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, p = plan(ctx);
    const root = { ...base, align: "leading", spacing: 0, frameAlign: "topLeading" };
    if (f === "small") {
      const q = 13 * 1.2 + 2;
      return VStack(root,
        HStack({ spacing: 4, align: "top" }, states(p.cities, q, 13),
          col(p.cities.map(c => c.code), 13, "regular", { color: muted, lineGap: 2 }),
          col(p.cities.map(c => c.time), 13, "semibold", { lineGap: 2, monospacedDigit: true, textAlign: "trailing", maxWidth: "infinity", frameAlign: "trailing" })),
        Spacer(),
        second(p.short, 13, { minScale: 0.85 }));
    }
    if (f === "medium") {   // who is at work now at the left, the next overlap at the right
      const q = 15 * 1.2 + 3;
      return HStack({ ...root, spacing: 16, align: "top" },
        HStack({ spacing: 8, align: "top" }, states(p.cities, q, 15),
          col(p.cities.map(c => c.code), 15, "regular", { color: muted }),
          col(p.cities.map(c => c.time), 15, "semibold", { monospacedDigit: true, textAlign: "trailing", contentTransition: "numericText" })),
        VStack({ spacing: 8, align: "leading", ...LEFT },
          second(p.label, 15, { lineLimit: 2 }),
          t(p.fromText, 20, "bold", { accentable: true, minScale: 0.8 }),
          second(p.toText, 15, { minScale: 0.8 })));
    }
    p.zone = ctx.timeZone;
    p.cities.forEach(c => { const at = workStart(c.zone, ctx.now); c.workFrom = at; c.workTo = at + 9 * HOUR; });
    const top = { ...root, spacing: 2 };
    if (f === "extraWide")
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ spacing: 2, align: "leading", ...LEFT }, ...hero(p), table(p, { padding: { top: 14 } }), hoursIn(p)),
        ribbons(p, (W - 40 - 32) / 2, { maxWidth: "infinity", frameAlign: "topLeading", padding: { top: 6 } }, true));
    return VStack(top, ...hero(p), table(p, { padding: { top: 14 } }), ribbons(p, W - 40, { padding: { top: 14 } }), caption({ padding: { top: 4 } }), f === "extraLarge" ? hoursIn(p) : null);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const p = plan(ctx); return VStack({ spacing: 0 }, Icon("globe-hemisphere-west", { font: 15 }), Text(p.win ? (p.win.now ? "Now" : p.short.replace(/^\S+ /, "")) : "None", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const p = plan(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(p.label, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text(p.range, { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(p.cities.slice(0, 2).map(c => c.code + " " + c.time).join(" · "), { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => Text(plan(ctx).short, { lineLimit: 1, minScale: 0.6 }),
  },
};
// The next start of a city's working day, as a moment.
function workStart(zone, now) {
  for (let k = 0; k < 24 * 8; k++) { const at = Math.floor(now / SLOT) * SLOT + k * SLOT; if (stateAt(zone, at + 60000).v === 2 && stateAt(zone, at - SLOT + 60000).v !== 2) return at; }
  return now;
}
