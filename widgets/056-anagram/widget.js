// Anagram: one scrambled word a day as letter tiles, with a hint of its kind. Shuffle mixes the tiles again, Reveal shows the word.
// The words are everyday English words picked for this widget. Each was checked against large word lists, plurals and verb forms
// included, so that its letters spell no other everyday word, and each day's starting scramble is itself no word. The answer covers itself again at midnight.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.25 }, width: 1 }, ...o, hidden: undefined })),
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// [the word, its scramble, a hint of its kind]
const WORDS = [
  ["WINDOW", "WDONWI", "home"],
  ["CAMPING", "AMGICPN", "outdoors"],
  ["AUTUMN", "TMUUNA", "season"],
  ["LIBRARY", "RYARBIL", "school"],
  ["CRYSTAL", "SARCYLT", "stone"],
  ["BATTERY", "RTAEBYT", "tech"],
  ["BLANKET", "NATBEKL", "home"],
  ["MAGNET", "MNTEAG", "science"],
  ["COOKIE", "EICKOO", "food"],
  ["SCOOTER", "ESTRCOO", "vehicle"],
  ["PLUMBER", "EUPMRLB", "jobs"],
  ["HELMET", "MTHELE", "safety"],
  ["MITTEN", "TTNMEI", "clothing"],
  ["ROCKET", "OTCERK", "space"],
  ["BUTTER", "UBERTT", "food"],
  ["COFFEE", "FEFECO", "drink"],
  ["RHYTHM", "TMRHYH", "music"],
  ["SQUIRREL", "LEIRRUSQ", "animal"],
  ["OXYGEN", "GNEYXO", "science"],
  ["HARBOR", "HRAORB", "city"],
  ["ORBIT", "BTROI", "space"],
  ["JACKET", "CKTAEJ", "clothing"],
  ["PILOT", "TOPIL", "jobs"],
  ["TRUMPET", "PERTTMU", "music"],
  ["PICNIC", "NIPCCI", "outdoors"],
  ["SPRING", "RNPGIS", "season"],
  ["BLIZZARD", "ADBILRZZ", "weather"],
  ["ISLAND", "NSADIL", "nature"],
  ["GUITAR", "TRAIUG", "music"],
  ["TICKET", "IKTTEC", "travel"],
  ["WHISTLE", "TLEHWSI", "sound"],
  ["BREEZE", "EEZERB", "weather"],
  ["VOLCANO", "OVLONAC", "nature"],
  ["THUNDER", "REHTNDU", "weather"],
  ["BANANA", "NBAAAN", "food"],
  ["ORCHARD", "AODRRCH", "nature"],
  ["PUMPKIN", "UPKMINP", "food"],
  ["GALAXY", "LXYGAA", "space"],
  ["PASSPORT", "SRAPTSOP", "travel"],
  ["COMPASS", "SPAMCOS", "outdoors"],
  ["POTATO", "OAOPTT", "food"],
  ["CHERRY", "YRRECH", "food"],
  ["SANDAL", "SNALDA", "clothing"],
  ["RABBIT", "BBTIAR", "animal"],
  ["KEYBOARD", "DOBYAEKR", "tech"],
  ["BEAVER", "RAEVBE", "animal"],
  ["DOCTOR", "CROTDO", "jobs"],
  ["SEAWEED", "SWEEADE", "sea"],
  ["NOODLE", "OEONDL", "food"],
  ["LUGGAGE", "GELGGAU", "travel"],
  ["FOSSIL", "SSFOLI", "science"],
  ["JUNGLE", "LEJGUN", "nature"],
  ["ARCHERY", "ECYARRH", "sport"],
  ["POCKET", "OETCKP", "clothing"],
  ["PILLOW", "OPLIWL", "home"],
  ["WRENCH", "CNHEWR", "tools"],
  ["SCIENCE", "IECCENS", "school"],
  ["BICYCLE", "BCEILCY", "vehicle"],
  ["MONKEY", "KEYONM", "animal"],
  ["MUSEUM", "UUMMES", "city"],
  ["COCOA", "ACOCO", "drink"],
  ["OCTOPUS", "STOPOCU", "animal"],
  ["WIZARD", "DZWIRA", "story"],
  ["SAILOR", "RLSIOA", "sea"],
  ["CACTUS", "UTCSAC", "plant"],
  ["VALLEY", "LEAVLY", "nature"],
  ["DIAMOND", "ODMDNIA", "stone"],
  ["JOURNEY", "YUJOENR", "travel"],
  ["CHEESE", "EESCEH", "food"],
  ["SHADOW", "OASWDH", "light"],
  ["BUTTON", "OTUNBT", "clothing"],
  ["SUBWAY", "ASBUYW", "city"],
  ["BACKPACK", "KKPAACCB", "travel"],
  ["COMET", "MTCOE", "space"],
  ["LIZARD", "AZLDRI", "animal"],
  ["HONEY", "NYOEH", "food"],
  ["MELODY", "LDOEYM", "music"],
  ["FEATHER", "EAFRTHE", "bird"],
  ["MARKET", "RMTKAE", "city"],
  ["BALLOON", "LLONOAB", "party"],
  ["PIANO", "INAOP", "music"],
  ["BAMBOO", "MAOOBB", "plant"],
  ["COTTON", "OONCTT", "fabric"],
  ["PENGUIN", "UIPNGEN", "animal"],
  ["FLAMINGO", "NAFOGLMI", "bird"],
  ["SPARKLE", "RAPKSEL", "light"],
  ["TOMATO", "ATMOOT", "food"],
  ["LAGOON", "NOGLAO", "nature"],
  ["MUFFIN", "FUINFM", "food"],
  ["UNICORN", "NUNOCRI", "story"],
  ["BUCKET", "UCBKTE", "tools"],
  ["COPPER", "PPRCEO", "metal"],
  ["PENCIL", "EILPCN", "school"],
  ["WALNUT", "AUTLNW", "food"],
  ["GIRAFFE", "EGFARIF", "animal"],
  ["VELVET", "ELTVVE", "fabric"],
  ["CYCLING", "LGICCNY", "sport"],
  ["DONKEY", "NEKYOD", "animal"],
  ["HAMMER", "MAREHM", "tools"],
  ["MIRROR", "RRIORM", "home"],
  ["KNIGHT", "NIGHKT", "story"],
  ["SUMMER", "MSRUEM", "season"],
  ["SPARROW", "ROPSRWA", "bird"],
  ["SCARF", "CRAFS", "clothing"],
  ["CONFETTI", "NETCTFIO", "party"],
  ["TULIP", "IUTPL", "plant"],
  ["RAINBOW", "WABONIR", "weather"],
  ["PEBBLE", "LPEBEB", "stone"],
  ["SUNSHINE", "SESNNHIU", "weather"],
  ["MEADOW", "WDEOMA", "nature"],
  ["PEPPER", "EPEPRP", "food"],
  ["MUSHROOM", "OMHRSOMU", "plant"],
  ["TRACTOR", "CTTARRO", "vehicle"],
];
const N = WORDS.length;
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const TILE = "#F6EBD3", TILE_INK = "#2A2018", GOLD = "#F2C14E";
const { t, second, main, quiet, ink, muted, root } = system({ ground: P("#2F5D50", "#1D3B33"), well: P("#3D6E60", "#28493F"), ink: "#FFFFFF", gray: "#FFFFFFC7", accent: GOLD, muted: "#FFFFFFA6" });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const wordOn = day => WORDS[((day % N) + N) % N];
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// the tiles as they stand: the day's scramble, or a fresh mix after each Shuffle (never the word itself)
const mixOf = (w, day, k) => { if (!k) return [...w[1]];
  const r = dice((day * 31 + k * 7919) % 2147483646 + 1), l = [...w[0]];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l.join("") === w[0] ? [...w[1]] : l; };
