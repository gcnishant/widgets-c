// Word of the Day: a new word each local day from the built-in list below. The widget makes no web requests.
// Each entry: word, part of speech (a adjective, n noun, v verb, r adverb), a short plain definition, an example sentence.
const W = [
  ["candid", "a", "honest and direct in speech", "Thanks for your candid advice about my plan."], ["brisk", "a", "quick and full of energy", "We took a brisk walk before breakfast."],
  ["serene", "a", "calm and peaceful", "The lake looked serene in the early light."], ["diligent", "a", "careful and hard-working", "She is diligent about checking every detail."],
  ["ponder", "v", "to think over with care", "He paused to ponder the question before answering."], ["resilient", "a", "able to recover after a setback", "The young tree proved resilient after the storm."],
  ["meander", "v", "to wander with no set path", "The path meanders through the quiet woods."], ["frugal", "a", "careful not to waste money", "A frugal shopper compares prices before buying."],
  ["vivid", "a", "bright, clear and full of life", "She described the busy market in vivid detail."], ["tenacious", "a", "holding on firmly; not giving up", "The tenacious climber reached the top at last."],
  ["ephemeral", "a", "lasting only a short time", "The ephemeral rainbow faded within minutes."], ["amiable", "a", "friendly and pleasant", "Our amiable neighbor waves every morning."],
  ["lucid", "a", "clear and easy to understand", "Her lucid notes made the topic simple."], ["elated", "a", "very happy and excited", "He was elated when the results came in."],
  ["mitigate", "v", "to make something less severe", "Planting trees can mitigate the summer heat."], ["ample", "a", "more than enough", "There is ample room for everyone at the table."],
  ["benevolent", "a", "kind and wanting to help", "A benevolent stranger helped us fix the flat tire."], ["cogent", "a", "clear and convincing", "She made a cogent case for a later start."],
  ["deft", "a", "quick and skillful with hands", "With a few deft folds, he made a paper crane."], ["eloquent", "a", "speaking or writing very well", "His eloquent speech moved the whole room."],
  ["fortitude", "n", "courage in a hard time", "It took fortitude to finish the long race."], ["gregarious", "a", "enjoying the company of others", "Our gregarious cat greets every visitor."],
  ["hinder", "v", "to make progress harder", "Heavy snow may hinder travel tonight."], ["immerse", "v", "to involve yourself deeply", "She likes to immerse herself in a good book."],
  ["jovial", "a", "cheerful and full of good humor", "The jovial baker hums while he works."], ["keen", "a", "eager and very interested", "He is keen to learn how the engine works."],
  ["linger", "v", "to stay longer than needed", "We lingered on the porch after dinner."], ["meticulous", "a", "showing great care for detail", "Her meticulous map showed every bend in the trail."],
  ["nimble", "a", "quick and light in movement", "The nimble goat climbed the steep rocks."], ["obscure", "a", "not well known or hard to see", "He found an obscure path behind the old mill."],
  ["placid", "a", "calm and not easily upset", "The placid horse stood still for the photo."], ["quell", "v", "to calm or put an end to", "A warm drink helped quell my nerves."],
  ["robust", "a", "strong and healthy", "The bridge has a robust steel frame."], ["scrutinize", "v", "to look at very closely", "Scrutinize the fine print before you agree."],
  ["tranquil", "a", "quiet and free of worry", "We found a tranquil spot by the river."], ["ubiquitous", "a", "found almost everywhere", "Bicycles are ubiquitous in this small town."],
  ["venture", "v", "to go somewhere new or risky", "We ventured out once the storm had passed."], ["wary", "a", "careful about possible danger", "Be wary of ice on the bridge this morning."],
  ["zenith", "n", "the highest point", "The sun reaches its zenith around noon."], ["abundant", "a", "existing in large amounts", "Wild berries are abundant in late summer."],
  ["affable", "a", "easy to talk to; friendly", "The affable guide answered every question."], ["alleviate", "v", "to make pain or trouble lighter", "Music helped alleviate the long wait."],
  ["astute", "a", "quick to notice and understand", "An astute reader spotted the mistake."], ["avid", "a", "very keen on a hobby", "My uncle is an avid bird watcher."],
  ["bolster", "v", "to support or make stronger", "Kind feedback can bolster your confidence."], ["buoyant", "a", "able to float; cheerful", "The team was buoyant after the win."],
  ["composure", "n", "a calm state of mind", "She kept her composure during the interview."], ["concise", "a", "short and clear", "Keep your answer concise and to the point."],
  ["curious", "a", "eager to know or learn", "The curious child asked how clouds form."], ["daunting", "a", "seeming hard or scary to begin", "Moving to a new city felt daunting at first."],
  ["dwindle", "v", "to slowly become smaller", "Our pile of firewood began to dwindle."], ["earnest", "a", "sincere and serious", "He made an earnest effort to listen."],
  ["embark", "v", "to begin a journey or project", "They embark on their road trip tomorrow."], ["endure", "v", "to keep going through hardship", "The old oak has endured many winters."],
  ["exuberant", "a", "full of joy and energy", "The exuberant puppy ran circles in the yard."], ["feasible", "a", "possible and practical to do", "Is it feasible to finish by Friday?"],
  ["fervent", "a", "having very strong feeling", "She is a fervent fan of the local team."], ["flourish", "v", "to grow or do very well", "The herbs flourish on the sunny windowsill."],
  ["foster", "v", "to help something grow", "Good teachers foster a love of reading."], ["frivolous", "a", "not serious or important", "We spent a frivolous afternoon flying kites."],
  ["genuine", "a", "real and sincere", "Her smile was warm and genuine."], ["gratitude", "n", "the feeling of being thankful", "He wrote a note to show his gratitude."],
  ["hasten", "v", "to make something happen sooner", "A sunny day will hasten the drying of the paint."], ["humble", "a", "not proud; modest", "Despite her success, she stayed humble."],
  ["idle", "a", "not working or active", "The machines sat idle over the long weekend."], ["impartial", "a", "fair to all sides", "A good referee must stay impartial."],
  ["innate", "a", "present from birth; natural", "He has an innate sense of rhythm."], ["intrepid", "a", "brave and adventurous", "The intrepid sailors crossed the bay at dawn."],
  ["jubilant", "a", "full of joy at a success", "The jubilant crowd cheered the final goal."], ["kindle", "v", "to start a fire or a feeling", "A good teacher can kindle a love of science."],
  ["laudable", "a", "worthy of praise", "Cleaning the beach was a laudable effort."], ["lavish", "a", "rich, generous or costly", "They planned a lavish dinner for the party."],
  ["lenient", "a", "not strict; forgiving", "The library is lenient about late returns."], ["luminous", "a", "bright or giving off light", "The luminous moon lit up the field."],
  ["mellow", "a", "soft, warm and relaxed", "We listened to mellow music by the fire."], ["mundane", "a", "ordinary and dull", "Even mundane chores go faster with a friend."],
  ["novice", "n", "a beginner at something", "As a novice, he asked lots of questions."], ["nurture", "v", "to care for and help grow", "She nurtures her seedlings with care."],
  ["oblivious", "a", "not aware of what is around", "He was oblivious to the noise around him."], ["optimistic", "a", "hopeful about the future", "We are optimistic about the weekend weather."],
  ["palpable", "a", "so strong it can almost be felt", "The excitement in the room was palpable."], ["persevere", "v", "to keep trying when it is hard", "If you persevere, the puzzle will make sense."],
  ["plausible", "a", "seeming likely to be true", "That is a plausible reason for the delay."], ["poised", "a", "calm and ready", "The runner stood poised at the starting line."],
  ["pragmatic", "a", "practical and realistic", "We chose a pragmatic plan that we could manage."], ["prudent", "a", "wise and careful about risks", "It is prudent to pack a spare charger."],
  ["quaint", "a", "charming in an old style", "We stayed in a quaint cottage by the sea."], ["radiant", "a", "shining or glowing with joy", "She looked radiant at her graduation."],
  ["rapport", "n", "a warm, easy connection", "The coach built a good rapport with the team."], ["reluctant", "a", "unwilling or slow to agree", "He was reluctant to leave the warm bed."],
  ["replenish", "v", "to fill something up again", "Remember to replenish the bird feeder."], ["resolute", "a", "firm in purpose; determined", "She was resolute about finishing the course."],
  ["reverie", "n", "a pleasant daydream", "The bell woke him from his reverie."], ["savor", "v", "to enjoy something slowly", "Savor the first sip of warm cocoa."],
  ["scarce", "a", "hard to find; not enough", "Parking is scarce near the stadium."], ["sincere", "a", "honest and truly meant", "Please accept my sincere thanks."],
  ["solace", "n", "comfort in a sad time", "She found solace in long walks."], ["spontaneous", "a", "done on a sudden whim", "Our spontaneous picnic turned into a lovely day."],
  ["steadfast", "a", "loyal and firm; not changing", "He remained a steadfast friend for years."], ["succinct", "a", "brief and to the point", "Her succinct email answered every question."],
  ["tactful", "a", "careful not to upset others", "He gave tactful feedback on my draft."], ["tedious", "a", "long, slow and boring", "Sorting the old files was a tedious job."],
  ["thrive", "v", "to grow strong and do well", "Ferns thrive in shady, damp corners."], ["trivial", "a", "small and not important", "Don't worry about such a trivial mistake."],
  ["unwavering", "a", "steady and not changing", "Thanks for your unwavering support."], ["upbeat", "a", "cheerful and positive", "The song has an upbeat, catchy tune."],
  ["valiant", "a", "showing great courage", "The team made a valiant effort to the end."], ["versatile", "a", "able to do many things well", "A scarf is a versatile thing to pack."],
  ["vigilant", "a", "watchful and alert", "Stay vigilant when crossing busy streets."], ["wistful", "a", "softly sad and longing", "She gave a wistful look at the old photos."],
  ["witty", "a", "clever and funny with words", "His witty reply made everyone laugh."], ["yearn", "v", "to want something very much", "In winter, I yearn for long summer evenings."],
  ["zest", "n", "great enthusiasm and energy", "He takes up every new hobby with zest."], ["adept", "a", "highly skilled", "She is adept at fixing old radios."],
  ["aspire", "v", "to hope to achieve something", "He aspires to open a small bakery."], ["clarify", "v", "to make clearer", "Could you clarify the meeting time?"],
  ["commend", "v", "to praise formally", "The mayor commended the volunteers."], ["contemplate", "v", "to think about deeply", "She contemplated the view from the hill."],
  ["convey", "v", "to share an idea or feeling", "A smile can convey more than words."], ["delve", "v", "to search or dig deeply", "Let's delve into the history of the town."],
  ["discern", "v", "to notice or tell apart", "It was hard to discern shapes in the fog."], ["elicit", "v", "to draw out a response", "The joke elicited a big laugh."],
  ["emulate", "v", "to copy someone you admire", "Young players often emulate their coaches."], ["evoke", "v", "to bring a feeling to mind", "The smell of pine evokes winter evenings."],
  ["galvanize", "v", "to stir people into action", "The flood galvanized the town to build a wall."], ["glean", "v", "to gather bit by bit", "I gleaned a few tips from the workshop."],
  ["harmony", "n", "a pleasing agreement of parts", "The two voices blended in perfect harmony."], ["insight", "n", "a deep, clear understanding", "Her insight helped us solve the problem."],
  ["integrity", "n", "honesty and strong principles", "A person of integrity keeps their word."], ["momentum", "n", "force gained by moving forward", "The project gained momentum after the first win."],
  ["nuance", "n", "a small, subtle difference", "The actor caught every nuance of the role."], ["perspective", "n", "a way of seeing things", "Travel gave her a new perspective."],
  ["whimsical", "a", "playful and a little odd", "The garden had whimsical stone animals."], ["wane", "v", "to slowly grow weaker or less", "Interest in the old game began to wane."],
  ["hearty", "a", "warm, full or strong", "We ate a hearty soup after the hike."], ["gleeful", "a", "full of happy delight", "The gleeful kids splashed in the puddles."],
  ["seldom", "r", "rarely; not often", "We seldom see snow this far south."], ["promptly", "r", "quickly and without delay", "She replied promptly to every message."],
  ["gingerly", "r", "in a careful, gentle way", "He stepped gingerly over the icy patch."],
];
const POS = { a: "adjective", n: "noun", v: "verb", r: "adverb" };

