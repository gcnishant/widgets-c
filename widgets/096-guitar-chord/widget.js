// Guitar Chord: one chord a day, standard tuning E A D G B E (low to high), drawn as a chord box.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// CHORDS: [name, full name, frets low E to high E (x muted, 0 open), fingers (0 none), notes, barre on finger 1, a note this shape leaves out]
const CHORDS = [
  ["C", "C major", "x32010", "032010", "C E G", 0], ["A", "A major", "x02220", "001230", "A C# E", 0],
  ["G", "G major", "320003", "210003", "G B D", 0], ["E", "E major", "022100", "023100", "E G# B", 0],
  ["D", "D major", "xx0232", "000132", "D F# A", 0], ["Am", "A minor", "x02210", "002310", "A C E", 0],
  ["Em", "E minor", "022000", "023000", "E G B", 0], ["Dm", "D minor", "xx0231", "000231", "D F A", 0],
  ["E7", "E seventh", "020100", "020100", "E G# B D", 0], ["A7", "A seventh", "x02020", "002030", "A C# E G", 0],
  ["D7", "D seventh", "xx0212", "000213", "D F# A C", 0], ["G7", "G seventh", "320001", "320001", "G B D F", 0],
  ["C7", "C seventh", "x32310", "032410", "C E G Bb", 0, "G"], ["B7", "B seventh", "x21202", "021304", "B D# F# A", 0],
  ["Cmaj7", "C major seventh", "x32000", "032000", "C E G B", 0], ["Fmaj7", "F major seventh", "xx3210", "003210", "F A C E", 0],
  ["Amaj7", "A major seventh", "x02120", "002130", "A C# E G#", 0], ["Dmaj7", "D major seventh", "xx0222", "000123", "D F# A C#", 0],
  ["Gmaj7", "G major seventh", "320002", "320001", "G B D F#", 0], ["Emaj7", "E major seventh", "021100", "031200", "E G# B D#", 0],
  ["Am7", "A minor seventh", "x02010", "002010", "A C E G", 0], ["Em7", "E minor seventh", "020000", "020000", "E G B D", 0],
  ["Dm7", "D minor seventh", "xx0211", "000211", "D F A C", 1], ["Bm7", "B minor seventh", "x20202", "010203", "B D F# A", 0],
  ["Dsus2", "D suspended 2nd", "xx0230", "000130", "D E A", 0], ["Dsus4", "D suspended 4th", "xx0233", "000134", "D G A", 0],
  ["Asus2", "A suspended 2nd", "x02200", "001200", "A B E", 0], ["Asus4", "A suspended 4th", "x02230", "001230", "A D E", 0],
  ["Esus4", "E suspended 4th", "022200", "023400", "E A B", 0], ["Cadd9", "C add 9", "x32030", "032040", "C E G D", 0],
  ["Eadd9", "E add 9", "024100", "024100", "E G# B F#", 0], ["Aadd9", "A add 9", "x02420", "001420", "A C# E B", 0],
  ["F", "F major", "133211", "134211", "F A C", 1], ["Bm", "B minor", "x24432", "013421", "B D F#", 1],
  ["B", "B major", "x24442", "012341", "B D# F#", 1], ["F#m", "F sharp minor", "244222", "134111", "F# A C#", 1],
  ["Bb", "B flat major", "x13331", "012341", "Bb D F", 1], ["Cm", "C minor", "x35543", "013421", "C Eb G", 1],
  ["Fm", "F minor", "133111", "134111", "F Ab C", 1], ["Gm", "G minor", "355333", "134111", "G Bb D", 1],
  ["C#m", "C sharp minor", "x46654", "013421", "C# E G#", 1], ["F#", "F sharp major", "244322", "134211", "F# A# C#", 1],
  ["Ab", "A flat major", "466544", "134211", "Ab C Eb", 1], ["Bbm", "B flat minor", "x13321", "013421", "Bb Db F", 1],
  ["Bb7", "B flat seventh", "x13131", "013141", "Bb D F Ab", 1], ["F7", "F seventh", "131211", "131211", "F A C Eb", 1],
  ["Gm7", "G minor seventh", "353333", "131111", "G Bb D F", 1],
];
const N = CHORDS.length, TUNE = [4, 9, 2, 7, 11, 4], PCS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pcOf = n => (PCS[n[0]] + (n[1] === "#" ? 1 : n[1] === "b" ? -1 : 0) + 12) % 12;
const ROLE = { 0: "root", 3: "minor 3rd", 4: "major 3rd", 5: "4th", 7: "5th", 10: "minor 7th", 11: "major 7th" };
const shape = c => {
  const frets = [...c[2]].map(ch => (ch === "x" ? -1 : +ch)), fingers = [...c[3]].map(Number), ones = fingers.map((f, i) => (f === 1 ? i : -1)).filter(i => i >= 0);
  const barre = c[5] && ones.length > 1 ? { fret: frets[ones[0]], from: ones[0], to: ones[ones.length - 1] } : null;
  const played = frets.filter(f => f > 0), max = Math.max(0, ...played), start = max <= 4 ? 1 : Math.min(...played);
  const list = c[4].split(" "), root = pcOf(list[0]);
  const at = frets.map((f, i) => (f < 0 ? "" : list.find(n => pcOf(n) === (TUNE[i] + f) % 12) || ""));
  const roles = list.map(n => { const iv = (pcOf(n) - root + 12) % 12; const r = iv === 2 ? (c[1].includes("add") ? "9th" : "2nd") : ROLE[iv]; return n === c[6] ? "not played" : r; });
  return { name: c[0], long: c[1], frets, fingers, barre, start, list, roles, at };
};

