// Daily Riddle: one built-in riddle a day, picked by day of year. Reveal shows the answer, Hide covers it; it covers itself again at midnight.
// Every riddle is a traditional folk riddle or written for this widget.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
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
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;

const RIDDLES = [
  ["What has 88 keys but cannot open a single lock?", "A piano"], ["What has a neck but no head, and wears a cork?", "A bottle"],
  ["What gets wetter the more it dries?", "A towel"], ["What has hands but cannot clap?", "A clock (or watch)"],
  ["What has one eye, cannot see, and pulls a thread?", "A needle"], ["What has teeth but cannot bite, and tidies your hair?", "A comb"],
  ["What goes up but never comes down?", "Your age"], ["The more you take, the more you leave behind. What?", "Footsteps"],
  ["It runs but never walks, has a mouth but never talks.", "A river"], ["What has a head and a tail but no body?", "A coin"],
  ["What travels around the world but stays in a corner?", "A stamp"], ["What is full of holes but still holds water?", "A sponge"],
  ["What goes through towns and fields but never moves?", "A road"], ["What can fill a room but takes up no space?", "Light"],
  ["What breaks when you say its name?", "Silence"], ["What has bark but no bite, and leaves but never goes?", "A tree"],
  ["What walks on four legs, then two, then three?", "A person"], ["Tall when young, short when old, I glow. What am I?", "A candle"],
  ["What has a thumb and four fingers but is not alive?", "A glove"], ["Black to buy, red in use, gray when done. What is it?", "Charcoal"],
  ["Some months have 31 days. How many have 28?", "All twelve"], ["It has cities but no houses, and water but no fish.", "A map"],
  ["What begins with T, ends with T, and has T in it?", "A teapot"], ["What lets you look right through a wall?", "A window"],
  ["What gets bigger the more you take away from it?", "A hole"], ["It is yours, but others use it more than you do. What?", "Your name"],
  ["What has to be broken before you can use it?", "An egg"], ["What goes up and down but never moves?", "A staircase"],
  ["What can you keep after you give it to someone?", "Your word"], ["Forward I am heavy, backward I am not. What am I?", "The word \"ton\""],
  ["What kind of coat is best put on wet?", "A coat of paint"], ["What has one head, one foot and four legs?", "A bed"],
  ["What has branches but no fruit, trunk or leaves?", "A bank"], ["What is always coming but never arrives?", "Tomorrow"],
  ["It has a tongue but can't talk, and goes where you walk.", "A shoe"], ["What starts with E, ends with E, and holds one letter?", "An envelope"],
  ["What room has no doors and no windows?", "A mushroom"], ["Light as a feather, yet no one can hold it long. What?", "Your breath"],
  ["What has many eyes but cannot see?", "A potato"], ["What has ears that cannot hear, and pops when heated?", "Corn"],
  ["What can be cracked, made, told and played?", "A joke"], ["What kind of band never plays music?", "A rubber band"],
  ["What has thirteen hearts but no other organs?", "A deck of cards"], ["What goes up when the rain comes down?", "An umbrella"],
  ["I shave each day, yet my beard stays the same. Who am I?", "A barber"], ["What two things can you never eat for breakfast?", "Lunch and dinner"],
  ["What word is spelled wrong in every dictionary?", "\"Wrong\""], ["What word gets shorter when you add two letters to it?", "\"Short\""],
  ["What building has the most stories?", "A library"], ["What comes once in a minute and twice in a moment?", "The letter M"],
  ["What is at the end of a rainbow?", "The letter W"], ["What is easy to get into but hard to get out of?", "Trouble"],
  ["It has needles but never sews, and stays green in winter.", "A pine tree"], ["What is white when it is dirty?", "A chalkboard"],
  ["Feed me and I grow, give me water and I die. What am I?", "Fire"], ["In the hills I answer you, but only with your own words.", "An echo"],
  ["What runs all around a yard without moving?", "A fence"], ["What has a neck but no head, and two arms but no hands?", "A shirt"],
  ["Thrown out when needed, taken in when not. What is it?", "An anchor"], ["Where does today come before yesterday?", "In a dictionary"],
  ["It carries its home, has one foot and a shiny trail.", "A snail"], ["What word contains all 26 letters?", "\"Alphabet\""],
  ["What has wings but cannot fly, and turns in the wind?", "A windmill"], ["The more of me there is, the less you see. What am I?", "Darkness"],
  ["Full of letters, not a book, it waits by the gate.", "A mailbox"], ["What has a long steel neck and lifts heavy loads?", "A crane"],
  ["What wears a crown, has spiky skin and tastes sweet?", "A pineapple"], ["What letter is a body of water?", "C (sea)"],
  ["What letter is a question?", "Y (why)"], ["What letter is a drink?", "T (tea)"],
  ["What letter is an insect?", "B (bee)"], ["What letter is a vegetable?", "P (pea)"],
  ["What has a trunk it never packs, and ears it can flap?", "An elephant"], ["What wears a coat all winter and pants all summer?", "A dog"],
  ["What do you lose every time you stand up?", "Your lap"], ["What is bought by the yard and worn by the foot?", "A carpet"],
  ["What has keys, a space and a return, but no door?", "A keyboard"], ["What has two wheels, pedals and a bell, but no engine?", "A bicycle"],
  ["What grows with its roots up and melts in the sun?", "An icicle"], ["What falls but never breaks? What breaks but never falls?", "Night and day"],
  ["What sits in the middle of both March and April?", "The letter R"], ["What is the start of eternity and the end of time?", "The letter E"],
  ["What has three feet but cannot walk?", "A yardstick"], ["Which weighs more: a pound of feathers or of stones?", "Neither"],
  ["What sits on the stove and whistles when it is hot?", "A kettle"], ["What kind of tree can you carry in your hand?", "A palm"],
  ["Long or short, grown or bought, painted or bare. What?", "Fingernails"], ["What gets bigger the more you blow into it?", "A balloon"],
  ["They come out at night unasked and shine till dawn.", "The stars"], ["What fruit wears its seeds on the outside?", "A strawberry"],
  ["What is orange and sounds like a parrot?", "A carrot"], ["It has a cap but no head, and leaves lines behind it.", "A pen"],
  ["What has lines and numbers and helps you measure?", "A ruler"], ["What flies all day but never goes anywhere?", "A flag"],
  ["What has a needle that always points north?", "A compass"], ["What has a pit, fuzzy skin and a sweet taste?", "A peach"],
  ["What falls all winter but never gets hurt?", "Snow"], ["What is the longest word in English?", "\"Smiles\": a mile long"],
  ["What has a comb but no hair, and crows at dawn?", "A rooster"], ["What has a mane but is not a horse, and roars?", "A lion"],
  ["What climbs a wall with no legs at all?", "Ivy"], ["What jumps when it walks and sits when it stands?", "A kangaroo"],
  ["What has a shell, lives in the sea and walks sideways?", "A crab"], ["What has an arch, carries a road, and spans water?", "A bridge"],
  ["Where is the ocean deepest?", "At the bottom"], ["What is black and white and read all over?", "A newspaper"],
  ["A word of three letters; add two and fewer there will be.", "\"Few\""], ["What has a spine but no bones, and words but no voice?", "A book"],
  ["It floats so light, yet it can hide the whole sun. What?", "A cloud"],
];
const N = RIDDLES.length;
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" };
const ACCENT = "#FED48C", INK = "#FFFFFF";
const { t, second, main, quiet, well, muted, root } = system({ ground: P("#045A7E", "#003A54"), well: P("#014867", "#012A3E"), ink: INK, gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: ACCENT, muted: P("#FFFFFFBF", "#FFFFFF9E") });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const riddleOn = day => RIDDLES[((dayOfYear(day) - 1) % N + N) % N];
const view = ctx => { const today = todayOf(ctx); return { today, r: riddleOn(today), open: !!(ctx.state.seen || {})[today] }; };

