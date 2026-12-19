// Star of the Month: a constellation that is easy to spot in the evening this month from a fixed city (New York), how to find it, its brightest star, and where it stands at 9 PM tonight.
// Worked out on the phone from the date: no location is read and nothing is fetched. Change CITY for another place in the northern half of the world.
const CITY = { name: "New York", lat: 40.7128, lon: -74.006, zone: "America/New_York", hour: 21 };
// One for each month, January first. ra in hours, dec in degrees: the middle of the figure. stars: its main stars in hundredths (ra x 100, dec x 100), and the lines between them (by index).
const SKY = [
  { name: "Orion", star: "Rigel", find: "Three stars in a row make Orion's Belt.", ra: 5.6, dec: 3,
    stars: [[592, 740], [542, 635], [568, -194], [560, -120], [553, -30], [580, -967], [524, -820]], lines: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]], bright: 6 },
  { name: "Canis Major", short: "C. Major", star: "Sirius, the brightest star at night", find: "Follow Orion's Belt down and to the left to Sirius.", ra: 6.9, dec: -22,
    stars: [[675, -1672], [638, -1796], [698, -2897], [714, -2639], [740, -2930], [634, -3006]], lines: [[1, 0], [0, 3], [3, 2], [3, 4], [2, 5]], bright: 0 },
  { name: "Gemini", star: "Pollux", find: "Two bright stars side by side, Castor and Pollux, are the twins' heads.", ra: 7.1, dec: 24,
    stars: [[758, 3190], [776, 2800], [663, 1640], [673, 2510], [734, 2200], [638, 2250]], lines: [[0, 3], [3, 5], [1, 4], [4, 2], [0, 1]], bright: 1 },
  { name: "Leo", star: "Regulus", find: "A backward question mark of stars is the lion's head and mane.", ra: 10.7, dec: 18,
    stars: [[1014, 1197], [1012, 1676], [1033, 1984], [1028, 2342], [988, 2600], [976, 2377], [1124, 2052], [1124, 1543], [1182, 1457]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 8], [8, 7], [7, 0]], bright: 0 },
  { name: "Ursa Major", short: "U. Major", star: "Alioth", find: "Seven bright stars make the Big Dipper, the Great Bear's back and tail.", ra: 12.3, dec: 56,
    stars: [[1106, 6175], [1103, 5638], [1190, 5369], [1226, 5703], [1290, 5596], [1340, 5493], [1379, 4931]], lines: [[6, 5], [5, 4], [4, 3], [3, 0], [0, 1], [1, 2], [2, 3]], bright: 4 },
  { name: "Boötes", star: "Arcturus", find: "Follow the curve of the Big Dipper's handle to bright orange Arcturus.", ra: 14.7, dec: 30,
    stars: [[1426, 1918], [1475, 2707], [1526, 3331], [1503, 4039], [1453, 3831], [1453, 3037], [1391, 1840]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]], bright: 0 },
  { name: "Scorpius", star: "Antares", find: "A curved hook of stars, with red Antares at the scorpion's heart.", ra: 16.9, dec: -31,
    stars: [[1649, -2643], [1609, -1981], [1601, -2262], [1598, -2611], [1635, -2559], [1660, -2822], [1684, -3429], [1686, -3805], [1690, -4236], [1720, -4324], [1762, -4300], [1779, -4013], [1771, -3903], [1756, -3710]],
    lines: [[1, 2], [2, 3], [2, 4], [4, 0], [0, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]], bright: 0 },
  { name: "Lyra", star: "Vega", find: "Bright blue-white Vega sits beside a small diamond of stars.", ra: 18.8, dec: 36,
    stars: [[1862, 3878], [1874, 3960], [1875, 3760], [1891, 3690], [1898, 3269], [1883, 3336]], lines: [[0, 1], [0, 2], [2, 3], [3, 4], [4, 5], [5, 2]], bright: 0 },
  { name: "Cygnus", star: "Deneb", find: "A big cross of stars along the Milky Way, also called the Northern Cross.", ra: 20.4, dec: 38,
    stars: [[2069, 4528], [2037, 4026], [1994, 3508], [1951, 2796], [2077, 3397], [1975, 4513]], lines: [[0, 1], [1, 2], [2, 3], [5, 1], [1, 4]], bright: 0 },
  { name: "Pegasus", star: "Enif", find: "Four stars make a big square, the Great Square of Pegasus.", ra: 23.2, dec: 19,
    stars: [[2308, 1521], [2306, 2808], [2414, 2909], [2422, 1518], [2174, 988], [2217, 620], [2272, 3022]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 5], [5, 4], [1, 6]], bright: 4 },
  { name: "Cassiopeia", star: null, find: "Five bright stars make a big W, or an M when it turns over.", ra: 1.0, dec: 60,
    stars: [[15, 5915], [68, 5654], [95, 6072], [143, 6024], [191, 6367]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]], bright: -1 },
  { name: "Taurus", star: "Aldebaran", find: "Orange Aldebaran sits in a V of stars, with the Pleiades cluster nearby.", ra: 4.5, dec: 19,
    stars: [[460, 1651], [448, 1590], [433, 1563], [438, 1754], [448, 1918], [544, 2861], [563, 2114], [401, 1249], [379, 2410]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [2, 7]], bright: 0 },
];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Star chart on night blue: the figure as white dots joined by thin lines, its brightest star in gold.
const GOLD = "#F5C451", WHITE = "#FFFFFF";
const { t, second, hero, pair, box, root } = system({ ground: { light: "#0B1230", dark: "#070C22" }, well: { light: "#17204A", dark: "#121A3D" }, ink: WHITE, gray: "#FFFFFFB8", accent: GOLD, muted: "#FFFFFF8C" });