// the tiles as they stand; if a Shuffle would show the same order again, take the next mix
const lettersOf = (ctx, day) => { const w = wordOn(day), k = (ctx.state.mix || {})[day] || 0, a = mixOf(w, day, k);
  return k && a.join("") === mixOf(w, day, k - 1).join("") ? mixOf(w, day, k + 1) : a; };
const view = ctx => { const today = todayOf(ctx); return { today, w: wordOn(today), open: !!(ctx.state.seen || {})[today], letters: lettersOf(ctx, today) }; };

// the motif: square letter tiles on a rack. Revealed, the tiles spell the word in gold.
function tiles(v, w, maxPerRow = 8) {
  const ls = v.open ? [...v.w[0]] : v.letters, perRow = Math.min(maxPerRow, ls.length), gap = w >= 200 ? 6 : 4, size = Math.min(52, (w - gap * (perRow - 1)) / perRow), font = size >= 44 ? 28 : size >= 30 ? 20 : 17;
  const rowsOf = []; for (let i = 0; i < ls.length; i += perRow) rowsOf.push(ls.slice(i, i + perRow));
  return VStack({ align: "leading", spacing: gap, label: v.open ? "The word is " + v.w[0] : "Letters " + ls.join(" ") },
    rowsOf.map(r => HStack({ spacing: gap }, r.map(ch => t(ch, font, "bold", { color: TILE_INK, width: size, height: size, background: v.open ? GOLD : TILE, cornerRadius: Math.round(size / 5), accentable: v.open })))));
}
const hint = v => second("Hint: " + v.w[2] + ", " + v.w[0].length + " letters", 15, LEFT);
const reveal = (v, o = {}) => main(v.open ? "Hide" : "Reveal", "reveal", { value: !v.open }, { icon: v.open ? "eye-slash" : "eye", ...o });
const shuffle = (v, o = {}) => Button({ action: "shuffle", hidden: v.open }, Icon("shuffle", { label: "Shuffle the tiles", font: 17, weight: "semibold", color: ink, width: 40, height: 40, border: { color: { color: ink, opacity: 0.35 }, width: 1 }, clip: "circle", ...o }));
const past = (ctx, v, k) => { const w = wordOn(v.today - k); return HStack({ spacing: 8, height: 36, ...LEFT }, second(k === 1 ? "Yesterday" : k + " days ago", 15, { width: 112, frameAlign: "leading" }), t(w[1] + " is " + w[0], 15, "semibold", { minScale: 0.8, ...LEFT })); };

