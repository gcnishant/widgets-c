// Bird of the Day: a common North American bird each day from a built-in list, with its size on a ruler.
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

// name | scientific name | length in inches, low | high | field marks split by ; | where and when | song or call
const RAW = `American Robin|Turdus migratorius|8|11|Orange-red breast;Gray-brown back, darker head;Yellow bill|Lawns, parks, woods. All year in much of the US|A cheery string of rising and falling whistles
Northern Cardinal|Cardinalis cardinalis|8|9|Male all red with a crest;Black face, thick red bill;Female tan with red tints|Thickets and yards, all year, mostly in the East|Loud clear whistles: cheer, cheer, cheer
Blue Jay|Cyanocitta cristata|10|12|Blue crest and back;Black necklace on white;White wing bars and tail tips|Oak woods and yards, all year east of the Rockies|A loud jay-jay; also copies hawk screams
Black-capped Chickadee|Poecile atricapillus|4.7|5.9|Black cap and bib;White cheeks;Gray back, buff sides|Woods and feeders, all year across the north|A sweet two-note fee-bee; call chick-a-dee
Tufted Titmouse|Baeolophus bicolor|5.5|6.3|Gray with a pointed crest;Black spot over the bill;Rusty sides|Leafy woods and yards, all year in the East|A whistled peter-peter-peter
White-breasted Nuthatch|Sitta carolinensis|5.1|5.5|White face and breast;Dark cap, blue-gray back;Walks head-first down trunks|Big trees in woods and towns, all year|A nasal yank call; low whistled notes
Red-breasted Nuthatch|Sitta canadensis|4.3|4.7|Black eye line, white brow;Rusty orange belly;Very short tail|Conifers in the north and mountains; some winters south|A tinny yank-yank, like a toy horn
Downy Woodpecker|Dryobates pubescens|5.5|6.7|White stripe down a black back;Tiny bill;Red nape spot on males|Woods, parks and suet feeders, all year|A soft pik and a falling whinny
Hairy Woodpecker|Dryobates villosus|7|10|Like a big Downy;Bill as long as its head;All-white outer tail|Forests and wooded towns, all year|A sharp peek and a fast even rattle
Red-bellied Woodpecker|Melanerpes carolinus|9.4|9.4|Black and white barred back;Red cap or nape;Pale face and belly|Woods and shade trees, all year in the East|A rolling churr and chuck notes
Northern Flicker|Colaptes auratus|11|12|Brown with black spots, bars;Black patch on the chest;White rump in flight|Open woods and lawns; northern birds migrate|A long wick-wick-wick and a loud kleer
Pileated Woodpecker|Dryocopus pileatus|16|19|Crow-sized and mostly black;Bright red crest;White stripe down the neck|Mature forests, all year in much of the continent|A loud cuk-cuk-cuk that rises and falls
Mourning Dove|Zenaida macroura|9|13|Plain tan, black wing spots;Long pointed tail, white edges;Small round head|Fields and yards; northern birds move south|A soft, sad coo-AH, coo, coo, coo
Rock Pigeon|Columba livia|13.5|13.5|Gray with a darker head;Two black wing bars;Colors vary a lot in cities|Cities, farms, bridges, all year nearly everywhere|Soft, throaty cooing
House Sparrow|Passer domesticus|6|7|Male: black bib, gray cap;Chestnut nape on males;Female plain with buff brow|Around buildings in towns and farms, all year|Steady, plain cheep-cheep chirping
House Finch|Haemorhous mexicanus|5|6|Male red on head and chest;Blurry brown streaks below;Female plain and streaky|Towns, yards and feeders, all year|A long warble that ends in a buzzy zeee
American Goldfinch|Spinus tristis|4|5|Summer male bright yellow;Black wings, white bars;Winter birds dull olive|Weedy fields and feeders; some go south in winter|A per-chick-o-ree in bouncing flight
Dark-eyed Junco|Junco hyemalis|6|6|Gray or brown hood;Pale pink bill;White outer tail feathers|Breeds in north woods; winters across most of the US|A ringing trill on one pitch
Song Sparrow|Melospiza melodia|5|7|Streaks meet in a breast spot;Striped face;Longish rounded tail|Brushy edges and marshes; all year in much of the US|A few sharp notes, then a jumbled trill
White-throated Sparrow|Zonotrichia albicollis|6|7|Bright white throat;Yellow spot by the eye;White or tan head stripes|Breeds in Canada; winters in eastern thickets|A clear whistle: oh sweet Canada, Canada
White-crowned Sparrow|Zonotrichia leucophrys|5.9|6.3|Bold black and white crown;Plain gray breast;Long tail, streaked back|Brushy places; winters in the West and South|A few clear whistles, then buzzy notes
Chipping Sparrow|Spizella passerina|5|5.5|Rusty cap in summer;White brow, black eye line;Plain gray breast|Lawns and open woods; summers across the continent|A dry fast trill, like a sewing machine
European Starling|Sturnus vulgaris|8.1|9.1|Glossy black, purple-green;White spots in winter;Short tail, pointed bill|Towns and fields, all year; brought from Europe|Squeaks, rattles and copied whistles
Common Grackle|Quiscalus quiscula|11|13.4|Long creased tail;Glossy black, blue or bronze;Pale yellow eyes|Fields east of the Rockies; all year in much of the East|A creak like a rusty hinge
Red-winged Blackbird|Agelaius phoeniceus|6.7|9|Male black, red shoulders;Yellow edge to the red;Female streaky brown|Marshes and wet fields; northern birds migrate|A gurgling conk-la-ree
Brown-headed Cowbird|Molothrus ater|6|8.7|Male black with brown head;Female plain gray-brown;Short thick bill|Fields and farms; all year in much of the South|A liquid gurgle that ends in a squeak
Northern Mockingbird|Mimus polyglottos|8|10|Gray above, pale below;Long tail with white edges;White wing patches in flight|Towns and hedges; all year, mostly in the South|Copied phrases, each sung three or more times
Gray Catbird|Dumetella carolinensis|8|9|Slate gray all over;Black cap;Rusty patch under the tail|Dense shrubs; summer in the East, winter in the South|A cat-like mew and a long rambling song
Carolina Wren|Thryothorus ludovicianus|5.5|5.5|Rich rusty brown above;Bold white eyebrow;Warm buff belly|Tangles in woods and yards, all year in the East|A loud teakettle-teakettle, all year
Eastern Bluebird|Sialia sialis|6|8|Male bright blue above;Rusty throat and breast;White belly|Open land east of the Rockies; all year in the South|A soft warbled tur-a-lee
Tree Swallow|Tachycineta bicolor|5|6.25|Glossy blue-green above;Clean white below;Short notched tail|Fields and marshes near water; summers in the north|Bright, liquid twitters
Barn Swallow|Hirundo rustica|6|8|Long, deeply forked tail;Steel-blue back;Rusty throat|Farms and water, nests under eaves; summer visitor|Constant chattering twitters
Ruby-throated Hummingbird|Archilochus colubris|2.8|3.5|Tiny with a needle bill;Shiny green back;Male has a red throat|Flower gardens; summers in the East|High squeaks and a humming of wings
Cedar Waxwing|Bombycilla cedrorum|5.5|6.7|Brown crest, black mask;Yellow tip on the tail;Pale yellow belly|Berry trees across the continent; wanders for fruit|Very high, thin tseee notes
Eastern Phoebe|Sayornis phoebe|5.5|7|Plain gray-brown above;Head darker than the back;Pumps its tail|Woods near water, nests under bridges; East|A raspy fee-bee, over and over
Yellow-rumped Warbler|Setophaga coronata|5|6|Bright yellow rump;Yellow patch on each side;White or yellow throat|Breeds in conifers; winters across the South|A loose trill and a sharp chek
Yellow Warbler|Setophaga aestiva|4.7|5.1|Yellow all over, dark eye;Red streaks on male's breast;Yellow spots in the tail|Willows near water; summers across the continent|A bright sweet-sweet-sweet, I'm so sweet
Common Yellowthroat|Geothlypis trichas|4.3|5.1|Male has a black mask;Bright yellow throat;Olive back|Marshes and wet thickets; summer visitor|A rolling witchety-witchety-witchety
Baltimore Oriole|Icterus galbula|6.7|7.5|Male orange and black;Black hood;White wing bar|Tall trees in parks; summers in the East|Rich, flute-like whistled phrases
Indigo Bunting|Passerina cyanea|4.7|5.5|Male deep blue all over;Female plain brown;Cone-shaped bill|Brushy fields and roadsides; summers in the East|Quick sweet notes, often in pairs
Rose-breasted Grosbeak|Pheucticus ludovicianus|8|8|Male black, white, rose chest;Big pale bill;Female streaky, bold brow|Leafy woods; summers in the East and north|A sweet robin-like song; a sharp eek call
Eastern Towhee|Pipilo erythrophthalmus|7|8.5|Black hood (brown on females);Rusty sides, white belly;White tail corners|Brushy edges; all year in the Southeast|Drink-your-teeee; a rising chewink
American Crow|Corvus brachyrhynchos|16|21|Black all over;Square or rounded tail;Stout black bill|Fields, towns and shores, all year in most of the US|A loud caw-caw
Common Raven|Corvus corax|22|27|Bigger than a crow;Wedge-shaped tail in flight;Shaggy throat, heavy bill|Mountains, deserts, coasts; all year in West and North|Deep croaks and a hollow gronk
Black-billed Magpie|Pica hudsonia|18|24|Black and white;Very long tail;White wing patches in flight|Ranches and open country in the West, all year|A harsh, fast mag-mag-mag chatter
Killdeer|Charadrius vociferus|8|11|Two black bands on the chest;Brown back, white belly;Orange rump in flight|Fields, lawns and shores; all year in the South|A loud kill-deer, its own name
Mallard|Anas platyrhynchos|20|26|Male green head, white ring;Female mottled brown;Blue wing patch, white edges|Ponds, lakes and parks; all year in much of the US|The female's loud quack
Canada Goose|Branta canadensis|30|46|Black head and neck;White chinstrap;Brown body, pale chest|Lakes, parks and fields; many live in towns all year|Loud honking
Wood Duck|Aix sponsa|17|20|Male green crested head;Female: white patch by the eye;Long square tail in flight|Wooded ponds and swamps; all year in the South|A rising squeal: oo-eek
Great Blue Heron|Ardea herodias|38|54|Tall and blue-gray;Black stripe over the eye;Flies with neck tucked|Marshes and shores; northern birds go south in winter|A harsh, deep squawk
Belted Kingfisher|Megaceryle alcyon|11|13.8|Blue-gray with a shaggy crest;Big dagger-like bill;Female has a rusty band|Streams, lakes, coasts; stays where water is open|A loud, dry rattle
Ring-billed Gull|Larus delawarensis|17|21|Black ring on a yellow bill;Pale gray back, black tips;Yellow legs|Lakes, parking lots, coasts; widespread in winter|High laughing mews
Double-crested Cormorant|Nannopterum auritum|30|35|Black with orange face skin;Hooked bill, long neck;Dries with wings spread|Lakes, rivers and coasts; winters in the South|Mostly silent; low grunts at the nest
Osprey|Pandion haliaetus|21|23|Brown above, white below;Dark stripe through the eye;Wings bent at the wrist|Lakes, rivers and coasts; summer visitor|Loud whistled chirps
Bald Eagle|Haliaeetus leucocephalus|28|38|White head and tail;Dark brown body;Huge yellow bill|Lakes and rivers; gathers at open water in winter|Thin, high chirps and squeals
Red-tailed Hawk|Buteo jamaicensis|17|26|Rusty-red tail on adults;Dark belly band;Broad rounded wings|Open land with poles and trees, all year|A hoarse, falling kee-eeer scream
Turkey Vulture|Cathartes aura|25|32|Small bare red head;Wings held in a shallow V;Tilts side to side in flight|Open country; all year in the South|Mostly silent; hisses and grunts
American Kestrel|Falco sparverius|8.7|12.2|Two black stripes on the face;Rusty back and tail;Male has blue-gray wings|Fields and roadsides; northern birds migrate|A shrill killy-killy-killy
Great Horned Owl|Bubo virginianus|18|25|Large with ear tufts;Yellow eyes, white throat;Barred belly|Woods, deserts and towns, all year almost everywhere|Deep hoots: hoo, hoo-hoo, hoo, hoo
Wild Turkey|Meleagris gallopavo|43|45|Huge, dark and bronzy;Bare blue and red head;Big fanned tail on males|Woods and fields, all year in much of the US|The male's gobble
Western Meadowlark|Sturnella neglecta|7.5|10.2|Yellow breast with a black V;Streaky brown back;White outer tail feathers|Grasslands of the West and Plains; some go south|A rich, flute-like, gurgling song
Canada Jay|Perisoreus canadensis|11|13|Fluffy and gray;Dark patch on back of head;Short black bill|Spruce forests of Canada and mountains, all year|A soft whee-ah and chuck notes
Horned Lark|Eremophila alpestris|6.3|7.9|Black mask and chest band;Tiny black horns;Yellow or white face|Bare fields and prairies, all year in most of the US|High tinkling notes, often in flight
Sandhill Crane|Antigone canadensis|38|48|Tall and gray;Red patch on the forehead;Bushy tuft over the tail|Marshes and fields; migrates in big flocks|A loud rolling rattle: gar-oo-oo
American Coot|Fulica americana|15|15|Charcoal gray body;Thick white bill;Bobs its head as it swims|Ponds and marshes; many winter in the South|Clucks, grunts and cackles
Spotted Sandpiper|Actitis macularius|7.1|7.9|Round spots on belly in summer;Bobs its tail end;Stiff, flickering wingbeats|Lake shores and streams; summer visitor|A clear peet-weet
Chimney Swift|Chaetura pelagica|4.7|5.9|Dark gray, cigar-shaped;Long stiff curved wings;Seen in flight over towns|Sky over towns, roosts in chimneys; summer in the East|Loud, high chittering
Purple Martin|Progne subis|7|8.5|Largest swallow in the US;Male glossy blue-black;Female gray below|Near water, often in martin houses; summer visitor|A gurgling, liquid warble
Brown Thrasher|Toxostoma rufum|9|12|Rusty brown above;Bold dark streaks below;Long tail, yellow eyes|Thickets and hedges; all year in the Southeast|Many phrases, each said twice`;
const BIRDS = RAW.split("\n").map(l => { const [name, sci, lo, hi, marks, where, song] = l.split("|"); return { name, sci, lo: +lo, hi: +hi, marks: marks.split(";"), where, song }; });
const N = BIRDS.length;

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" };
const { t, second, main, quiet, round, root, ink, accent, gray } = system({ ground: P("#FFBFDC", "#3E162B"), well: P("#FFA3CF", "#53223B"), ink: P("#331123", "#FFECF4"), gray: P("#331123BF", "#FFECF4B8"), accent: P("#800953", "#FFA9D2"), muted: P("#331123B8", "#FFECF49E") });
const REFS = [["Sparrow", 6], ["Robin", 10], ["Crow", 18], ["Goose", 40]];   // typical lengths in inches, the marks on the ruler
const LO = Math.log(3), HI = Math.log(50), pos = x => Math.min(1, Math.max(0, (Math.log(x) - LO) / (HI - LO)));   // a log scale: small birds stay apart
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const shift = ctx => (ctx.state.on === today(ctx) ? ctx.state.skip : 0);   // a new day goes back to its own bird
const birdOf = k => BIRDS[(((k * 37) % N) + N) % N];   // 37 and 69 share no factor, so every bird comes once in 69 days
const length = (b, ctx) => { const cm = ctx.units?.system === "metric", f = v => (cm ? String(Math.round(v * 2.54)) : String(Math.round(v * 10) / 10)), u = cm ? " cm" : " in"; return b.lo === b.hi ? f(b.lo) + u : f(b.lo) + "–" + f(b.hi) + u; };
const sizeWord = b => { const m = (b.lo + b.hi) / 2; return m < 5 ? "smaller than a sparrow" : m < 7.5 ? "sparrow size" : m < 12 ? "robin size" : m < 22 ? "crow size" : m < 36 ? "bigger than a crow" : "goose size or more"; };
const step = (ctx, n) => { const s = ctx.state; s.skip = n === 0 ? 0 : shift(ctx) + n; s.on = today(ctx); };

