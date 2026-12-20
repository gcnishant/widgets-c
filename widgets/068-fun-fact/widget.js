// Fun Fact: one true fact each day from the built-in list below, with its topic. Another shows the next one for the rest of the day.
// The facts were written for this widget in plain words. Each is a well-known, checkable fact.
const LIST = [
  ["Animals", "Octopuses have three hearts."],
  ["Animals", "A group of flamingos is called a flamboyance."],
  ["Animals", "A cow has one stomach with four parts."],
  ["Animals", "Honeybees show each other where flowers are with a waggle dance."],
  ["Animals", "Koala fingerprints look very much like human ones."],
  ["Animals", "Hummingbirds can fly backward."],
  ["Animals", "An ostrich's eye is bigger than its brain."],
  ["Animals", "Owls can't move their eyes, so they turn their heads instead."],
  ["Animals", "Sea stars have no brain."],
  ["Animals", "The blue whale is the largest animal known to have ever lived."],
  ["Animals", "Giraffes have seven neck bones, the same number as people."],
  ["Animals", "Almost all penguins live in the Southern Hemisphere."],
  ["Animals", "Butterflies taste with their feet."],
  ["Animals", "Crows can recognize the faces of individual people."],
  ["Animals", "Cats sleep around 12 to 16 hours a day."],
  ["Animals", "Wombat droppings are shaped like cubes."],
  ["Animals", "Axolotls can regrow lost legs."],
  ["Animals", "Tardigrades have survived being exposed to outer space."],
  ["Animals", "Dolphins rest one half of their brain at a time."],
  ["Animals", "Platypuses are mammals that lay eggs."],
  ["Animals", "Male seahorses carry the eggs and give birth to the young."],
  ["Animals", "A group of crows is called a murder."],
  ["Space", "A day on Venus is longer than its year."],
  ["Space", "Sunlight takes about 8 minutes to reach Earth."],
  ["Space", "Jupiter outweighs all the other planets put together, twice over."],
  ["Space", "Saturn is less dense than water."],
  ["Space", "The Sun holds about 99.8% of all the mass in the solar system."],
  ["Space", "Olympus Mons, a volcano on Mars, is about 2.5 times as tall as Everest."],
  ["Space", "The space station goes around Earth about every 90 minutes."],
  ["Space", "Mercury and Venus are the only planets with no moons."],
  ["Space", "Uranus spins on its side."],
  ["Space", "One year on Neptune lasts about 165 Earth years."],
  ["Space", "Mars looks red because of iron oxide, or rust, in its dust."],
  ["Space", "The Moon moves about 3.8 cm farther from Earth each year."],
  ["Space", "Pluto was reclassified as a dwarf planet in 2006."],
  ["Space", "Twelve people have walked on the Moon, all between 1969 and 1972."],
  ["Space", "With no wind on the Moon, astronaut footprints there can last for ages."],
  ["Body", "An adult has 206 bones."],
  ["Body", "Babies have more bones than adults. Some join together as they grow."],
  ["Body", "The smallest bone in the body is the stirrup, in the ear."],
  ["Body", "The thigh bone is the longest bone in the body."],
  ["Body", "Fingernails grow faster than toenails."],
  ["Body", "Your heart beats about 100,000 times a day."],
  ["Body", "The cornea of the eye has no blood vessels."],
  ["Body", "Tooth enamel is the hardest substance in the human body."],
  ["Earth", "Mount Everest grows by a few millimeters every year."],
  ["Earth", "The Pacific Ocean is bigger than all of Earth's land put together."],
  ["Earth", "Lightning is about five times hotter than the surface of the Sun."],
  ["Earth", "Antarctica is the largest desert in the world."],
  ["Earth", "About 71% of Earth's surface is covered by water."],
  ["Earth", "The Dead Sea is so salty that people float in it easily."],
  ["Earth", "A full rainbow is a circle. From the ground we see only part of it."],
  ["Earth", "An average puffy cumulus cloud weighs about 500 tonnes."],
  ["Earth", "Water expands when it freezes, which is why ice floats."],
  ["Earth", "Sound travels about four times faster in water than in air."],
  ["Earth", "The oldest known living tree is a bristlecone pine over 4,000 years old."],
  ["Places", "Russia spans 11 time zones."],
  ["Places", "With its lands overseas, France has more time zones than any country."],
  ["Places", "Canada has the longest coastline of any country."],
  ["Places", "Australia is wider than the Moon."],
  ["Places", "Vatican City is the smallest country in the world."],
  ["Places", "Lake Baikal in Russia is the deepest lake in the world."],
  ["Places", "Africa has 54 countries."],
  ["History", "Cleopatra lived nearer in time to the Moon landing than to the Pyramids."],
  ["History", "Oxford University is older than the Aztec Empire."],
  ["History", "A war between Britain and Zanzibar in 1896 lasted less than an hour."],
  ["History", "The Great Wall of China can't be seen from the Moon by eye."],
  ["History", "There is no evidence that Vikings wore horned helmets in battle."],
  ["History", "The modern Olympic Games began in Athens in 1896."],
  ["History", "The first email was sent in 1971."],
  ["History", "In 1947 a moth stuck in a computer was logged as the first real bug."],
  ["History", "Basketball was invented in 1891, with peach baskets as the hoops."],
  ["Words", "The dot over a lowercase i or j is called a tittle."],
  ["Words", "The # symbol is also called an octothorpe."],
  ["Words", "Alphabet comes from alpha and beta, the first two Greek letters."],
  ["Words", "The Hawaiian alphabet has only 13 letters."],
  ["Science", "Bananas are slightly radioactive, from the potassium in them."],
  ["Science", "Light travels about 300,000 km every second."],
  ["Science", "Absolute zero, the coldest possible temperature, is −273.15°C."],
  ["Science", "A googol is 1 followed by 100 zeros."],
  ["Science", "A well-shuffled deck is almost surely in an order never seen before."],
  ["Science", "In a group of 23, it's more likely than not two share a birthday."],
  ["Science", "Sunshine can make the top of the Eiffel Tower lean up to 15 cm sideways."],
  ["Science", "The first website went online in 1991, and it can still be visited."],
  ["Food", "Bananas are berries, but strawberries are not."],
  ["Food", "Peanuts are not nuts. They are legumes, like peas and beans."],
  ["Earth", "Some kinds of bamboo can grow almost a meter in a single day."],
  ["Food", "Honey can keep for a very long time without spoiling."],
  ["Food", "Tomatoes are fruits, in the way botanists count them."],
  ["Food", "Most carrots were purple or yellow before orange ones became common."],
  ["Food", "In the 1830s, ketchup was sold as a medicine."],
  ["Food", "Apples float because about a quarter of an apple is air."],
  ["Food", "A pineapple plant takes about two years to grow one pineapple."],
  ["Food", "Vanilla comes from the pods of an orchid."],
  ["Food", "Each cashew nut grows below a fruit called a cashew apple."],
  ["Food", "Nutmeg and mace come from the same fruit."],
  ["Food", "Saffron is the dried threads from the middle of a crocus flower."],
  ["Sports", "A golf ball usually has between 300 and 500 dimples."],
  ["Sports", "A marathon is 42.195 km long."],
  ["Sports", "Coubertin said the rings' colors plus white could make every 1913 flag."],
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Trivia card: deep teal ground, white words, a yellow lightbulb.
const YELLOW = "#FFD43B";
const { t, second, main, round, root } = system({ ground: { light: "#0E4B4A", dark: "#0A3635" }, well: { light: "#135E5C", dark: "#11433F" }, ink: "#FFFFFF", gray: "#FFFFFFB8", accent: YELLOW, muted: "#FFFFFF8C" });

const N = LIST.length;
// A fixed stride mixes the topics from day to day; 37 shares no factor with the count, so every fact comes up once in each round.
const STRIDE = 37;
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const skipOf = ctx => (ctx.state.day === today(ctx) ? ctx.state.skip ?? 0 : 0);
const at = k => (((k * STRIDE) % N) + N) % N;
// Another jumps about half the list away each time. The jump shares no factor with the count, so each tap shows a new fact
// until all of them have come up, and tomorrow's fact only comes up after about half the list.
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const JUMP = (() => { let j = Math.floor(N / 2) + 1; while (gcd(j, N) !== 1) j++; return j; })();
const now = ctx => at(today(ctx) + skipOf(ctx) * JUMP);
const bulb = (font, o = {}) => Icon("lightbulb", { font, style: "duotone", color: "#FFFFFF", fill: YELLOW, label: "Lightbulb", ...o });
const back = ctx => round("arrow-counter-clockwise", "Back to today's fact", "today", {}, { hidden: skipOf(ctx) === 0 });
const earlier = (ctx, h, n) => { const d0 = today(ctx);
  return List({ id: "earlier", spacing: 0, lineGap: 1 }, Header({ height: 32 }, t("Earlier days", 17, "semibold", { minScale: 0.8, ...LEFT })),
    Array.from({ length: n }, (_, k) => { const i = at(d0 - 1 - k);
      return VStack({ align: "leading", spacing: 0, height: h, maxWidth: "infinity", frameAlign: "leading" }, t(LIST[i][1], 13, "regular", { lineLimit: 2, ...LEFT })); })); };
// The whole list as dots: today's fact in yellow, the last 30 days paler.
const place = (ctx, w) => { const i = now(ctx), d0 = today(ctx), seen = new Set(Array.from({ length: 30 }, (_, k) => at(d0 - k)));
  const cols = 34, cell = (w - 24) / (cols + (cols - 1) * 0.35), rows = Math.ceil(N / cols);
  return VStack({ align: "leading", spacing: 8, width: w, padding: 12, background: { light: "#135E5C", dark: "#11433F" }, cornerRadius: "concentric" },
    HStack({ maxWidth: "infinity" }, t("The whole list", 15, "semibold"), Spacer(), second("Fact " + (i + 1) + " of " + N, 15)),
    Dots({ data: LIST.map((_, k) => (k === i ? 1 : seen.has(k) ? 0.45 : 0)), columns: cols, gap: 0.35, color: YELLOW, empty: { color: "#FFFFFF", opacity: 0.15 }, today: i, width: w - 24, height: Math.ceil(rows * cell + (rows - 1) * 0.35 * cell), label: "Where today's fact is in the list" })); };

widget = {
  layout: 2,
  initialState: { day: null, skip: 0 },
  refreshMinutes: 720,
  actions: {
    another(ctx) { const d = today(ctx); ctx.state.skip = (ctx.state.day === d ? ctx.state.skip ?? 0 : 0) + 1; ctx.state.day = d; },
    today(ctx) { ctx.state.skip = 0; ctx.state.day = today(ctx); },
  },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["today"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, i = now(ctx), [topic, fact] = LIST[i];
    const COL = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const another = (h, o = {}) => main("Another", "another", {}, { height: h, ...o });
    if (f === "small") return VStack({ ...COL, lineGap: 1 }, t(fact, 13, "semibold", { lineLimit: 5, ...LEFT, maxHeight: "infinity", frameAlign: "topLeading" }), Spacer({ minLength: 4 }),
      HStack({ spacing: 4, margin: { trailing: -4, bottom: -4 } }, bulb(17), second(topic, 13, LEFT), round("arrow-right", "Another fact", "another", {}, { color: YELLOW })));
    if (f === "medium") return VStack({ ...COL, lineGap: 1 }, t(fact, 20, "bold", { lineLimit: 3, ...LEFT, maxHeight: "infinity", frameAlign: "topLeading" }), Spacer({ minLength: 4 }),
      HStack({ spacing: 6, margin: { trailing: -4, bottom: -4 } }, bulb(28), second(topic, 15, LEFT), back(ctx), another(36)));
    const top = w => VStack({ align: "leading", spacing: 8, width: w, height: 130 },
      HStack({ spacing: 4, maxWidth: "infinity", margin: { trailing: -4 } }, bulb(17), second("Fun fact · " + topic, 15, LEFT), back(ctx), another(36)), t(fact, 20, "bold", { lineLimit: 4, ...LEFT }), Spacer({ minLength: 0 }));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...COL, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(col), Spacer({ minLength: 12 }), place(ctx, col), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, earlier(ctx, Math.floor((H - 40 - 32) / 5), 8))); }
    const xl = f === "extraLarge", fixed = 130 + 12 + (xl ? 76 + 16 : 0), n = xl ? 5 : 4, h = Math.floor((H - 40 - fixed - 32) / n);
    return VStack(COL, top(W - 40), Spacer({ minLength: 12 }), xl ? place(ctx, W - 40) : null, xl ? Spacer({ minLength: 16 }) : null, earlier(ctx, h, 8));
  },
  extraWide: ctx => widget.render(ctx),
};
