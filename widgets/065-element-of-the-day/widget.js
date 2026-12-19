// Element of the Day: one chemical element each day, in atomic number order, with its symbol, number, family, state at room temperature and one fact. Another shows the next one for the rest of the day.
// Families as the periodic table usually colors them. Elements from 100 on are made a few atoms at a time, so their state is not known.
// Facts were written for this widget in plain words.
const LIST = [
  ["H", "Hydrogen", "n", "g", "The lightest element, and the most common in the universe."],
  ["He", "Helium", "ng", "g", "Found in the Sun's light in 1868, before it was found on Earth."],
  ["Li", "Lithium", "am", "s", "The lightest metal. It powers most rechargeable phone batteries."],
  ["Be", "Beryllium", "ae", "s", "The Webb telescope's mirrors are made of it, coated in gold."],
  ["B", "Boron", "md", "s", "Borosilicate glass, made with boron, copes with sudden heat."],
  ["C", "Carbon", "n", "s", "Diamond and pencil graphite are both pure carbon."],
  ["N", "Nitrogen", "n", "g", "It makes up about 78% of the air we breathe."],
  ["O", "Oxygen", "n", "g", "The most common element in Earth's crust by weight."],
  ["F", "Fluorine", "h", "g", "Fluoride in toothpaste helps protect teeth from decay."],
  ["Ne", "Neon", "ng", "g", "It glows red-orange in a sign tube."],
  ["Na", "Sodium", "am", "s", "Table salt is sodium chloride."],
  ["Mg", "Magnesium", "ae", "s", "It burns with a very bright white light."],
  ["Al", "Aluminium", "pt", "s", "The most common metal in Earth's crust."],
  ["Si", "Silicon", "md", "s", "Computer chips are made from very pure silicon."],
  ["P", "Phosphorus", "n", "s", "Its name means \"light bringer\": white phosphorus glows in the dark."],
  ["S", "Sulfur", "n", "s", "Hydrogen sulfide, a gas with sulfur in it, smells of rotten eggs."],
  ["Cl", "Chlorine", "h", "g", "It is used to kill germs in drinking water and pools."],
  ["Ar", "Argon", "ng", "g", "About 0.9% of the air is argon, far more than carbon dioxide."],
  ["K", "Potassium", "am", "s", "Bananas are a well-known source of potassium."],
  ["Ca", "Calcium", "ae", "s", "The most common mineral in the body. Bones and teeth hold most of it."],
  ["Sc", "Scandium", "tm", "s", "Added to aluminium for light, strong bike frames."],
  ["Ti", "Titanium", "tm", "s", "Strong, light and slow to corrode, it is used in planes and implants."],
  ["V", "Vanadium", "tm", "s", "Chrome vanadium steel is used for tough tools like wrenches."],
  ["Cr", "Chromium", "tm", "s", "It gives rubies their red and emeralds their green."],
  ["Mn", "Manganese", "tm", "s", "Most of the manganese that is mined goes into making steel."],
  ["Fe", "Iron", "tm", "s", "Earth's core is mostly iron."],
  ["Co", "Cobalt", "tm", "s", "It gives cobalt glass its deep blue color."],
  ["Ni", "Nickel", "tm", "s", "A US five-cent coin is 25% nickel and 75% copper."],
  ["Cu", "Copper", "tm", "s", "It turns green in the air, like the Statue of Liberty."],
  ["Zn", "Zinc", "tm", "s", "A coat of zinc keeps steel from rusting. This is called galvanizing."],
  ["Ga", "Gallium", "pt", "s", "It melts at about 30°C (86°F), so it can melt in your hand."],
  ["Ge", "Germanium", "md", "s", "Mendeleev predicted it, with its weight, 15 years before it was found."],
  ["As", "Arsenic", "md", "s", "A well-known poison through history."],
  ["Se", "Selenium", "n", "s", "Named after the Moon, from the Greek word selene."],
  ["Br", "Bromine", "h", "l", "One of only two elements that are liquid at room temperature."],
  ["Kr", "Krypton", "ng", "g", "Its name comes from the Greek for \"hidden\"."],
  ["Rb", "Rubidium", "am", "s", "It melts at about 39°C (102°F), just above body heat."],
  ["Sr", "Strontium", "ae", "s", "It gives fireworks their red color."],
  ["Y", "Yttrium", "tm", "s", "Named after Ytterby in Sweden, like three other elements."],
  ["Zr", "Zirconium", "tm", "s", "Cubic zirconia, a diamond look-alike, is zirconium oxide."],
  ["Nb", "Niobium", "tm", "s", "MRI scanners use magnets made with niobium."],
  ["Mo", "Molybdenum", "tm", "s", "It helps steel stay strong at very high heat."],
  ["Tc", "Technetium", "tm", "s", "The first element to be made artificially, in 1937."],
  ["Ru", "Ruthenium", "tm", "s", "Named after Russia, from its Latin name Ruthenia."],
  ["Rh", "Rhodium", "tm", "s", "One of the rarest and most costly precious metals."],
  ["Pd", "Palladium", "tm", "s", "Catalytic converters use it to clean car exhaust."],
  ["Ag", "Silver", "tm", "s", "It conducts electricity better than any other metal."],
  ["Cd", "Cadmium", "tm", "s", "It was used in nickel-cadmium rechargeable batteries."],
  ["In", "Indium", "pt", "s", "Touchscreens use a thin, clear layer of indium tin oxide."],
  ["Sn", "Tin", "pt", "s", "Bronze is copper mixed with tin."],
  ["Sb", "Antimony", "md", "s", "It is used to help plastics and fabrics resist catching fire."],
  ["Te", "Tellurium", "md", "s", "Named after the Earth, from the Latin word tellus."],
  ["I", "Iodine", "h", "s", "Iodine is added to table salt to keep people healthy."],
  ["Xe", "Xenon", "ng", "g", "It lights some bright car headlights and camera flashes."],
  ["Cs", "Caesium", "am", "s", "Atomic clocks that define the second use caesium."],
  ["Ba", "Barium", "ae", "s", "Swallowed as barium sulfate, it makes the gut show up on X-rays."],
  ["La", "Lanthanum", "la", "s", "It is used in special glass for camera lenses."],
  ["Ce", "Cerium", "la", "s", "The most common of the rare earth elements."],
  ["Pr", "Praseodymium", "la", "s", "With neodymium, it tints the safety goggles of glassblowers."],
  ["Nd", "Neodymium", "la", "s", "It makes the strongest common magnets."],
  ["Pm", "Promethium", "la", "s", "The only lanthanide with no stable form."],
  ["Sm", "Samarium", "la", "s", "Samarium cobalt magnets keep working at high heat."],
  ["Eu", "Europium", "la", "s", "It gives red and blue light in some screens and lamps."],
  ["Gd", "Gadolinium", "la", "s", "It is given to patients to make MRI scans clearer."],
  ["Tb", "Terbium", "la", "s", "Named after Ytterby, a village in Sweden."],
  ["Dy", "Dysprosium", "la", "s", "Its name comes from the Greek for \"hard to get at\"."],
  ["Ho", "Holmium", "la", "s", "Named after Stockholm, from its Latin name Holmia."],
  ["Er", "Erbium", "la", "s", "It gives glass a pink color and boosts signals in fiber optic cables."],
  ["Tm", "Thulium", "la", "s", "One of the rarest of the rare earth elements."],
  ["Yb", "Ytterbium", "la", "s", "Some of the most precise atomic clocks use ytterbium atoms."],
  ["Lu", "Lutetium", "la", "s", "Named after Paris, from its Latin name Lutetia."],
  ["Hf", "Hafnium", "tm", "s", "It soaks up neutrons, so it is used in nuclear reactor control rods."],
  ["Ta", "Tantalum", "tm", "s", "Tiny capacitors in phones are made with tantalum."],
  ["W", "Tungsten", "tm", "s", "It has the highest melting point of any metal."],
  ["Re", "Rhenium", "tm", "s", "One of the last stable elements to be found, in 1925."],
  ["Os", "Osmium", "tm", "s", "The densest element found in nature."],
  ["Ir", "Iridium", "tm", "s", "A layer rich in iridium marks the time the dinosaurs died out."],
  ["Pt", "Platinum", "tm", "s", "It is used in jewelry and in catalytic converters."],
  ["Au", "Gold", "tm", "s", "It does not rust or tarnish, so ancient gold still shines."],
  ["Hg", "Mercury", "tm", "l", "The only metal that is liquid at room temperature."],
  ["Tl", "Thallium", "pt", "s", "Very toxic. It was once used as a rat poison."],
  ["Pb", "Lead", "pt", "s", "The word \"plumbing\" comes from its Latin name, plumbum."],
  ["Bi", "Bismuth", "pt", "s", "Its crystals grow in rainbow-colored staircase shapes."],
  ["Po", "Polonium", "pt", "s", "Found by Marie and Pierre Curie, and named after Poland."],
  ["At", "Astatine", "h", "s", "The rarest element that occurs in nature."],
  ["Rn", "Radon", "ng", "g", "A radioactive gas that can build up in basements."],
  ["Fr", "Francium", "am", "s", "Found in 1939 by Marguerite Perey, and named after France."],
  ["Ra", "Radium", "ae", "s", "It was once used in paint that made watch dials glow."],
  ["Ac", "Actinium", "ac", "s", "It glows a pale blue in the dark from its radioactivity."],
  ["Th", "Thorium", "ac", "s", "Named after Thor, the Norse god of thunder."],
  ["Pa", "Protactinium", "ac", "s", "Its name means \"before actinium\", as it decays into actinium."],
  ["U", "Uranium", "ac", "s", "The fuel of most nuclear power plants. Named after Uranus."],
  ["Np", "Neptunium", "ac", "s", "Named after Neptune, the planet after Uranus."],
  ["Pu", "Plutonium", "ac", "s", "Its heat powers space probes like Voyager."],
  ["Am", "Americium", "ac", "s", "Most home smoke detectors hold a tiny amount of it."],
  ["Cm", "Curium", "ac", "s", "Named after Marie and Pierre Curie."],
  ["Bk", "Berkelium", "ac", "s", "Named after Berkeley, California, where it was first made."],
  ["Cf", "Californium", "ac", "s", "Named after the state of California."],
  ["Es", "Einsteinium", "ac", "s", "First found in the debris of the first hydrogen bomb test, in 1952."],
  ["Fm", "Fermium", "ac", "-", "Named after the physicist Enrico Fermi."],
  ["Md", "Mendelevium", "ac", "-", "Named after Dmitri Mendeleev, who made the periodic table."],
  ["No", "Nobelium", "ac", "-", "Named after Alfred Nobel, who founded the Nobel Prizes."],
  ["Lr", "Lawrencium", "ac", "-", "Named after Ernest Lawrence, who invented the cyclotron."],
  ["Rf", "Rutherfordium", "tm", "-", "Named after the physicist Ernest Rutherford."],
  ["Db", "Dubnium", "tm", "-", "Named after Dubna, a Russian town with a nuclear research lab."],
  ["Sg", "Seaborgium", "tm", "-", "Named after Glenn Seaborg while he was still alive."],
  ["Bh", "Bohrium", "tm", "-", "Named after the physicist Niels Bohr."],
  ["Hs", "Hassium", "tm", "-", "Named after the German state of Hesse."],
  ["Mt", "Meitnerium", "tm", "-", "Named after Lise Meitner, who helped explain nuclear fission."],
  ["Ds", "Darmstadtium", "tm", "-", "Named after Darmstadt, the German city where it was first made."],
  ["Rg", "Roentgenium", "tm", "-", "Named after Wilhelm Röntgen, who discovered X-rays."],
  ["Cn", "Copernicium", "tm", "-", "Named after the astronomer Nicolaus Copernicus."],
  ["Nh", "Nihonium", "pt", "-", "First made in Japan, and named after it: Nihon."],
  ["Fl", "Flerovium", "pt", "-", "Named after the Flerov lab in Dubna, Russia."],
  ["Mc", "Moscovium", "pt", "-", "Named after the Moscow region of Russia."],
  ["Lv", "Livermorium", "pt", "-", "Named after the Lawrence Livermore lab in California."],
  ["Ts", "Tennessine", "h", "-", "Named after the US state of Tennessee."],
  ["Og", "Oganesson", "ng", "-", "The heaviest element known, named after Yuri Oganessian."],
];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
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
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Periodic tile on a deep navy ground: the tile takes its family's color, with navy ink on it.
const NAVY = "#0F1B2D", INK = "#FFFFFF";
const { t, second, main, round, box, root } = system({ ground: { light: "#0F1B2D", dark: "#0B1422" }, well: { light: "#1C2E4A", dark: "#16243B" }, ink: INK, gray: "#FFFFFFB8", accent: "#5EC8F2", muted: "#FFFFFF8C" });
const FAMILY = { am: ["Alkali metal", "#FF9B8E"], ae: ["Alkaline earth metal", "#FFC58A"], tm: ["Transition metal", "#F4D35E"], pt: ["Post-transition metal", "#B8D98C"], md: ["Metalloid", "#8ED6B8"],
  n: ["Nonmetal", "#7FC8F8"], h: ["Halogen", "#A9B4FF"], ng: ["Noble gas", "#D8ADFF"], la: ["Lanthanide", "#FFA8D8"], ac: ["Actinide", "#FFB8A8"] };
