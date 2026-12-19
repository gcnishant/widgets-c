// Kanji of the Day: one of the 80 kanji Japanese children learn in first grade, one a day, with its meaning and its readings: on (from Chinese, in katakana) and kun (Japanese, in hiragana), each with romaji.
// Hide the meaning to test yourself. Another shows the next one for the rest of the day.
// Main readings only; many kanji have more. The romaji uses Hepburn spelling with long vowels marked (kyū, ō).
const LIST = [
  ["一", "イチ", "ichi", "ひとつ", "hitotsu", "one"],
  ["右", "ウ・ユウ", "u, yū", "みぎ", "migi", "right"],
  ["雨", "ウ", "u", "あめ", "ame", "rain"],
  ["円", "エン", "en", "まる(い)", "maru(i)", "circle, yen"],
  ["王", "オウ", "ō", "", "", "king"],
  ["音", "オン", "on", "おと", "oto", "sound"],
  ["下", "カ・ゲ", "ka, ge", "した・さ(がる)", "shita, sa(garu)", "below, down"],
  ["火", "カ", "ka", "ひ", "hi", "fire"],
  ["花", "カ", "ka", "はな", "hana", "flower"],
  ["貝", "", "", "かい", "kai", "shellfish"],
  ["学", "ガク", "gaku", "まな(ぶ)", "mana(bu)", "study, learning"],
  ["気", "キ・ケ", "ki, ke", "", "", "spirit, air"],
  ["九", "キュウ・ク", "kyū, ku", "ここのつ", "kokonotsu", "nine"],
  ["休", "キュウ", "kyū", "やす(む)", "yasu(mu)", "rest"],
  ["玉", "ギョク", "gyoku", "たま", "tama", "ball, jewel"],
  ["金", "キン・コン", "kin, kon", "かね", "kane", "gold, money"],
  ["空", "クウ", "kū", "そら", "sora", "sky, empty"],
  ["月", "ゲツ・ガツ", "getsu, gatsu", "つき", "tsuki", "moon, month"],
  ["犬", "ケン", "ken", "いぬ", "inu", "dog"],
  ["見", "ケン", "ken", "み(る)", "mi(ru)", "see"],
  ["五", "ゴ", "go", "いつつ", "itsutsu", "five"],
  ["口", "コウ・ク", "kō, ku", "くち", "kuchi", "mouth"],
  ["校", "コウ", "kō", "", "", "school"],
  ["左", "サ", "sa", "ひだり", "hidari", "left"],
  ["三", "サン", "san", "みっつ", "mittsu", "three"],
  ["山", "サン", "san", "やま", "yama", "mountain"],
  ["子", "シ・ス", "shi, su", "こ", "ko", "child"],
  ["四", "シ", "shi", "よ・よん", "yo, yon", "four"],
  ["糸", "シ", "shi", "いと", "ito", "thread"],
  ["字", "ジ", "ji", "あざ", "aza", "character, letter"],
  ["耳", "ジ", "ji", "みみ", "mimi", "ear"],
  ["七", "シチ", "shichi", "ななつ", "nanatsu", "seven"],
  ["車", "シャ", "sha", "くるま", "kuruma", "car, vehicle"],
  ["手", "シュ", "shu", "て", "te", "hand"],
  ["十", "ジュウ", "jū", "とお", "tō", "ten"],
  ["出", "シュツ", "shutsu", "で(る)", "de(ru)", "go out"],
  ["女", "ジョ・ニョ", "jo, nyo", "おんな", "onna", "woman"],
  ["小", "ショウ", "shō", "ちい(さい)", "chii(sai)", "small"],
  ["上", "ジョウ", "jō", "うえ・あ(がる)", "ue, a(garu)", "above, up"],
  ["森", "シン", "shin", "もり", "mori", "forest"],
  ["人", "ジン・ニン", "jin, nin", "ひと", "hito", "person"],
  ["水", "スイ", "sui", "みず", "mizu", "water"],
  ["正", "セイ・ショウ", "sei, shō", "ただ(しい)", "tada(shii)", "correct"],
  ["生", "セイ・ショウ", "sei, shō", "い(きる)・う(まれる)", "i(kiru), u(mareru)", "life, birth"],
  ["青", "セイ", "sei", "あお", "ao", "blue, green"],
  ["夕", "セキ", "seki", "ゆう", "yū", "evening"],
  ["石", "セキ", "seki", "いし", "ishi", "stone"],
  ["赤", "セキ", "seki", "あか", "aka", "red"],
  ["千", "セン", "sen", "ち", "chi", "thousand"],
  ["川", "セン", "sen", "かわ", "kawa", "river"],
  ["先", "セン", "sen", "さき", "saki", "ahead, before"],
  ["早", "ソウ", "sō", "はや(い)", "haya(i)", "early"],
  ["草", "ソウ", "sō", "くさ", "kusa", "grass"],
  ["足", "ソク", "soku", "あし", "ashi", "foot, leg"],
  ["村", "ソン", "son", "むら", "mura", "village"],
  ["大", "ダイ・タイ", "dai, tai", "おお(きい)", "ō(kii)", "big"],
  ["男", "ダン・ナン", "dan, nan", "おとこ", "otoko", "man"],
  ["竹", "チク", "chiku", "たけ", "take", "bamboo"],
  ["中", "チュウ", "chū", "なか", "naka", "middle, inside"],
  ["虫", "チュウ", "chū", "むし", "mushi", "insect"],
  ["町", "チョウ", "chō", "まち", "machi", "town"],
  ["天", "テン", "ten", "あめ・あま", "ame, ama", "heaven, sky"],
  ["田", "デン", "den", "た", "ta", "rice field"],
  ["土", "ド・ト", "do, to", "つち", "tsuchi", "soil, earth"],
  ["二", "ニ", "ni", "ふたつ", "futatsu", "two"],
  ["日", "ニチ・ジツ", "nichi, jitsu", "ひ・か", "hi, ka", "day, sun"],
  ["入", "ニュウ", "nyū", "はい(る)・い(れる)", "hai(ru), i(reru)", "enter"],
  ["年", "ネン", "nen", "とし", "toshi", "year"],
  ["白", "ハク", "haku", "しろ", "shiro", "white"],
  ["八", "ハチ", "hachi", "やっつ", "yattsu", "eight"],
  ["百", "ヒャク", "hyaku", "", "", "hundred"],
  ["文", "ブン・モン", "bun, mon", "ふみ", "fumi", "writing, sentence"],
  ["木", "モク・ボク", "moku, boku", "き", "ki", "tree, wood"],
  ["本", "ホン", "hon", "もと", "moto", "book, origin"],
  ["名", "メイ・ミョウ", "mei, myō", "な", "na", "name"],
  ["目", "モク", "moku", "め", "me", "eye"],
  ["立", "リツ", "ritsu", "た(つ)", "ta(tsu)", "stand"],
  ["力", "リョク・リキ", "ryoku, riki", "ちから", "chikara", "power, strength"],
  ["林", "リン", "rin", "はやし", "hayashi", "woods"],
  ["六", "ロク", "roku", "むっつ", "muttsu", "six"],
];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Practice square on washi white: the kanji in a square with dashed center lines, a red seal color for the accent.
const RED = P("#B8281F", "#FF7A6E");
const { t, second, main, round, root, ink, gray, well } = system({ ground: P("#FBF7F0", "#1B1816"), well: P("#EFE6D6", "#2A2522"), ink: P("#1E1A17", "#F3EEE6"), gray: P("#1E1A17B3", "#F3EEE6B3"), accent: RED, muted: P("#1E1A179E", "#F3EEE68C") });

