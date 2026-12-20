// Phrase of the Day: a useful Spanish phrase each day from the built-in list below, with its meaning in English. Another shows the next one; the meaning can be hidden to test yourself.
// The list was written for this widget: everyday phrases with plain meanings.
const LIST = `¿Qué tal?|How's it going?
Mucho gusto|Nice to meet you
¿Cómo te llamas?|What's your name?
Me llamo Ana|My name is Ana
¿De dónde eres?|Where are you from?
Soy de Nueva York|I'm from New York
¿Hablas inglés?|Do you speak English?
Hablo un poco de español|I speak a little Spanish
No entiendo|I don't understand
¿Puedes repetirlo?|Can you say it again?
Más despacio, por favor|Slower, please
¿Cómo se dice esto?|How do you say this?
¿Qué significa?|What does it mean?
Lo siento|I'm sorry
Perdón|Excuse me
Con permiso|Excuse me, coming through
No pasa nada|It's no big deal
De nada|You're welcome
Muchas gracias|Thank you very much
¡Buen provecho!|Enjoy your meal
La cuenta, por favor|The check, please
¿Cuánto cuesta?|How much is it?
Quisiera un café|I'd like a coffee
Para llevar|To go
¿Dónde está el baño?|Where is the bathroom?
¿Qué hora es?|What time is it?
Hasta luego|See you later
Hasta mañana|See you tomorrow
Nos vemos|See you
¡Que te vaya bien!|I hope it goes well
¡Buena suerte!|Good luck
¡Felicidades!|Congratulations
¡Salud!|Cheers, or bless you
¿Qué pasa?|What's up?
Tengo hambre|I'm hungry
Tengo sed|I'm thirsty
Tengo frío|I'm cold
Tengo calor|I'm hot
Estoy cansado|I'm tired
Tengo prisa|I'm in a hurry
¡Qué bien!|How nice!
¡Qué lástima!|What a shame
¡Claro que sí!|Of course!
Vale|Okay
Depende|It depends
A lo mejor|Maybe
Tal vez|Perhaps
Me da igual|I don't mind
Me encanta|I love it
No me gusta|I don't like it
¿Me ayudas?|Can you help me?
¿Dónde está la estación?|Where is the station?
Todo recto|Straight ahead
A la derecha|To the right
A la izquierda|To the left
Está cerca|It's close
Está lejos|It's far
¿A qué hora abre?|What time does it open?
¿Tienes un momento?|Do you have a minute?
Ahora mismo|Right now
Ya voy|I'm coming
Un momento|One moment
¿En serio?|Seriously?
¡No me digas!|You don't say!
Tienes razón|You're right
Estoy de acuerdo|I agree
No lo sé|I don't know
Creo que sí|I think so
Creo que no|I don't think so
¿Qué recomiendas?|What do you recommend?
Sin hielo, por favor|No ice, please
Soy vegetariano|I'm vegetarian
Soy alérgico a las nueces|I'm allergic to nuts
¿Aceptan tarjeta?|Do you take cards?
¿Hay wifi?|Is there Wi-Fi?
Me perdí|I'm lost
¿Me puedes llamar?|Can you call me?
Te echo de menos|I miss you
¡Cuídate!|Take care
¡Que descanses!|Rest well
Buenas noches|Good night
Buenos días|Good morning
Buenas tardes|Good afternoon
¿Qué haces?|What are you doing?
¿Quedamos mañana?|Shall we meet tomorrow?
¿Te apetece un café?|Do you feel like a coffee?
Me toca a mí|It's my turn
Invito yo|It's on me
Poco a poco|Little by little
Sin prisa|No rush
¡Ánimo!|Hang in there
¡Qué rico!|How tasty!
Más o menos|More or less
Por supuesto|Of course
No te preocupes|Don't worry
Dime|Tell me
¿Cómo estás?|How are you?
Estoy bien, ¿y tú?|I'm fine, and you?
Bienvenido|Welcome
¿Me lo puedes escribir?|Can you write it down?
¿Puedo pagar aquí?|Can I pay here?`.split("\n").map(l => l.split("|"));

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
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Phrasebook page in black and yellow: the phrase in white, its meaning in yellow, a yellow rule like a page's margin line.
const { ground, well, ink, gray, accent, muted, t, second, main, round, root } = system({ ground: "#121214", well: "#232326", ink: "#FFFFFF", gray: "#FFFFFFB3", accent: "#F4CE23", muted: "#FFFFFF8C" });

const N = LIST.length;
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const skipOf = ctx => (ctx.state.day === today(ctx) ? ctx.state.skip ?? 0 : 0);
const at = day => ((day % N) + N) % N;
const now = ctx => at(today(ctx) + skipOf(ctx));
const shown = ctx => !ctx.state.hide;
const meaning = (ctx, i, font, o = {}) => t(shown(ctx) ? LIST[i][1] : "Meaning hidden", font, "regular", { color: shown(ctx) ? accent : muted, lineLimit: 2, ...o });
const eye = ctx => round(shown(ctx) ? "eye-slash" : "eye", shown(ctx) ? "Hide meaning" : "Show meaning", "toggle", {});
const back = ctx => round("arrow-counter-clockwise", "Back to today's phrase", "today", {}, { hidden: skipOf(ctx) === 0 });
// The page's margin rule: a yellow bar beside the phrase.
const page = (ctx, i, big, w, lines = 2) => HStack({ spacing: 12, width: w, align: "top" }, Capsule({ fill: accent, width: 4, height: big * 1.25 * lines, accentable: true }),
  VStack({ align: "leading", spacing: 6, ...LEFT }, t(LIST[i][0], big, "bold", { lineLimit: lines, minScale: 0.8, ...LEFT }), meaning(ctx, i, big >= 28 ? 17 : 15, LEFT)));
