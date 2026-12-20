// Quote of the Day: one public-domain quote a day, picked by the day of the year, with an Another button.
// Every quote is from an author who died before 1950, in a work published before 1929, or in an old public-domain translation.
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Authors: [full name, short name for the small size, translator if the words are a translation]
const A = { sh: ["William Shakespeare", "Shakespeare"], bf: ["Benjamin Franklin", "Franklin"], ma: ["Marcus Aurelius", "Aurelius", "George Long"], co: ["Confucius", "Confucius", "James Legge"],
  se: ["Seneca", "Seneca", "Aubrey Stewart"], th: ["Henry David Thoreau", "Thoreau"], em: ["Ralph Waldo Emerson", "Emerson"], ow: ["Oscar Wilde", "Wilde"], mt: ["Mark Twain", "Twain"], ja: ["Jane Austen", "Austen"],
  cb: ["Charlotte Brontë", "C. Brontë"], eb: ["Emily Brontë", "E. Brontë"], ge: ["George Eliot", "G. Eliot"], la: ["Louisa May Alcott", "Alcott"], rs: ["Robert Louis Stevenson", "Stevenson"],
  fb: ["Francis Bacon", "Bacon"], ap: ["Alexander Pope", "Pope"], sj: ["Samuel Johnson", "Johnson"], ww: ["Walt Whitman", "Whitman"], ed: ["Emily Dickinson", "Dickinson"], wb: ["William Blake", "Blake"],
  jk: ["John Keats", "Keats"], ps: ["Percy Bysshe Shelley", "Shelley"], wo: ["William Wordsworth", "Wordsworth"], at: ["Alfred Tennyson", "Tennyson"], rb: ["Robert Browning", "Browning"],
  eh: ["Elizabeth Barrett Browning", "E. Browning"], jd: ["John Donne", "Donne"], lo: ["Lord Chesterfield", "Chesterfield"], jr: ["John Ruskin", "Ruskin"], hl: ["Henry W. Longfellow", "Longfellow"],
  ep2: ["Edgar Allan Poe", "Poe"], hm: ["Herman Melville", "Melville"], js: ["Jonathan Swift", "Swift"], gc: ["G. K. Chesterton", "Chesterton"], ac: ["Arthur Conan Doyle", "Conan Doyle"],
  hj: ["Henry James", "H. James"], kg: ["Kahlil Gibran", "Gibran"], rt: ["Rabindranath Tagore", "Tagore"], pl: ["Plato", "Plato", "Benjamin Jowett"], ar: ["Aristotle", "Aristotle", "D. P. Chase"],
  in: ["Isaac Newton", "Newton"], bu: ["Robert Burns", "Burns"], by: ["Lord Byron", "Byron"], rk: ["Rudyard Kipling", "Kipling"], ab: ["Ambrose Bierce", "Bierce"] };