// from start.js and parts.js, as they are
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Letter tile: deep purple, white ink, a soft pink initial on a deeper tile.
const P = (light, dark) => ({ light, dark });
const { t, second, box, root, ground: GROUND, well: WELL, accent: ACC, muted: MUTED, gray: GRAY } = system({ ground: P("#6B2AA0", "#451B69"), well: P("#571F84", "#331150"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: P("#FFC9E1", "#FFC9E1"), muted: P("#FFFFFFBF", "#FFFFFF9E") });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// Today is the local calendar day number, the same in every size; yesterday is the entry before it.
const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
// The list runs roughly by letter, so the day steps through it by 53 (no common factor with its length): neighbouring days get unlike words.
const pick = day => W[(((Math.floor(day) * 53) % W.length) + W.length) % W.length];
const said = w => w[0] + " · " + POS[w[1]];

// The motif: a tile that holds the word's first letter. Today's is pink on purple; other days are quiet.
const letter = (w, size, font, now = true) => ZStack({ width: size, height: size },
  RoundedRectangle({ fill: now ? ACC : WELL, radius: size >= 44 ? 14 : 10 }),
  Text(w[0].charAt(0).toUpperCase(), { font, weight: "bold", color: now ? GROUND : GRAY, lineLimit: 1 }));
const head = (w, size, font, wordFont) => HStack({ spacing: 12, align: "center", ...LEFT }, letter(w, size, font),
  VStack({ align: "leading", spacing: 2, ...LEFT }, second(POS[w[1]], 15), t(w[0], wordFont, "bold", { accentable: true, ...LEFT })));
const meaning = (w, height) => [t(w[2], 17, "regular", { lineLimit: 2, height, ...LEFT, frameAlign: "topLeading" }), Spacer({ minLength: 16, maxHeight: 16 }),
  box({ height: 84, ...LEFT, padding: { horizontal: 16, vertical: 12 }, margin: { horizontal: -4 } }, t(w[3], 15, "regular", { lineLimit: 3, ...LEFT }))];
const row = w => VStack({ align: "leading", spacing: 6, ...LEFT }, t(said(w), 15, "semibold", LEFT), second(w[2], 15, LEFT));
const week = (ctx, day, width) => { const size = Math.floor((width - 48) / 7);
  return VStack({ align: "leading", spacing: 6, ...LEFT }, second("Last 7 days", 15),
    HStack({ spacing: 8, align: "top" }, Array.from({ length: 7 }, (_, k) => day - 6 + k).map(d => VStack({ spacing: 4, width: size },
      t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, "regular", { color: d === day ? ACC : MUTED }), letter(pick(d), size, 13, d === day))))); };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // the new word right after each midnight
  render(ctx) {
    const f = ctx.family, day = todayOf(ctx), w = pick(day), col = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const big = w[0].length > 9 ? 28 : 34;
    if (f === "small") return VStack(col,
      HStack({ spacing: 8, align: "center" }, letter(w, 28, 17), second(POS[w[1]], 15)), Spacer({ minLength: 4 }),
      t(w[0], w[0].length > 11 ? 15 : 17, "bold", { accentable: true, ...LEFT }),
      second(w[2], 15, { lineLimit: 3, padding: { top: 6 }, ...LEFT }));
    if (f === "medium") return VStack(col,
      HStack({ spacing: 12, align: "center", ...LEFT }, letter(w, 44, 28), t(w[0], w[0].length > 8 ? 20 : 28, "bold", { accentable: true, ...LEFT }), second(POS[w[1]], 15, { fixedSize: true })), Spacer({ minLength: 8 }),
      t(w[2], 15, "regular", LEFT),
      second(w[3], 13, { lineLimit: 2, padding: { top: 10 }, ...LEFT }));
    if (f === "extraWide") return HStack({ ...root, design: "rounded", align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, head(w, 56, 34, big), Spacer({ minLength: 8, maxHeight: 8 }), meaning(w, 44), Spacer({ minLength: 16 }), week(ctx, day, (ctx.width - 72) / 2)),
      VStack({ align: "leading", spacing: 12, ...FULL }, second("Earlier words", 15), [1, 2, 3, 4, 5].map(k => row(pick(day - k))), Spacer()));
    if (f === "extraLarge") return VStack(col, head(w, 56, 34, big), Spacer({ minLength: 8, maxHeight: 8 }), meaning(w, 44),
      Spacer({ minLength: 16 }), week(ctx, day, ctx.width - 40), Spacer({ minLength: 16 }),
      VStack({ align: "leading", spacing: 12, ...LEFT }, second("Earlier words", 15), [1, 2, 3].map(k => row(pick(day - k)))));
    const y = pick(day - 1);
    return VStack(col, head(w, 56, 34, big), Spacer({ minLength: 8, maxHeight: 8 }), meaning(w, 44), Spacer({ minLength: 16 }),
      VStack({ align: "leading", spacing: 6, ...LEFT }, t("Yesterday", 15, "regular", { color: MUTED }), t(said(y), 15, "semibold", LEFT), second(y[2], 15, LEFT)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Text("Word", { font: 13, color: "secondary" }), Text(pick(todayOf(ctx))[0].charAt(0).toUpperCase(), { font: 28, weight: "bold", lineLimit: 1 })),
    rectangular: ctx => { const w = pick(todayOf(ctx));
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(w[0], { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(w[2], { font: 15, lineLimit: 2, minScale: 0.7 })); },
    inline: ctx => Text("Word: " + pick(todayOf(ctx))[0]),
  },
};