const P = (light, dark) => ({ light, dark });
const INK = "#F2E6D8", AMBER = "#F2A93B", BROWN = P("#2A1D17", "#1E1511"), BOARD = P("#45322A", "#3A2A22");
const { t, second, main, quiet, round, root, ground, ink, gray, muted } = system({ ground: BROWN, well: P("#3A2A21", "#2C2019"), ink: INK, gray: "#F2E6D8B3", accent: AMBER, muted: "#F2E6D89E" });

// The chord box: strings run down, frets across. sp: string gap, d: dot, fh: fret height, g: gutter for the start fret, mk: X and O row.
function chordBox(s, { sp, d, fh, g, mk, row }) {
  const W = g + d + 5 * sp, top = mk + 4, H = top + 4 * fh + (row ? 22 : 0), xs = i => g + d / 2 + i * sp, yF = k => top + k * fh, Q = (x, y) => [x / W, y / H];
  const grid = [], xo = [], oo = [], m = mk * 0.4, mn = Math.min(W, H);
  for (let i = 0; i < 6; i++) grid.push(["M", ...Q(xs(i), top)], ["L", ...Q(xs(i), yF(4))]);
  for (let k = 0; k <= 4; k++) grid.push(["M", ...Q(xs(0), yF(k))], ["L", ...Q(xs(5), yF(k))]);
  s.frets.forEach((f, i) => {
    const cx = xs(i), cy = mk / 2;
    if (f < 0) xo.push(["M", ...Q(cx - m, cy - m)], ["L", ...Q(cx + m, cy + m)], ["M", ...Q(cx + m, cy - m)], ["L", ...Q(cx - m, cy + m)]);
    if (f === 0) oo.push(["M", ...Q(cx + m, cy)], ["A", cx / W, cy / H, m / mn, 0, 360]);
  });
  const digit = (n, o = {}) => Text(String(n), { font: 13, weight: "bold", color: BROWN, width: d, height: d, textAlign: "center", ...o });
  const dotY = f => yF(f - s.start + 0.5) - d / 2, b = s.barre;
  const dots = s.frets.map((f, i) => (f > 0 && !(b && s.fingers[i] === 1 && f === b.fret) ? ZStack({ width: d, height: d, offset: { x: xs(i) - d / 2, y: dotY(f) } }, Circle({ fill: AMBER }), digit(s.fingers[i])) : null));
  const label = (b ? "Barre on fret " + b.fret + "; " : "") + s.frets.map((f, i) => "EADGBE"[i] + (f < 0 ? " muted" : f === 0 ? " open" : " fret " + f)).join(", ");
  return ZStack({ align: "topLeading", width: W, height: H, label },
    Rectangle({ fill: BOARD, width: xs(5) - xs(0), height: 4 * fh, offset: { x: xs(0), y: top } }),
    Path({ d: grid, width: W, height: H, stroke: { color: INK, opacity: 0.45 }, lineWidth: 1.5 }),
    s.start === 1 ? Rectangle({ fill: INK, width: xs(5) - xs(0) + 2, height: 5, offset: { x: xs(0) - 1, y: top - 4 } }) : t(s.start, 13, "semibold", { color: gray, width: g, height: fh, frameAlign: "leading", offset: { x: 0, y: top } }),
    xo.length ? Path({ d: xo, width: W, height: H, stroke: { color: INK, opacity: 0.75 }, lineWidth: 2, lineCap: "round" }) : null,
    oo.length ? Path({ d: oo, width: W, height: H, stroke: { color: INK, opacity: 0.75 }, lineWidth: 1.8 }) : null,
    b ? ZStack({ align: "leading", width: xs(b.to) - xs(b.from) + d, height: d, offset: { x: xs(b.from) - d / 2, y: dotY(b.fret) } }, Capsule({ fill: AMBER }), digit(1)) : null,
    dots,
    row ? s.at.map((n, i) => (n ? t(n, 13, "regular", { color: muted, width: sp, height: 16, textAlign: "center", offset: { x: xs(i) - sp / 2, y: yF(4) + 6 } }) : null)) : null);
}