const STATE = { s: "Solid at room temperature", l: "Liquid at room temperature", g: "Gas at room temperature", "-": "State not known: only a few atoms made" };
const STATE_SHORT = { s: "Solid", l: "Liquid", g: "Gas", "-": "Lab-made" };
const STATE_AT = { s: "Solid at 20°C", l: "Liquid at 20°C", g: "Gas at 20°C", "-": "State not known" };

const N = LIST.length;
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const skipOf = ctx => (ctx.state.day === today(ctx) ? ctx.state.skip ?? 0 : 0);
const at = k => ((k % N) + N) % N;
const now = ctx => at(today(ctx) + skipOf(ctx));
const el = i => { const [sym, name, fam, st, fact] = LIST[i]; return { z: i + 1, sym, name, fam, family: FAMILY[fam][0], color: FAMILY[fam][1], st, fact }; };
// Where an element sits in the table: row 1 to 7, and rows 9 and 10 for the lanthanides and actinides under it.
const seat = z => { if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
  for (const [p, a, b] of [[2, 3, 10], [3, 11, 18]]) if (z <= b) return [p, z - a < 2 ? z - a + 1 : z - a + 11];
  for (const [p, a] of [[4, 19], [5, 37]]) if (z < a + 18) return [p, z - a + 1];
  for (const [p, a, f] of [[6, 55, 9], [7, 87, 10]]) if (z < a + 32) { const k = z - a; return k < 2 ? [p, k + 1] : k < 17 ? [f, k + 1] : [p, k - 13]; }
  return [7, 18]; };