// the motif: the answer card. Face down it holds a large question mark, face up the answer.
const face = (v, font) => v.open
  ? VStack({ align: "leading", spacing: 2, ...LEFT }, second("Answer", 13), t(v.r[1], font, "bold", { color: ACCENT, minScale: 0.7, accentable: true, contentTransition: "interpolate" }))
  : HStack({ spacing: 8, ...LEFT }, Icon("question", { font: 28, style: "fill", color: ACCENT, label: "Riddle" }), second("Answer hidden", 15, { weight: "semibold", minScale: 0.8 }));
const flip = (v, big, o = {}) => (big ? main : quiet)(v.open ? "Hide" : "Reveal", "reveal", { value: !v.open }, { icon: v.open ? "eye-slash" : "eye", width: big ? 124 : 116, ...o });
// medium: 1 line on the card, the question mark face down, a bulb with the answer face up
const line = v => HStack({ spacing: 8, ...LEFT }, Icon(v.open ? "lightbulb" : "question", { font: 17, style: "fill", color: ACCENT, label: v.open ? "Answer" : "Riddle" }),
  v.open ? t(v.r[1], 17, "bold", { color: ACCENT, minScale: 0.7, accentable: true, ...LEFT }) : second("Answer hidden", 15, { weight: "semibold", ...LEFT }));