const view = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), off = ctx.state.day === today ? ctx.state.offset : 0, i = (((today + off) % N) + N) % N;
  return { today, off, i, s: shape(CHORDS[i]), label: off === 0 ? "Today's chord" : "Chord " + (i + 1) + " of " + N };
};
const step = (ctx, by) => { const v = view(ctx); ctx.state.day = v.today; ctx.state.offset = by === 0 ? 0 : (((v.off + by) % N) + N) % N; };
const notesCol = s => VStack({ align: "leading", spacing: 0 }, s.list.map((n, k) => HStack({ spacing: 6, height: 32 }, t(n, 15, "bold", { width: 30, frameAlign: "leading" }), second(s.roles[k], 13))));
const head = (v, f) => VStack({ align: "leading", spacing: 2 }, second(v.label, 15), HStack({ align: "baseline", spacing: 10 },
  t(v.s.name, 34, "bold", { color: AMBER, accentable: true, contentTransition: "numericText" }), f === "medium" ? null : second(v.s.long + (v.s.barre ? " · barre" : ""), 15)));
const upcoming = (ctx, v, n) => VStack({ align: "leading", spacing: 0 }, t("Coming up", 17, "semibold", { height: 26 }),
  Array.from({ length: n }, (_, k) => { const c = shape(CHORDS[(((v.today + k + 1) % N) + N) % N]); return HStack({ spacing: 8, height: 32 }, second(sayDay(v.today + k + 1, ctx.locale, { weekday: "short" }), 15, { width: 44, frameAlign: "leading" }), t(c.name, 15, "semibold", { width: 60, frameAlign: "leading" }), second(c.list.join(" "), 15, { maxWidth: "infinity", frameAlign: "trailing" })); }));
const bar = v => HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, quiet("Previous", "prev"), quiet("Today", "today", undefined, { hidden: v.off === 0 }), main("Next", "next", undefined, { icon: "caret-right", maxWidth: "infinity" }));

widget = {
  layout: 2,
  initialState: { day: null, offset: 0 },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: { next(ctx) { step(ctx, 1); }, prev(ctx) { step(ctx, -1); }, today(ctx) { step(ctx, 0); } },
  leftOut: { small: ["prev", "today"] },
  render(ctx) {
    const f = ctx.family, v = view(ctx), s = v.s, col = { ...root, design: "rounded", align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, HStack({ spacing: 8, height: 36 }, t(s.name, 17, "bold", { color: AMBER, accentable: true, maxWidth: "infinity", frameAlign: "leading", minScale: 0.8 }),
      Button({ action: "next" }, Icon("caret-right", { label: "Next chord", font: 17, weight: "bold", color: BROWN, width: 36, height: 36, background: INK, clip: "circle" }))),
      Spacer({ minLength: 4 }), VStack({ maxWidth: "infinity" }, chordBox(s, { sp: 17, d: 16, fh: 16, g: 14, mk: 12 })));
    if (f === "medium") return HStack({ ...root, design: "rounded", spacing: 12, align: "top" },
      VStack({ align: "leading", spacing: 0, ...FULL }, head(v, f), second(s.list.join(" "), 15, { padding: { top: 2 } }), Spacer({ minLength: 6 }),
        HStack({ spacing: 8, margin: { leading: -4, bottom: -4 } }, round("caret-left", "Previous chord", "prev"), main("Next", "next", undefined, { height: 36 }), round("arrow-counter-clockwise", "Back to today's chord", "today", undefined, { hidden: v.off === 0 }))),
      chordBox(s, { sp: 21, d: 18, fh: 26, g: 16, mk: 14 }));
    const big = f === "extraLarge" || f === "extraWide", box = big ? { sp: 27, d: 24, fh: 40, g: 18, mk: 16, row: true } : { sp: 27, d: 22, fh: 36, g: 18, mk: 16, row: true };
    const body = HStack({ spacing: 16, align: "top" }, chordBox(s, box), notesCol(s));
    if (f === "extraWide") return HStack({ ...root, design: "rounded", spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, ...FULL }, head(v, f), Spacer({ minLength: 16, maxHeight: 16 }), body, Spacer()),
      VStack({ align: "leading", spacing: 0, ...FULL }, upcoming(ctx, v, 6), Spacer({ minLength: 12 }), bar(v)));
    return VStack(col, head(v, f), Spacer({ minLength: 16, maxHeight: 16 }), body, f === "extraLarge" ? [Spacer({ minLength: 16 }), upcoming(ctx, v, 4)] : null, Spacer({ minLength: 12 }), bar(v));
  },
  extraWide: ctx => widget.render(ctx),
};