const LONG = "Meditations", LEGGE = "Analects", PRA = "Poor Richard's Almanack", HAM = "Hamlet", MND = "A Midsummer Night's Dream", PDW = "Pudd'nhead Wilson", LWF = "Lady Windermere's Fan", DG = "The Picture of Dorian Gray", SR = "Self-Reliance";
// [the words, the author, the work they come from]. Each one fits 5 lines of the small size.
const QUOTES = [
  ["All the world's a stage, and all the men and women merely players.", "sh", "As You Like It"],
  ["Brevity is the soul of wit.", "sh", HAM],
  ["This above all: to thine own self be true.", "sh", HAM],
  ["There is nothing either good or bad, but thinking makes it so.", "sh", HAM],
  ["We know what we are, but know not what we may be.", "sh", HAM],
  ["The course of true love never did run smooth.", "sh", MND],
  ["Love looks not with the eyes, but with the mind.", "sh", MND],
  ["Though she be but little, she is fierce.", "sh", MND],
  ["What's past is prologue.", "sh", "The Tempest"],
  ["The better part of valour is discretion.", "sh", "Henry IV, Part 1"],
  ["Love all, trust a few, do wrong to none.", "sh", "All's Well That Ends Well"],
  ["Wisely and slow; they stumble that run fast.", "sh", "Romeo and Juliet"],
  ["Things won are done; joy's soul lies in the doing.", "sh", "Troilus and Cressida"],
  ["One touch of nature makes the whole world kin.", "sh", "Troilus and Cressida"],
  ["The robbed that smiles steals something from the thief.", "sh", "Othello"],
  ["Men at some time are masters of their fates.", "sh", "Julius Caesar"],
  ["Sweet are the uses of adversity.", "sh", "As You Like It"],
  ["Give every man thy ear, but few thy voice.", "sh", HAM],
  ["Uneasy lies the head that wears a crown.", "sh", "Henry IV, Part 2"],
  ["Small cheer and great welcome makes a merry feast.", "sh", "The Comedy of Errors"],
  ["Let me not to the marriage of true minds admit impediments.", "sh", "Sonnet 116"],
  ["Neither a borrower nor a lender be.", "sh", HAM],
  ["Well done is better than well said.", "bf", PRA],
  ["Lost time is never found again.", "bf", PRA],
  ["Little strokes fell great oaks.", "bf", PRA],
  ["Diligence is the mother of good luck.", "bf", PRA],
  ["An ounce of prevention is worth a pound of cure.", "bf", "Pennsylvania Gazette, 1735"],
  ["The universe is transformation; life is opinion.", "ma", LONG],
  ["Do not act as if thou wert going to live ten thousand years.", "ma", LONG],
  ["The best way of avenging thyself is not to become like the wrong doer.", "ma", LONG],
  ["What you do not want done to yourself, do not do to others.", "co", LEGGE],
  ["To see what is right and not to do it is want of courage.", "co", LEGGE],
  ["Hold faithfulness and sincerity as first principles.", "co", LEGGE],
  ["When you have faults, do not fear to abandon them.", "co", LEGGE],
  ["The cautious seldom err.", "co", LEGGE],
  ["Life is long enough, if you know how to use it.", "se", "On the Shortness of Life, II"],
  ["The greatest remedy for anger is delay.", "se", "On Anger, II.29"],
  ["Everything future is uncertain: live now straightway.", "se", "On the Shortness of Life, IX"],
  ["A benefit is a common bond which connects two persons.", "se", "On Benefits, VI.41"],
  ["That which is bestowed with a view to profit is not a benefit.", "se", "On Benefits, IV.13"],
  ["Our life is frittered away by detail.", "th", "Walden"],
  ["The mass of men lead lives of quiet desperation.", "th", "Walden"],
  ["Rather than love, than money, than fame, give me truth.", "th", "Walden"],
  ["Heaven is under our feet as well as over our heads.", "th", "Walden"],
  ["It is never too late to give up our prejudices.", "th", "Walden"],
  ["Time is but the stream I go a-fishing in.", "th", "Walden"],
  ["In wildness is the preservation of the world.", "th", "Walking"],
  ["Nothing can bring you peace but yourself.", "em", SR],
  ["A foolish consistency is the hobgoblin of little minds.", "em", SR],
  ["Trust thyself: every heart vibrates to that iron string.", "em", SR],
  ["To be great is to be misunderstood.", "em", SR],
  ["The only way to have a friend is to be one.", "em", "Friendship"],
  ["Nothing great was ever achieved without enthusiasm.", "em", "Circles"],
  ["Hitch your wagon to a star.", "em", "Society and Solitude"],
  ["The years teach much which the days never know.", "em", "Experience"],
  ["Every artist was first an amateur.", "em", "Letters and Social Aims"],
  ["I can resist everything except temptation.", "ow", LWF],
  ["Experience is the name every one gives to their mistakes.", "ow", LWF],
  ["To love oneself is the beginning of a life-long romance.", "ow", "An Ideal Husband"],
  ["The truth is rarely pure and never simple.", "ow", "The Importance of Being Earnest"],
  ["Nowadays people know the price of everything and the value of nothing.", "ow", DG],
  ["The only way to get rid of a temptation is to yield to it.", "ow", DG],
  ["With freedom, flowers, books, and the moon, who could not be perfectly happy?", "ow", "De Profundis"],
  ["When angry, count four; when very angry, swear.", "mt", PDW],
  ["Man is the only animal that blushes. Or needs to.", "mt", "Following the Equator"],
  ["Everyone is a moon, and has a dark side which he never shows to anybody.", "mt", "Following the Equator"],
  ["The report of my death was an exaggeration.", "mt", "New York Journal, 1897"],
  ["There is no charm equal to tenderness of heart.", "ja", "Emma"],
  ["I declare after all there is no enjoyment like reading!", "ja", "Pride and Prejudice"],
  ["One half of the world cannot understand the pleasures of the other.", "ja", "Emma"],
  ["Think only of the past as its remembrance gives you pleasure.", "ja", "Pride and Prejudice"],
  ["Know your own happiness.", "ja", "Sense and Sensibility"],
  ["I am no bird; and no net ensnares me.", "cb", "Jane Eyre"],
  ["Whatever our souls are made of, his and mine are the same.", "eb", "Wuthering Heights"],
  ["The strongest principle of growth lies in human choice.", "ge", "Daniel Deronda"],
  ["I'm not afraid of storms, for I'm learning how to sail my ship.", "la", "Little Women"],
  ["There is no duty we so much underrate as the duty of being happy.", "rs", "An Apology for Idlers"],
  ["To travel hopefully is a better thing than to arrive.", "rs", "El Dorado"],
  ["A wise man will make more opportunities than he finds.", "fb", "Of Ceremonies and Respects"],
  ["Revenge is a kind of wild justice.", "fb", "Of Revenge"],
  ["To err is human, to forgive divine.", "ap", "An Essay on Criticism"],
  ["A little learning is a dangerous thing.", "ap", "An Essay on Criticism"],
  ["Hope springs eternal in the human breast.", "ap", "An Essay on Man"],
  ["Fools rush in where angels fear to tread.", "ap", "An Essay on Criticism"],
  ["When a man is tired of London, he is tired of life.", "sj", "Boswell's Life of Johnson"],
  ["Language is the dress of thought.", "sj", "Lives of the Poets"],
  ["I am large, I contain multitudes.", "ww", "Song of Myself"],
  ["\"Hope\" is the thing with feathers.", "ed", "Poems, 1891"],
  ["To see a world in a grain of sand and a heaven in a wild flower.", "wb", "Auguries of Innocence"],
  ["The road of excess leads to the palace of wisdom.", "wb", "The Marriage of Heaven and Hell"],
  ["Energy is eternal delight.", "wb", "The Marriage of Heaven and Hell"],
  ["A thing of beauty is a joy for ever.", "jk", "Endymion"],
  ["Beauty is truth, truth beauty.", "jk", "Ode on a Grecian Urn"],
  ["If Winter comes, can Spring be far behind?", "ps", "Ode to the West Wind"],
  ["The child is father of the man.", "wo", "My Heart Leaps Up"],
  ["To strive, to seek, to find, and not to yield.", "at", "Ulysses"],
  ["Grow old along with me! The best is yet to be.", "rb", "Rabbi Ben Ezra"],
  ["How do I love thee? Let me count the ways.", "eh", "Sonnets from the Portuguese"],
  ["No man is an island, entire of itself.", "jd", "Devotions upon Emergent Occasions"],
  ["Whatever is worth doing at all, is worth doing well.", "lo", "Letters to His Son"],
  ["There is no wealth but life.", "jr", "Unto This Last"],
  ["Into each life some rain must fall.", "hl", "The Rainy Day"],
  ["Lives of great men all remind us we can make our lives sublime.", "hl", "A Psalm of Life"],
  ["All that we see or seem is but a dream within a dream.", "ep2", "A Dream Within a Dream"],
  ["It is better to fail in originality than to succeed in imitation.", "hm", "Hawthorne and His Mosses"],
  ["Vision is the art of seeing things invisible.", "js", "Thoughts on Various Subjects"],
  ["An adventure is only an inconvenience rightly considered.", "gc", "All Things Considered"],
  ["You see, but you do not observe.", "ac", "A Scandal in Bohemia"],
  ["It is a capital mistake to theorize before one has data.", "ac", "A Scandal in Bohemia"],
  ["There is nothing more deceptive than an obvious fact.", "ac", "The Boscombe Valley Mystery"],
  ["Live all you can; it's a mistake not to.", "hj", "The Ambassadors"],
  ["Work is love made visible.", "kg", "The Prophet"],
  ["If you shed tears when you miss the sun, you also miss the stars.", "rt", "Stray Birds"],
  ["The unexamined life is not worth living.", "pl", "Apology"],
  ["The beginning is the most important part of any work.", "pl", "Republic"],
  ["It is not one day or a short time that makes a man blessed and happy.", "ar", "Nicomachean Ethics, I.7"],
  ["If I have seen further it is by standing on the shoulders of giants.", "in", "Letter to Robert Hooke, 1675"],
  ["The best-laid schemes o' mice an' men gang aft agley.", "bu", "To a Mouse"],
  ["There is a pleasure in the pathless woods.", "by", "Childe Harold's Pilgrimage"],
  ["Words are, of course, the most powerful drug used by mankind.", "rk", "A Book of Words"],
  ["Patience, n. A minor form of despair, disguised as a virtue.", "ab", "The Devil's Dictionary"],
].map(([t, a, w]) => ({ t, a: A[a][0], s: A[a][1], w, tr: A[a][2] }));
const N = QUOTES.length, DAYSTEP = 37, STEP = 47;   // 121 quotes. Neither step shares a factor with 121: the days spread the authors out, and Another walks through every quote before it comes back
const pickOf = (day, skip) => QUOTES[((dayOfYear(day) - 1) * DAYSTEP + skip * STEP) % N];
// How many lines a text takes at a font and a width, as iOS roughly sets it: picks the larger type when it fits
const linesOf = (s, font, width) => { let n = 1, w = 0; for (const word of s.split(" ")) { const ww = [...word].reduce((a, c) => a + (/[A-Z0-9]/.test(c) ? 0.7 : 0.6) * font, 0), sp = w ? 0.6 * font : 0; if (w && w + sp + ww > width * 0.97) { n++; w = ww; } else w += sp + ww; } return n; };

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" }, out = (margin, button) => VStack({ margin }, button), LOW = { horizontal: -4, bottom: -4 };
const S = system({ ground: P("#03642B", "#01421A"), well: P("#015122", "#003011"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: P("#EFDD71", "#EFDD71"), muted: P("#FFFFFFBF", "#FFFFFF9E") });
const { t, second, main, quiet, round, root, accent, muted } = S;

widget = {
  layout: 2,
  initialState: { day: null, skip: 0 },   // skip counts the taps on Another, for the day in `day` only: a new day starts at its own pick
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    another(ctx) {
      const today = dayOf(ctx.now, ctx.timeZone);
      if (ctx.state.day !== today) { ctx.state.day = today; ctx.state.skip = 0; }
      ctx.state.skip = (ctx.state.skip + 1) % N;
    },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, today = dayOf(ctx.now, ctx.timeZone), q = pickOf(today, ctx.state.day === today ? ctx.state.skip : 0);
    const quote = (font, weight, o = {}) => t(q.t, font, weight, { lineLimit: 6, accentable: true, ...LEFT, ...o });
    const author = (s, font, o = {}) => t(s, font, "semibold", { color: accent, ...LEFT, ...o });
    if (f === "small") return VStack({ ...root, align: "leading", spacing: 0 },
      linesOf(q.t, 15, 122) <= 4 ? quote(15, "semibold", { lineLimit: 4 }) : quote(13, "semibold", { lineLimit: 5, lineGap: 1 }),
      Spacer({ minLength: 4 }),
      HStack({ spacing: 6, height: 32 }, t(q.s, 13, "regular", { color: accent, minScale: 0.85, ...LEFT }), out({ bottom: -4, trailing: -4 }, round("shuffle", "Another quote", "another"))));
    if (f === "medium") return VStack({ ...root, align: "leading", spacing: 0 },
      quote(20, "bold", { lineLimit: 3 }),
      Spacer({ minLength: 4 }),
      HStack({ spacing: 8, height: 34 }, Icon("quotes", { font: 28, style: "fill", color: accent }), author(q.a, 13, { lineLimit: 2, minScale: 0.7 }),
        out({ bottom: -4, trailing: -4 }, quiet("Another", "another"))));
    const big = linesOf(q.t, 28, f === "extraWide" ? (ctx.width - 72) / 2 : ctx.width - 40) <= 3;   // extraWide: 2 columns, 32 apart
    const card = () => [
      HStack({ spacing: 8, height: 34 }, Icon("quotes", { font: 28, style: "fill", color: accent }), second("Quote of the day", 15, LEFT), t(sayDay(today, ctx.locale), 15, "regular", { color: muted })),
      Spacer({ minLength: 12 }),
      author(q.a, 17, { padding: { bottom: 8 } }),
      Rectangle({ fill: accent, height: 2, maxWidth: "infinity" }),
      big ? quote(28, "bold", { lineLimit: 3, padding: { top: 12 } }) : quote(20, "bold", { lineLimit: 5, padding: { top: 12 } }),
      second(q.w + (q.tr ? " · tr. " + q.tr : ""), 15, { lineLimit: 2, ...LEFT, padding: { top: 8 } })];
    const button = out(LOW, main("Another quote", "another", undefined, { icon: "shuffle", ...WIDE }));
    const earlier = (n, o = {}) => VStack({ align: "leading", spacing: 12, ...LEFT, ...o }, second("Earlier days", 15),
      Array.from({ length: n }, (_, i) => pickOf(today - i - 1, 0)).map(e => VStack({ align: "leading", spacing: 4, ...LEFT },
        t(e.t, 13, "regular", { lineLimit: 3, ...LEFT }), t(e.a, 13, "regular", { color: muted, ...LEFT }))));
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, card(), Spacer({ minLength: 16 }), button),
      earlier(3, { maxHeight: "infinity", frameAlign: "topLeading" }));
    return VStack({ ...root, align: "leading", spacing: 0 }, card(), Spacer({ minLength: 16 }),
      f === "extraLarge" ? earlier(2) : null, f === "extraLarge" ? Spacer({ minLength: 16 }) : null, button);
  },
};