widget = {
  layout: 2,
  initialState: { seen: {}, mix: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    reveal(ctx, args) {
      const today = todayOf(ctx), seen = { ...(ctx.state.seen || {}) }, on = args?.value ?? !seen[today];
      if (on) seen[today] = true; else delete seen[today];
      for (const k of Object.keys(seen)) if (+k < today - 60) delete seen[k];
      ctx.state.seen = seen;
    },
    shuffle(ctx) {
      const today = todayOf(ctx), mix = {}; mix[today] = (((ctx.state.mix || {})[today] || 0) + 1) % 1000;
      ctx.state.mix = mix;
    },
  },
  render(ctx) {
    const f = ctx.family, v = view(ctx), col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") { const ls = v.open ? [...v.w[0]] : v.letters;   // 1 rack of letters, thin spaces between them
      return VStack(col, second("Anagram, " + v.w[2], 13, LEFT), Spacer({ minLength: 4 }),
        t(ls.join("\u2009"), ls.length > 6 ? 17 : 20, "bold", { color: TILE_INK, background: v.open ? GOLD : TILE, height: 44, maxWidth: "infinity", cornerRadius: 12, minScale: 0.8, accentable: v.open, label: v.open ? "The word is " + v.w[0] : "Letters " + ls.join(" ") }),
        Spacer({ minLength: 8 }),
        VStack({ margin: { horizontal: -4, bottom: -4 } }, reveal(v, { height: 36, maxWidth: "infinity" }))); }
    const buttons = (o = {}) => HStack({ spacing: 8, ...o }, reveal(v, { width: 124 }), shuffle(v), Spacer());
    if (f === "medium") return VStack(col, HStack({ spacing: 8, ...LEFT }, t("Anagram", 15, "semibold"), second(v.w[2] + ", " + v.w[0].length + " letters", 15, LEFT)),
      Spacer({ minLength: 8 }), tiles(v, 302), Spacer({ minLength: 8 }), buttons({ margin: { leading: -4, bottom: -4 } }));
    const top = [t("Anagram", 17, "semibold", { height: 32, ...LEFT }), hint(v), Spacer({ minLength: 12, maxHeight: 16 }), tiles(v, 302), Spacer({ minLength: 16, maxHeight: 20 }), buttons({ margin: { leading: -4 } })];
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, t("Anagram", 17, "semibold", { height: 32, ...LEFT }), hint(v), Spacer({ minLength: 16 }), tiles(v, 335, 4), Spacer({ minLength: 16 }), buttons({ margin: { leading: -4, bottom: -4 } })),
      VStack({ align: "leading", spacing: 0, ...FULL }, t("Earlier words", 17, "semibold", { height: 32, ...LEFT }), [1, 2, 3, 4, 5, 6, 7].map(k => past(ctx, v, k)), Spacer({ minLength: 0 })));
    const big = f === "extraLarge";
    return VStack(col, top, Spacer({ minLength: 16, maxHeight: 20 }), t("Earlier words", 17, "semibold", { height: 32, ...LEFT }),
      (big ? [1, 2, 3, 4, 5, 6, 7] : [1, 2]).map(k => past(ctx, v, k)), Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  leftOut: { small: ["shuffle"] },
};