// The date where the phone is, and 9 PM of that date in the city.
const partsIn = (ms, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(new Date(ms))) p[type] = +value; return p; };
const offsetH = (ms, zone) => { const p = partsIn(ms, zone); return (Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - ms) / 3600000; };
const tonight = ctx => { const p = partsIn(ctx.now, ctx.timeZone), guess = Date.UTC(p.year, p.month - 1, p.day, CITY.hour, 0); return { month: p.month, at: guess - offsetH(guess, CITY.zone) * 3600000 }; };
// Local sidereal time (hours) and the height and compass bearing of a point of the sky, standard formulas.
const lst = ms => { const d = (ms - Date.UTC(2000, 0, 1, 12)) / 86400000; return ((18.697374558 + 24.06570982441908 * d + CITY.lon / 15) % 24 + 24) % 24; };
const rad = Math.PI / 180;
const altAz = (ra, dec, ms) => { const H = (lst(ms) - ra) * 15 * rad, f = CITY.lat * rad, d = dec * rad;
  const alt = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H)) / rad;
  const az = (Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(H) * Math.sin(f)) / rad + 360) % 360;
  return { alt, az }; };
const COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
const where = p => p.alt < 0 ? "Below the horizon" : p.alt >= 80 ? "Almost overhead" : (p.alt < 15 ? "Low" : p.alt < 40 ? "Partway up" : p.alt < 65 ? "Halfway up" : "High") + " in the " + COMPASS[Math.round(p.az / 45) % 8];
const sayTime = ctx => formatOf(ctx.locale, { hour: "numeric", minute: ctx.units?.hours === 24 ? "2-digit" : undefined, hourCycle: ctx.units?.hours === 24 ? "h23" : undefined, timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 1, CITY.hour)));
const MONTHS = ctx => Array.from({ length: 12 }, (_, m) => formatOf(ctx.locale, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, m, 15))));

// The figure, seen facing it: east to the left, as in the sky. Fitted into w x h.
const figure = (c, w, h, dot = 4) => { const cos = Math.cos(c.dec * rad), pts = c.stars.map(([r, e]) => { const ra = r / 100, dec = e / 100; let dra = ra - c.ra; if (dra > 12) dra -= 24; if (dra < -12) dra += 24; return [-dra * 15 * cos, -(dec - c.dec)]; });
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), sw = Math.max(...xs) - x0 || 1, sh = Math.max(...ys) - y0 || 1, k = Math.min((w - 2 * dot - 8) / sw, (h - 2 * dot - 8) / sh);
  const ox = (w - sw * k) / 2, oy = (h - sh * k) / 2, at = p => [(ox + (p[0] - x0) * k) / w, (oy + (p[1] - y0) * k) / h];
  return ZStack({ align: "topLeading", width: w, height: h, label: "The stars of " + c.name },
    Path({ d: c.lines.flatMap(([a, b]) => [["M", ...at(pts[a])], ["L", ...at(pts[b])]]), stroke: { color: WHITE, opacity: 0.45 }, lineWidth: 1.5, lineCap: "round", width: w, height: h }),
    pts.map((p, i) => { const [x, y] = at(p), big = i === c.bright, d = big ? dot * 2.2 : dot * 1.3; return Circle({ fill: big ? GOLD : WHITE, width: d, height: d, offset: { x: x * w - d / 2, y: y * h - d / 2 }, accentable: big }); })); };