const tile = (e, w, h) => { const big = h > 100;
  return ZStack({ align: "topLeading", width: w, height: h, label: e.name + ", symbol " + e.sym + ", number " + e.z },
    RoundedRectangle({ radius: "concentric", fill: e.color, width: w, height: h, accentable: true }),
    t(String(e.z), big ? 17 : 13, "semibold", { color: NAVY, padding: { top: 10, leading: 12 } }),
    VStack({ spacing: 0, width: w, height: h, padding: { top: big ? 30 : 26, bottom: big ? 8 : 4 } }, Spacer({ minLength: 0 }), t(e.sym, big ? 48 : 28, "bold", { color: NAVY }), t(e.name, big ? 15 : 13, "semibold", { color: NAVY, minScale: 0.7, padding: { horizontal: 6 } }), Spacer({ minLength: 0 }))); };
// The whole table, small: today's element in its family color, the rest faint.
const table = (e, w) => { const gap = 2, c = Math.floor((w - 17 * gap) / 18), at = {};
  for (let z = 1; z <= N; z++) at[seat(z)] = z;
  const cell = (r, g) => { const z = at[[r, g]]; return RoundedRectangle({ radius: 2, fill: !z ? "clear" : z === e.z ? e.color : { color: INK, opacity: el(z - 1).fam === e.fam ? 0.38 : 0.14 }, width: c, height: c }); };
  const row = r => HStack({ spacing: gap }, Array.from({ length: 18 }, (_, g) => cell(r, g + 1)));
  return ZStack({ label: e.name + " in the periodic table" }, VStack({ align: "leading", spacing: gap }, [1, 2, 3, 4, 5, 6, 7].map(row), Spacer({ minLength: c / 2, maxHeight: c / 2 }), row(9), row(10))); };