const card = (v, h, font, big, low = !big) => HStack({ spacing: 8, height: h, padding: { leading: 12, trailing: big ? 12 : 4 }, background: well, cornerRadius: "concentric", margin: { horizontal: -4, bottom: low ? -4 : 0 }, ...WIDE }, big ? face(v, font) : line(v), flip(v, big));
const past = (ctx, v, k) => { const r = riddleOn(v.today - k); return VStack({ align: "leading", spacing: 4, ...LEFT },
  t(k === 1 ? "Yesterday" : "2 days ago", 13, "regular", { color: muted }), t(r[0], 15, "semibold", { lineLimit: 2, ...LEFT }), second("Answer: " + r[1], 15, { ...LEFT, padding: { top: 4 } })); };
const ahead = v => VStack({ align: "leading", spacing: 4, ...LEFT }, t("Tomorrow", 13, "regular", { color: muted }), t(riddleOn(v.today + 1)[0], 15, "semibold", { lineLimit: 2, ...LEFT }), second("Answer tomorrow", 15, { padding: { top: 4 } }));
const head = (ctx, v) => HStack({ spacing: 8, ...LEFT }, Icon("question", { font: 17, color: ACCENT, style: "fill" }), second("Today's riddle"), Spacer(), t(sayDay(v.today, ctx.locale), 15, "regular", { color: muted }));
const gap = n => Spacer({ minLength: n, maxHeight: n });

widget = {
  layout: 2,
  initialState: { seen: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    reveal(ctx, args) {
      const today = todayOf(ctx), seen = { ...(ctx.state.seen || {}) }, on = args?.value ?? !seen[today];
      if (on) seen[today] = true; else delete seen[today];
      for (const k of Object.keys(seen)) if (+k < today - 60) delete seen[k];
      ctx.state.seen = seen;
    },
  },
  render(ctx) {
    const f = ctx.family, v = view(ctx), col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col,
      v.open
        ? VStack({ align: "leading", spacing: 4, height: 76, padding: { horizontal: 12, vertical: 10 }, background: well, cornerRadius: 16, margin: { horizontal: -4 }, ...WIDE, frameAlign: "topLeading" },
            second("Answer", 13), t(v.r[1], 17, "bold", { color: ACCENT, lineLimit: 2, ...LEFT, accentable: true }))
        : t(v.r[0], v.r[0].length > 40 ? 13 : 15, "bold", { lineLimit: 4, height: 76, ...LEFT, frameAlign: "topLeading" }),
      Spacer({ minLength: 8 }),
      VStack({ margin: { horizontal: -4, bottom: -4 } }, main(v.open ? "Hide" : "Reveal", "reveal", { value: !v.open }, { icon: v.open ? "eye-slash" : "eye", height: 36, ...WIDE })));
    if (f === "medium") return VStack(col,
      t(v.r[0], 20, "bold", { lineLimit: 3, height: 76, ...LEFT, frameAlign: "topLeading" }), Spacer({ minLength: 6 }), card(v, 40, 17, false));
    const hero = [head(ctx, v), gap(12), t(v.r[0], 20, "bold", { lineLimit: 3, height: 80, ...LEFT, frameAlign: "topLeading" }), gap(12), card(v, 64, 20, true)];
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, head(ctx, v), gap(16), t(v.r[0], 28, "bold", { lineLimit: 4, height: 150, ...LEFT, frameAlign: "topLeading" }), Spacer({ minLength: 16 }), card(v, 64, 20, true, true)),
      VStack({ align: "leading", spacing: 0, ...FULL }, past(ctx, v, 1), Spacer({ minLength: 16 }), past(ctx, v, 2), Spacer({ minLength: 16 }), ahead(v)));
    return VStack(col, hero, gap(16), past(ctx, v, 1), f === "extraLarge" ? [gap(16), past(ctx, v, 2), gap(16), ahead(v)] : null, Spacer());
  },
  extraWide: ctx => widget.render(ctx),
};