const gapW = n => Rectangle({ fill: "clear", width: Math.max(0, n), height: 1 });
const ruler = (w, b, labels, ctx) => {
  const a = pos(b.lo) * w, z = pos(b.hi) * w, sw = Math.max(10, z - a), x = Math.max(0, Math.min(w - sw, (a + z) / 2 - sw / 2)), ticks = REFS.map(([, v]) => Math.round(pos(v) * w) - 1);
  const bar = ZStack({ width: w, height: 10, label: "Length " + length(b, ctx) },
    Capsule({ fill: { color: ink, opacity: 0.18 }, width: w, height: 10 }),
    HStack({ spacing: 0, width: w, height: 10 }, ticks.map((tx, i) => [gapW(tx - (i ? ticks[i - 1] + 2 : 0)), Capsule({ fill: { color: ink, opacity: 0.4 }, width: 2, height: 10 })]), Spacer({ minLength: 0 })),
    HStack({ spacing: 0, width: w, height: 10 }, gapW(x), Capsule({ fill: accent, width: sw, height: 10 }), Spacer({ minLength: 0 })));
  if (!labels) return bar;
  let end = 0;
  const cells = REFS.map(([n, v]) => { const lw = Math.ceil(n.length * 7.8 + 6), lx = Math.max(end, Math.min(w - lw, Math.round(pos(v) * w - lw / 2))), cell = [gapW(lx - end), Text(n, { font: 13, color: gray, lineLimit: 1, width: lw, textAlign: "center" })]; end = lx + lw; return cell; });
  return VStack({ align: "leading", spacing: 4 }, bar, HStack({ spacing: 0, width: w, height: 16 }, cells, Spacer({ minLength: 0 })));
};
const nameText = (b, o = {}) => t(b.name, b.name.length > 17 ? 20 : 28, "bold", { height: 34, minScale: 0.8, accentable: true, ...LEFT, ...o });
const nav = ctx => HStack({ spacing: 8, margin: { trailing: -4 } }, round("caret-left", "Previous bird", "prev"), quiet("Today", "today", undefined, { hidden: shift(ctx) === 0 }), round("caret-right", "Next bird", "next"));
const top = (ctx, label) => HStack({ ...LEFT, height: 32, spacing: 8 }, second(label, 15, LEFT), nav(ctx));
const fact = (icon, label, lines, n) => HStack({ align: "top", spacing: 10, ...LEFT }, Icon(icon, { font: 17, color: accent, label, width: 22, height: 20 }),
  VStack({ align: "leading", spacing: 2, ...LEFT }, lines.map(s => t(s, 15, "regular", { lineLimit: n, height: n * 18 + (n - 1) * 3, maxWidth: "infinity", frameAlign: "topLeading" }))));