const N = LIST.length;
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const skipOf = ctx => (ctx.state.day === today(ctx) ? ctx.state.skip ?? 0 : 0);
const at = k => ((k % N) + N) % N;
const now = ctx => at(today(ctx) + skipOf(ctx));
// The first on and kun reading of each, the ones learned first.
const k = i => { const [char, on, onR, kun, kunR, meaning] = LIST[i]; return { char, on: on.split("・")[0], onR: onR.split(", ")[0], kun: kun.split("・")[0], kunR: kunR.split(", ")[0], meaning }; };
const shown = ctx => !ctx.state.hide;
const reading = (label, kana, rom, font) => HStack({ spacing: 6, maxWidth: "infinity" }, t(label, font, "regular", { color: gray, width: font * 2.3, frameAlign: "leading", textAlign: "leading" }), kana ? t(kana, font, "semibold", { width: font * 5.5, frameAlign: "leading", textAlign: "leading" }) : null, t(kana ? rom : "none", font, "regular", { color: gray, ...LEFT }));
// The practice square: a thin border, dashed center lines, the kanji in the middle.
const square = (c, w) => ZStack({ width: w, height: w, label: "Kanji " + c },
  RoundedRectangle({ radius: "concentric", fill: well, width: w, height: w }),
  Path({ d: [["M", 0.5, 0.05], ["L", 0.5, 0.13], ["M", 0.5, 0.87], ["L", 0.5, 0.95], ["M", 0.05, 0.5], ["L", 0.13, 0.5], ["M", 0.87, 0.5], ["L", 0.95, 0.5]], stroke: { color: RED, opacity: 0.5 }, lineWidth: 2, lineCap: "round", width: w, height: w }),
  t(c, 48, "regular", { accentable: true }));