widget = {
  layout: 2,
  initialState: { day: null, skip: 0 },
  refreshMinutes: 720,
  actions: {
    another(ctx) { const d = today(ctx); ctx.state.skip = (ctx.state.day === d ? ctx.state.skip ?? 0 : 0) + 1; ctx.state.day = d; },
    today(ctx) { ctx.state.skip = 0; ctx.state.day = today(ctx); },
  },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["today"], medium: ["today"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, e = el(now(ctx));
    const COL = { ...root, align: "leading", spacing: 0 };
    const back = round("arrow-counter-clockwise", "Back to today's element", "today", {}, { hidden: skipOf(ctx) === 0 });
    const next = round("arrow-right", "Another element", "another", {}, { color: "#5EC8F2" });
    if (f === "small") return VStack(COL, tile(e, 122, 86), Spacer({ minLength: 4 }), HStack({ spacing: 4, margin: { trailing: -4, bottom: -4 } }, second(STATE_SHORT[e.st], 13, LEFT), next));
    if (f === "medium") return HStack({ ...COL, spacing: 16, align: "top" }, tile(e, 122, 122),
      VStack({ align: "leading", spacing: 4, maxWidth: "infinity", maxHeight: "infinity" }, HStack({ spacing: 4, margin: { trailing: -4, top: -4 } }, second(e.family, 13, { minScale: 0.8, ...LEFT }), next),
        t(e.fact, 15, "regular", { lineLimit: 4, ...LEFT }), Spacer({ minLength: 0 })));
    const head = (w, tw) => HStack({ spacing: 16, align: "top", width: w }, tile(e, tw, tw),
      VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t(e.name, 28, "bold", { minScale: 0.6, ...LEFT }), t(e.family, 15, "semibold", { color: e.color, lineLimit: 2, ...LEFT })));
    const fact = w => box({ width: w, cornerRadius: "concentric" }, t(STATE_AT[e.st], 15, "semibold"), t(e.fact, 17, "regular", { lineLimit: 3, ...LEFT }));
    const buttons = HStack({ spacing: 8, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, second("Number " + e.z + " of " + N, 15, { ...LEFT, padding: { leading: 4 } }), back, main("Another", "another", {}, { height: 40 }));
    const map = w => VStack({ align: "leading", spacing: 8, width: w }, HStack({ maxWidth: "infinity" }, t("In the periodic table", 15, "semibold"), Spacer(), second(e.family, 13, { minScale: 0.8 })), table(e, w));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...COL, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, head(col, 128), Spacer({ minLength: 12 }), fact(col), Spacer({ minLength: 12 }), buttons),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, map(col), Spacer({ minLength: 0 }))); }
    if (f === "large") return VStack(COL, head(W - 40, 128), Spacer({ minLength: 12 }), fact(W - 40), Spacer({ minLength: 12 }), buttons);
    return VStack(COL, head(W - 40, 112), Spacer({ minLength: 16 }), fact(W - 40), Spacer({ minLength: 16 }), map(W - 40), Spacer({ minLength: 16 }), buttons);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const e = el(now(ctx)); return VStack({ spacing: 0 }, Text(String(e.z), { font: 13, lineLimit: 1 }), Text(e.sym, { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const e = el(now(ctx)); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(e.sym + " · " + e.name, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text(e.family, { font: 15, lineLimit: 1, minScale: 0.6 }), Text("Number " + e.z + " · " + STATE_SHORT[e.st], { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const e = el(now(ctx)); return Text(e.name + " (" + e.sym + "), " + e.z, { lineLimit: 1, minScale: 0.6 }); },
  },
};