const facts = (b, which) => VStack({ align: "leading", spacing: 10, ...LEFT }, which.map(k => k === "spot" ? fact("binoculars", "How to spot it", [b.marks.map((m, i) => (i ? m[0].toLowerCase() + m.slice(1) : m)).join("; ")], 3) : k === "where" ? fact("map-pin", "Where and when", [b.where], 2) : fact("music-note", "Song or call", [b.song], 2)));
const sizeBlock = (b, ctx, w) => VStack({ align: "leading", spacing: 6, ...LEFT }, t(length(b, ctx) + ", " + sizeWord(b), 15, "semibold", LEFT), ruler(w, b, true, ctx));
const coming = (ctx, k, w) => { const cw = (w - 16) / 2, cell = i => { const b = birdOf(k + i + 1); return VStack({ align: "leading", spacing: 2, width: cw },
    t(b.name, 13, "semibold", { lineLimit: 2, height: 36, maxWidth: "infinity", frameAlign: "topLeading" }), second(sayDay(k + i + 1, ctx.locale, { weekday: "short" }) + " · " + length(b, ctx), 13, LEFT)); };
  return VStack({ align: "leading", spacing: 8, ...LEFT }, t("Coming up", 15, "semibold", LEFT), Grid({ hSpacing: 16, vSpacing: 12 }, GridRow(cell(0), cell(1)), GridRow(cell(2), cell(3)))); };