// Height above the horizon tonight, as a quarter arc from the horizon to overhead.
const heightArc = (p, w) => { const v = Math.max(0, Math.min(90, p.alt)) / 90;
  return ZStack({ width: w, height: w / 2 + 8, label: "About " + Math.round(Math.max(0, p.alt)) + " degrees up" },
    Path({ d: [["A", 0.5, 1, 0.5, 180, 270]], stroke: { color: WHITE, opacity: 0.18 }, lineWidth: 6, lineCap: "round", width: w, height: w / 2 }),
    Path({ d: [["A", 0.5, 1, 0.5, 180, 180 + 90 * v]], stroke: GOLD, lineWidth: 6, lineCap: "round", width: w, height: w / 2, hidden: v <= 0 })); };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, n = tonight(ctx), c = SKY[n.month - 1], p = altAz(c.ra, c.dec, n.at), month = MONTHS(ctx)[n.month - 1];
    const COL = { ...root, align: "leading", spacing: 0 }, time = sayTime(ctx);
    const label = "Star of " + month, look = where(p), atTime = time + ": " + look.charAt(0).toLowerCase() + look.slice(1);
    if (f === "small") return VStack(COL, second(month, 15, LEFT), t(c.name, 20, "bold", { minScale: 0.7, accentable: true, ...LEFT }), Spacer({ minLength: 2 }),
      HStack({ maxWidth: "infinity" }, figure(c, 122, 34, 3)), Spacer({ minLength: 2 }), second(atTime, 13, { lineLimit: 2, ...LEFT }));
    if (f === "medium") return HStack({ ...COL, spacing: 16 }, ZStack({ width: 122, height: 122, background: { light: "#17204A", dark: "#121A3D" }, cornerRadius: "concentric" }, figure(c, 110, 110, 3)),
      VStack({ align: "leading", spacing: 4, maxWidth: "infinity", maxHeight: "infinity" }, hero(label, c.name, 28, { minScale: 0.6 }), Spacer({ minLength: 0 }),
        t(atTime, 15, "semibold", { color: GOLD, lineLimit: 2, ...LEFT })));
    const facts = w => VStack({ align: "leading", spacing: 12, width: w },
      t(c.find, 15, "regular", { lineLimit: 2, ...LEFT }),
      HStack({ spacing: 12, maxWidth: "infinity" }, heightArc(p, 64), pair(look, "At " + time + " tonight in " + CITY.name, 15)),
      c.star ? pair("Brightest star", c.star, 15) : null);
    const year = w => { const all = MONTHS(ctx), cw = (w - 24 - 12) / 2;
      return box({ width: w, spacing: 4, cornerRadius: "concentric" }, HStack({ maxWidth: "infinity", padding: { bottom: 4 } }, t("The year's evening sky", 15, "semibold"), Spacer(), second(CITY.name, 13)),
        Grid({ hSpacing: 12, vSpacing: 4 }, Array.from({ length: 6 }, (_, r) => GridRow([r, r + 6].map(m => HStack({ spacing: 6, width: cw },
          t(all[m].slice(0, 3), 13, m === n.month - 1 ? "semibold" : "regular", { color: m === n.month - 1 ? GOLD : "#FFFFFFB8", width: 32 }), t(SKY[m].name, 13, m === n.month - 1 ? "semibold" : "regular", { color: m === n.month - 1 ? GOLD : WHITE, ...LEFT })))))) ); };
    const top = (w, h) => HStack({ spacing: 16, width: w, align: "top" }, VStack({ align: "leading", spacing: 0, maxWidth: "infinity" }, hero(label, c.name, 34, { minScale: 0.6 })),
      ZStack({ width: h, height: h, background: { light: "#17204A", dark: "#121A3D" }, cornerRadius: "concentric" }, figure(c, h - 12, h - 12, 3.5)));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...COL, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(col, 120), Spacer({ minLength: 12 }), facts(col), Spacer({ minLength: 0 })),
        VStack({ width: col, maxHeight: "infinity" }, year(col), Spacer({ minLength: 0 }))); }
    if (f === "large") return VStack(COL, top(W - 40, 132), Spacer({ minLength: 16 }), facts(W - 40), Spacer({ minLength: 0 }));
    return VStack(COL, top(W - 40, 150), Spacer({ minLength: 16 }), facts(W - 40), Spacer({ minLength: 16 }), year(W - 40), Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const c = SKY[tonight(ctx).month - 1]; return VStack({ spacing: 0 }, Icon("star", { font: 17, style: "fill", label: "Star of the month" }), Text(c.short ?? c.name, { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const n = tonight(ctx), c = SKY[n.month - 1]; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(c.name, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text("At " + sayTime(ctx) + " tonight", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(where(altAz(c.ra, c.dec, n.at)), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const n = tonight(ctx); return Text(MONTHS(ctx)[n.month - 1] + ": " + SKY[n.month - 1].name, { lineLimit: 1, minScale: 0.6 }); },
  },
};