const earlier = (ctx, h, n) => { const d0 = today(ctx);
  return List({ id: "earlier", spacing: 0 }, Header({ height: 32 }, t("Earlier this week", 17, "semibold", { minScale: 0.8, ...LEFT })),
    Array.from({ length: n }, (_, k) => { const i = at(d0 - 1 - k);
      return VStack({ align: "leading", spacing: 4, height: h, maxWidth: "infinity", frameAlign: "leading" }, t(LIST[i][0], 13, "semibold", LEFT), t(LIST[i][1] + " · " + sayDay(d0 - 1 - k, ctx.locale, { weekday: "long" }), 13, "regular", { color: gray, ...LEFT })); })); };
const place = (ctx, w) => { const i = now(ctx), d0 = today(ctx), seen = new Set(Array.from({ length: 30 }, (_, k) => at(d0 - k)));
  const cols = 34, cell = (w - 24) / (cols + (cols - 1) * 0.35), rows = Math.ceil(N / cols);
  return VStack({ align: "leading", spacing: 8, width: w, padding: 12, background: well, cornerRadius: "concentric" },
    HStack({ maxWidth: "infinity" }, t("The whole list", 15, "semibold"), Spacer(), second("Phrase " + (i + 1) + " of " + N, 15)),
    Dots({ data: LIST.map((_, k) => (k === i ? 1 : seen.has(k) ? 0.45 : 0)), columns: cols, gap: 0.35, color: accent, empty: { color: "#FFFFFF", opacity: 0.15 }, today: i, width: w - 24, height: Math.ceil(rows * cell + (rows - 1) * 0.35 * cell), label: "Where today's phrase is in the list" })); };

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
  leftOut: { small: ["today"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, i = now(ctx);
    const COL = { ...root, align: "leading", spacing: 0 };
    const another = (h, o = {}) => main("Another", "another", {}, { height: h, ...o });
    if (f === "small") return VStack(COL, t(LIST[i][0], 17, "bold", { lineLimit: 2, minScale: 0.8, ...LEFT }), Spacer({ minLength: 4 }), meaning(ctx, i, 13, LEFT), Spacer({ minLength: 8 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, eye(ctx), another(36, { maxWidth: "infinity", padding: { horizontal: 8 } })));
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "top" },
      VStack({ align: "leading", spacing: 8, maxWidth: "infinity", maxHeight: "infinity" }, second("Spanish phrase of the day", 15, { minScale: 0.8 }), page(ctx, i, LIST[i][0].length <= 10 ? 28 : 20, W - 40 - 116 - 12)),
      VStack({ align: "trailing", spacing: 0, width: 116, maxHeight: "infinity", margin: { trailing: -4 } }, HStack({ spacing: 4 }, back(ctx), eye(ctx)), Spacer({ minLength: 2 }), Icon("chat", { font: 40, style: "duotone", color: ink, fill: accent, frameAlign: "trailing", maxWidth: "infinity", label: "Speech bubble" }), Spacer({ minLength: 2 }), another(36, { margin: { bottom: -4 } })));
    // Large and up: the buttons stand on the top line, the phrase under them in a fixed room of 2 lines.
    const top = w => VStack({ align: "leading", spacing: 12, width: w, height: 130 },
      HStack({ spacing: 4, maxWidth: "infinity", margin: { trailing: -4 } }, second("Spanish", 15, LEFT), back(ctx), eye(ctx), another(36)), page(ctx, i, 28, w), Spacer({ minLength: 0 }));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(col), Spacer({ minLength: 12 }), place(ctx, col), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, earlier(ctx, Math.floor((H - 40 - 32) / 5), 6))); }
    const xl = f === "extraLarge", fixed = 130 + 12 + (xl ? 76 + 16 : 0), n = xl ? 5 : 3, h = Math.floor((H - 40 - fixed - 32) / n);
    return VStack(COL, top(W - 40), Spacer({ minLength: 12 }), xl ? place(ctx, W - 40) : null, xl ? Spacer({ minLength: 16 }) : null, earlier(ctx, h, xl ? 6 : 3));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon("chat", { font: 17, style: "fill", label: "Spanish phrase" }), Text("ES", { font: 15, weight: "semibold", lineLimit: 1 })),
    rectangular: ctx => { const i = now(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Spanish", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(LIST[i][0], { font: 15, lineLimit: 1, minScale: 0.6 }), Text(shown(ctx) ? LIST[i][1] : "Meaning hidden", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => Text(LIST[now(ctx)][0], { lineLimit: 1, minScale: 0.6 }),
  },
};