const eye = ctx => round(shown(ctx) ? "eye-slash" : "eye", shown(ctx) ? "Hide meaning" : "Show meaning", "toggle", {});
const next = round("arrow-right", "Another kanji", "another", {}, { color: RED });
const meaning = (ctx, x, font, o = {}) => t(shown(ctx) ? x.meaning : "Meaning hidden", font, shown(ctx) ? "bold" : "regular", { color: shown(ctx) ? ink : gray, minScale: 0.6, ...LEFT, ...o });
// All 80 as a grid: today's in red, the rest in faint ink.
const grid = (ctx, w, cols = 10) => { const i = now(ctx), cw = Math.floor(w / cols), rows = Math.ceil(N / cols);
  return VStack({ align: "leading", spacing: 8, width: w }, HStack({ maxWidth: "infinity" }, t("All 80 first-grade kanji", 15, "semibold"), Spacer(), second((i + 1) + " of " + N, 15)),
    ZStack({ label: "Kanji " + (i + 1) + " of " + N + " in the list" }, VStack({ spacing: 0 }, Array.from({ length: rows }, (_, r) => HStack({ spacing: 0 }, LIST.slice(r * cols, r * cols + cols).map((row, c) =>
      t(row[0], 15, r * cols + c === i ? "bold" : "regular", { width: cw, height: 26, textAlign: "center", color: r * cols + c === i ? RED : { color: ink, opacity: 0.7 } }))))))); };

widget = {
  layout: 2,
  initialState: { day: null, skip: 0, hide: false },
  refreshMinutes: 720,
  actions: {
    another(ctx) { const d = today(ctx); ctx.state.skip = (ctx.state.day === d ? ctx.state.skip ?? 0 : 0) + 1; ctx.state.day = d; },
    today(ctx) { ctx.state.skip = 0; ctx.state.day = today(ctx); },
    toggle(ctx) { ctx.state.hide = !ctx.state.hide; },
  },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["today"], medium: ["today"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, i = now(ctx), x = k(i);
    const COL = { ...root, align: "leading", spacing: 0 };
    const back = round("arrow-counter-clockwise", "Back to today's kanji", "today", {}, { hidden: skipOf(ctx) === 0 });
    if (f === "small") return VStack(COL, HStack({ spacing: 0, align: "top" }, square(x.char, 70), Spacer({ minLength: 0 }), VStack({ spacing: 6, margin: { trailing: -4, top: -4 } }, eye(ctx), next)), Spacer({ minLength: 4 }),
      meaning(ctx, x, 15), Spacer({ minLength: 6, maxHeight: 6 }), second(x.onR || x.kunR, 13, LEFT));
    if (f === "medium") return HStack({ ...COL, spacing: 16, align: "top" }, square(x.char, 96),
      VStack({ align: "leading", spacing: 4, maxWidth: "infinity", maxHeight: "infinity" }, HStack({ spacing: 4, margin: { trailing: -4, top: -4 } }, second("Kanji " + (i + 1) + " of " + N, 13, LEFT), eye(ctx), next),
        meaning(ctx, x, 28), Spacer({ minLength: 2 }), VStack({ align: "leading", spacing: 8 }, reading("On", x.on, x.onR, 13), reading("Kun", x.kun, x.kunR, 13))));
    const head = (w, sq) => HStack({ spacing: 16, align: "top", width: w }, square(x.char, sq),
      VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, meaning(ctx, x, 28), Spacer({ minLength: 4, maxHeight: 10 }), VStack({ align: "leading", spacing: 8 }, reading("On", x.on, x.onR, 13), reading("Kun", x.kun, x.kunR, 13))));
    const buttons = HStack({ spacing: 8, maxWidth: "infinity", margin: { horizontal: -4 } }, eye(ctx), second("Kanji " + (i + 1) + " of " + N, 15, LEFT), back, main("Another", "another", {}, { height: 40 }));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...COL, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, head(col, 96), Spacer({ minLength: 12 }), buttons),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, grid(ctx, col), Spacer({ minLength: 0 }))); }
    if (f === "large") return VStack(COL, head(W - 40, 96), Spacer({ minLength: 12 }), grid(ctx, W - 40, 16), Spacer({ minLength: 12 }), buttons);
    return VStack(COL, head(W - 40, 96), Spacer({ minLength: 16 }), grid(ctx, W - 40), Spacer({ minLength: 16 }), buttons);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Text(k(now(ctx)).char, { font: 34, lineLimit: 1, minScale: 0.6, label: "Kanji " + k(now(ctx)).char }),
    rectangular: ctx => { const x = k(now(ctx)); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(x.char + "  " + (shown(ctx) ? x.meaning : "Meaning hidden"), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text("On: " + (x.onR || "none"), { font: 15, lineLimit: 1, minScale: 0.6 }), Text("Kun: " + (x.kunR || "none"), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const x = k(now(ctx)); return Text("Kanji " + x.char + (shown(ctx) ? ": " + x.meaning : ""), { lineLimit: 1, minScale: 0.6 }); },
  },
};