widget = {
  layout: 2,
  initialState: { skip: 0, on: null }, refreshMinutes: 720,
  actions: { next(ctx) { step(ctx, 1); }, prev(ctx) { step(ctx, -1); }, today(ctx) { step(ctx, 0); } },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["prev"] },
  render(ctx) {
    const f = ctx.family, k = today(ctx) + shift(ctx), b = birdOf(k), W = ctx.width - 40, col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, t(b.name, 17, "bold", { lineLimit: 2, minScale: 0.76, accentable: true, ...LEFT }), second(length(b, ctx), 15, { padding: { top: 6 }, ...LEFT }), Spacer({ minLength: 0 }),
      ruler(W, b, false, ctx), Spacer({ minLength: 8, maxHeight: 8 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, main("Next", "next", undefined, { height: 36, ...WIDE }), round("arrow-counter-clockwise", "Back to today", "today", undefined, { hidden: shift(ctx) === 0 })));
    if (f === "medium") return VStack(col, top(ctx, "North America"), Spacer({ minLength: 4 }), nameText(b), second(length(b, ctx) + " · " + b.sci, 15, { minScale: 0.87, ...LEFT }), Spacer({ minLength: 6 }), ruler(W, b, true, ctx));
    const head = (w) => [top(ctx, "North America"), Spacer({ minLength: 4, maxHeight: 4 }), nameText(b), second(b.sci, 15, LEFT), Spacer({ minLength: 6, maxHeight: 6 }), sizeBlock(b, ctx, w)];
    if (f === "extraWide") { const cw = (W - 32) / 2;
      return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, head(cw), Spacer({ minLength: 14 }), facts(b, ["spot"])),
        VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, facts(b, ["where", "song"]), Spacer({ minLength: 16 }), coming(ctx, k, cw))); }
    if (f === "extraLarge") return VStack(col, head(W), Spacer({ minLength: 10, maxHeight: 10 }), facts(b, ["spot", "where", "song"]), Spacer({ minLength: 16 }), coming(ctx, k, W));
    return VStack(col, head(W), Spacer({ minLength: 8 }), facts(b, ["spot", "where", "song"]));
  },
  extraWide: ctx => widget.render(ctx),
};
