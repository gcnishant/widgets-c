// Capital Quiz: one UN member state a day, picked by the day of the year, with a Reveal button for its capital.
// Larger sizes add yesterday's country and a Knew it / Missed it score for this week. No flags or emblems.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, pill, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// The 193 UN member states: [country, capital, a shorter capital for the small size where the full one is a note].
const COUNTRIES = [
  ["Afghanistan", "Kabul"], ["Albania", "Tirana"], ["Algeria", "Algiers"], ["Andorra", "Andorra la Vella"], ["Angola", "Luanda"], ["Antigua and Barbuda", "St. John's"],
  ["Argentina", "Buenos Aires"], ["Armenia", "Yerevan"], ["Australia", "Canberra"], ["Austria", "Vienna"], ["Azerbaijan", "Baku"], ["Bahamas", "Nassau"],
  ["Bahrain", "Manama"], ["Bangladesh", "Dhaka"], ["Barbados", "Bridgetown"], ["Belarus", "Minsk"], ["Belgium", "Brussels"], ["Belize", "Belmopan"],
  ["Benin", "Porto-Novo (government in Cotonou)", "Porto-Novo"], ["Bhutan", "Thimphu"], ["Bolivia", "Sucre (constitutional), La Paz (government)", "Sucre and La Paz"],
  ["Bosnia and Herzegovina", "Sarajevo"], ["Botswana", "Gaborone"], ["Brazil", "Brasília"], ["Brunei", "Bandar Seri Begawan"], ["Bulgaria", "Sofia"], ["Burkina Faso", "Ouagadougou"],
  ["Burundi", "Gitega (economic capital Bujumbura)", "Gitega"], ["Cabo Verde", "Praia"], ["Cambodia", "Phnom Penh"], ["Cameroon", "Yaoundé"], ["Canada", "Ottawa"],
  ["Central African Republic", "Bangui"], ["Chad", "N'Djamena"], ["Chile", "Santiago"], ["China", "Beijing"], ["Colombia", "Bogotá"], ["Comoros", "Moroni"],
  ["Congo", "Brazzaville"], ["Costa Rica", "San José"], ["Côte d'Ivoire", "Yamoussoukro (government in Abidjan)", "Yamoussoukro"], ["Croatia", "Zagreb"], ["Cuba", "Havana"],
  ["Cyprus", "Nicosia"], ["Czechia", "Prague"], ["DR Congo", "Kinshasa"], ["Denmark", "Copenhagen"], ["Djibouti", "Djibouti"], ["Dominica", "Roseau"],
  ["Dominican Republic", "Santo Domingo"], ["Ecuador", "Quito"], ["Egypt", "Cairo"], ["El Salvador", "San Salvador"], ["Equatorial Guinea", "Ciudad de la Paz (moved from Malabo, 2026)", "Ciudad de la Paz"],
  ["Eritrea", "Asmara"], ["Estonia", "Tallinn"], ["Eswatini", "Mbabane (government), Lobamba (royal)", "Mbabane, Lobamba"], ["Ethiopia", "Addis Ababa"], ["Fiji", "Suva"],
  ["Finland", "Helsinki"], ["France", "Paris"], ["Gabon", "Libreville"], ["Gambia", "Banjul"], ["Georgia", "Tbilisi"], ["Germany", "Berlin"], ["Ghana", "Accra"],
  ["Greece", "Athens"], ["Grenada", "St. George's"], ["Guatemala", "Guatemala City"], ["Guinea", "Conakry"], ["Guinea-Bissau", "Bissau"], ["Guyana", "Georgetown"],
  ["Haiti", "Port-au-Prince"], ["Honduras", "Tegucigalpa"], ["Hungary", "Budapest"], ["Iceland", "Reykjavík"], ["India", "New Delhi"],
  ["Indonesia", "Jakarta (move to Nusantara under way)", "Jakarta"], ["Iran", "Tehran"], ["Iraq", "Baghdad"], ["Ireland", "Dublin"],
  ["Israel", "Jerusalem (proclaimed; most embassies in Tel Aviv)", "Jerusalem (proclaimed)"], ["Italy", "Rome"], ["Jamaica", "Kingston"], ["Japan", "Tokyo"], ["Jordan", "Amman"],
  ["Kazakhstan", "Astana"], ["Kenya", "Nairobi"], ["Kiribati", "South Tarawa"], ["Kuwait", "Kuwait City"], ["Kyrgyzstan", "Bishkek"], ["Laos", "Vientiane"],
  ["Latvia", "Riga"], ["Lebanon", "Beirut"], ["Lesotho", "Maseru"], ["Liberia", "Monrovia"], ["Libya", "Tripoli"], ["Liechtenstein", "Vaduz"], ["Lithuania", "Vilnius"],
  ["Luxembourg", "Luxembourg"], ["Madagascar", "Antananarivo"], ["Malawi", "Lilongwe"], ["Malaysia", "Kuala Lumpur (government in Putrajaya)", "Kuala Lumpur"], ["Maldives", "Malé"],
  ["Mali", "Bamako"], ["Malta", "Valletta"], ["Marshall Islands", "Majuro"], ["Mauritania", "Nouakchott"], ["Mauritius", "Port Louis"], ["Mexico", "Mexico City"],
  ["Micronesia", "Palikir"], ["Moldova", "Chișinău"], ["Monaco", "Monaco"], ["Mongolia", "Ulaanbaatar"], ["Montenegro", "Podgorica"], ["Morocco", "Rabat"],
  ["Mozambique", "Maputo"], ["Myanmar", "Naypyidaw"], ["Namibia", "Windhoek"], ["Nauru", "No official capital (government in Yaren)", "Yaren (de facto)"], ["Nepal", "Kathmandu"],
  ["Netherlands", "Amsterdam (government in The Hague)", "Amsterdam"], ["New Zealand", "Wellington"], ["Nicaragua", "Managua"], ["Niger", "Niamey"], ["Nigeria", "Abuja"],
  ["North Korea", "Pyongyang"], ["North Macedonia", "Skopje"], ["Norway", "Oslo"], ["Oman", "Muscat"], ["Pakistan", "Islamabad"], ["Palau", "Ngerulmud"], ["Panama", "Panama City"],
  ["Papua New Guinea", "Port Moresby"], ["Paraguay", "Asunción"], ["Peru", "Lima"], ["Philippines", "Manila"], ["Poland", "Warsaw"], ["Portugal", "Lisbon"], ["Qatar", "Doha"],
  ["Romania", "Bucharest"], ["Russia", "Moscow"], ["Rwanda", "Kigali"], ["Saint Kitts and Nevis", "Basseterre"], ["Saint Lucia", "Castries"],
  ["Saint Vincent and the Grenadines", "Kingstown"], ["Samoa", "Apia"], ["San Marino", "San Marino"], ["São Tomé and Príncipe", "São Tomé"], ["Saudi Arabia", "Riyadh"],
  ["Senegal", "Dakar"], ["Serbia", "Belgrade"], ["Seychelles", "Victoria"], ["Sierra Leone", "Freetown"], ["Singapore", "Singapore"], ["Slovakia", "Bratislava"],
  ["Slovenia", "Ljubljana"], ["Solomon Islands", "Honiara"], ["Somalia", "Mogadishu"], ["South Africa", "Pretoria, Cape Town, Bloemfontein"], ["South Korea", "Seoul"],
  ["South Sudan", "Juba"], ["Spain", "Madrid"], ["Sri Lanka", "Sri Jayawardenepura Kotte; Colombo (executive)", "Kotte and Colombo"], ["Sudan", "Khartoum"], ["Suriname", "Paramaribo"],
  ["Sweden", "Stockholm"], ["Switzerland", "Bern (federal city)", "Bern"], ["Syria", "Damascus"], ["Tajikistan", "Dushanbe"], ["Tanzania", "Dodoma"], ["Thailand", "Bangkok"],
  ["Timor-Leste", "Dili"], ["Togo", "Lomé"], ["Tonga", "Nuku'alofa"], ["Trinidad and Tobago", "Port of Spain"], ["Tunisia", "Tunis"], ["Türkiye", "Ankara"],
  ["Turkmenistan", "Ashgabat"], ["Tuvalu", "Funafuti"], ["Uganda", "Kampala"], ["Ukraine", "Kyiv"], ["United Arab Emirates", "Abu Dhabi"], ["United Kingdom", "London"],
  ["United States", "Washington, D.C."], ["Uruguay", "Montevideo"], ["Uzbekistan", "Tashkent"], ["Vanuatu", "Port Vila"], ["Venezuela", "Caracas"], ["Vietnam", "Hanoi"],
  ["Yemen", "Sanaa (government temporarily in Aden)", "Sanaa"], ["Zambia", "Lusaka"], ["Zimbabwe", "Harare"],
].map(([n, c, s]) => ({ n, c, s: s ?? c, sn: n === "Saint Vincent and the Grenadines" ? "St Vincent & Grenadines" : undefined }));   // sn: the name in a row of Earlier days
const N = COUNTRIES.length, DAYSTEP = 71;   // 193, a prime: a step of 71 a day gives a new country each day for 193 days
const countryOf = day => COUNTRIES[((dayOfYear(day) - 1) * DAYSTEP) % N];
// How many lines a text takes at a font and a width, as iOS roughly sets it (99 when 1 word is too wide), and the largest font that fits
const linesOf = (s, font, width) => {
  const W = width * 0.97; let n = 1, w = 0;
  for (const part of s.split(/(?<=[ -])/)) {   // a line can break after a space or a hyphen
    const word = part.replace(/ $/, ""), ww = [...word].reduce((a, ch) => a + (/[A-Z0-9]/.test(ch) ? 0.7 : 0.6) * font, 0);
    if (ww > W) return 99;
    if (w && w + ww > W) { n++; w = 0; }
    w += ww + (part.endsWith(" ") ? 0.6 * font : 0);
  }
  return n;
};
const fit = (s, fonts, width, lines) => fonts.find(f => linesOf(s, f, width) <= lines) ?? fonts[fonts.length - 1];

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, out = (margin, button) => VStack({ margin }, button);
const S = system({ ground: P("#121214", "#121214"), well: P("#232326", "#232326"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFB3", "#FFFFFFB3"), accent: P("#FEC394", "#FEC394"), muted: P("#FFFFFF8C", "#FFFFFF8C") });
const { t, second, pill, main, round, box, root, ground, ink, accent, muted } = S;
const WEEKSTART = 1;   // weeks start on Monday
const lineH = (font, n) => n * font * 1.2 + (n - 1) * 3;

widget = {
  layout: 2,
  initialState: { open: null, log: {} },   // open: the day whose capital shows; log: "knew" or "missed" by day, the last 2 weeks
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["answer"], medium: ["answer"] },
  actions: {
    toggle(ctx) { const today = dayOf(ctx.now, ctx.timeZone); ctx.state.open = ctx.state.open === today ? null : today; },
    answer(ctx, args) {
      const today = dayOf(ctx.now, ctx.timeZone), log = { ...(ctx.state.log ?? {}) };
      log[today] = args?.v === "missed" ? "missed" : "knew";
      for (const k of Object.keys(log)) if (+k < today - 13) delete log[k];
      ctx.state.log = log;
    },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, today = dayOf(ctx.now, ctx.timeZone), c = countryOf(today), open = ctx.state.open === today, log = ctx.state.log ?? {};
    const toggle = (o = {}) => main(open ? "Hide" : "Reveal", "toggle", undefined, { width: 88, ...o });
    const hiddenText = font => t("Answer hidden", font, "regular", { color: muted, ...LEFT });
    if (f === "small") {
      const nf = fit(c.n, [17, 15], 122, 2), nl = Math.min(linesOf(c.n, nf, 122), 3), room = nl > 1 ? 2 : 3, cf = fit(c.s, [15, 13], 122, room), cl = Math.min(linesOf(c.s, cf, 122), room);
      return VStack({ ...root, align: "leading", spacing: 0 },
        HStack({ spacing: 6, height: 32 }, second("Capital of", 15, LEFT), out({ top: -4, trailing: -4 }, round(open ? "eye-slash" : "eye", open ? "Hide capital" : "Reveal capital", "toggle", undefined, { color: ink }))),
        t(c.n, nf, "bold", { lineLimit: 3, accentable: true, ...LEFT }),
        Spacer({ minLength: 6 }),
        VStack({ height: lineH(cf, cl), ...LEFT, frameAlign: "bottomLeading" }, open ? t(c.s, cf, "semibold", { color: accent, lineLimit: 3, ...LEFT }) : hiddenText(15)));
    }
    if (f === "medium") {
      const nf = fit(c.n, [28, 20], 260, 1), cf = fit(c.c, [15, 13], 198, 2), cl = Math.min(linesOf(c.c, cf, 198), 3);
      return VStack({ ...root, align: "leading", spacing: 0 },
        HStack({ align: "top", spacing: 8 }, VStack({ align: "leading", spacing: 2, ...LEFT }, second("Capital of", 15), t(c.n, nf, "bold", { lineLimit: 2, accentable: true, ...LEFT })),
          Icon("globe-hemisphere-west", { font: 28, style: "duotone", color: ink, fill: accent })),
        Spacer({ minLength: 8 }),
        HStack({ align: "bottom", spacing: 8 },
          VStack({ height: Math.max(lineH(cf, cl), 40), ...LEFT, frameAlign: "bottomLeading" }, open ? t(c.c, cf, "semibold", { color: accent, lineLimit: 3, ...LEFT }) : hiddenText(15)),
          out({ bottom: -4, trailing: -4 }, toggle())));
    }
    // large, extraLarge and extraWide
    const colW = f === "extraWide" ? (ctx.width - 72) / 2 : ctx.width - 40, inner = colW - 32;
    const nf = fit(c.n, [28, 20], inner, 1), cf = fit(c.c, [17, 15], inner, 2), cl = Math.min(linesOf(c.c, cf, inner), 2);
    const card = box({ spacing: 0, ...LEFT, padding: { horizontal: 16, vertical: 12 }, cornerRadius: "concentric" },
      second("Capital of", 15),
      t(c.n, nf, "bold", { lineLimit: 2, accentable: true, padding: { top: 2 }, ...LEFT }),
      VStack({ padding: { vertical: 10 }, ...LEFT }, Path({ d: [["M", 0, 0.5], ["L", 1, 0.5]], stroke: muted, lineWidth: 2, dash: [6, 5], height: 2, maxWidth: "infinity" })),
      VStack({ height: lineH(cf, cl), ...LEFT, frameAlign: "topLeading" }, open ? t(c.c, cf, "semibold", { color: accent, lineLimit: 2, ...LEFT }) : hiddenText(15)));
    const cardH = 24 + 18 + 2 + lineH(nf, Math.min(linesOf(c.n, nf, inner), 2)) + 22 + lineH(cf, cl);   // the card's height, for the rows under it
    const pitch = room => { const k = Math.max(1, Math.min(5, Math.floor((room - 32) / 48))); return Math.floor((room - 32) / k); };
    const mine = log[today];
    const pick = (label, v, width) => { const on = mine === v; return Button({ action: "answer", args: { v } },
      t(label, 15, "semibold", { label: label + (on ? ", chosen" : ""), color: on ? ground : ink, width, height: 32, background: on ? accent : "clear", border: { color: on ? accent : { color: ink, opacity: 0.25 }, width: 1 }, clip: "capsule", lineLimit: 1 })); };
    const buttons = HStack({ spacing: 8, ...LEFT, margin: { horizontal: -4 } }, toggle(), Spacer({ minLength: 0 }), pick("Knew it", "knew", 84), pick("Missed it", "missed", 100));
    const week = weekOf(today, WEEKSTART), labels = weekdayLabels(ctx.locale, WEEKSTART), known = week.filter(d => log[d] === "knew").length;
    const mark = d => log[d] === "knew" ? Icon("check-circle", { font: 17, style: "fill", color: accent, label: "Knew it" }) : log[d] === "missed" ? Icon("x-circle", { font: 17, color: ink, label: "Missed it" })
      : Icon("circle", { font: 17, color: d === today ? ink : { color: ink, opacity: d > today ? 0.25 : 0.5 }, label: d > today ? "To come" : "No answer" });
    const score = HStack({ spacing: 12, ...LEFT },
      VStack({ align: "leading", spacing: 2, ...LEFT }, second("This week", 13), t(known + " known", 15, "semibold", { contentTransition: "numericText" })),
      HStack({ spacing: 6 }, week.map((d, i) => VStack({ spacing: 4, width: 24 }, t(labels[i], 13, d === today ? "semibold" : "regular", { color: d === today ? ink : muted }), mark(d)))));
    const y = countryOf(today - 1);
    const yesterday = t("Yesterday: " + y.n + " · " + y.c, 15, "regular", { color: muted, lineLimit: 2, ...LEFT });
    const earlier = rowH => List({ id: "earlier", spacing: 0 }, Header({ height: 32 }, t("Earlier days", 17, "semibold", { minScale: 0.8, ...LEFT })),
      Array.from({ length: 7 }, (_, i) => today - i - 1).map(d => { const e = countryOf(d); return HStack({ spacing: 8, height: rowH, maxWidth: "infinity" },
        t(sayDay(d, ctx.locale, { weekday: "short" }), 13, "regular", { color: muted, width: 36, frameAlign: "leading" }),
        VStack({ align: "leading", spacing: 4, ...LEFT }, t(e.n, 13, "semibold", LEFT), t(e.s, 13, "regular", { color: muted, ...LEFT })),
        log[d] ? mark(d) : Icon("circle", { font: 17, color: muted, hidden: true })); }));
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, card, Spacer({ minLength: 12 }), buttons),
      VStack({ align: "leading", spacing: 0, ...FULL }, score, Spacer({ minLength: 16, maxHeight: 16 }), earlier(pitch(318 - 40 - 16))));
    if (f === "extraLarge") return VStack({ ...root, align: "leading", spacing: 0 }, card, Spacer({ minLength: 8, maxHeight: 8 }), buttons, Spacer({ minLength: 12, maxHeight: 12 }), score, Spacer({ minLength: 8, maxHeight: 8 }),
      earlier(pitch(514 - cardH - 8 - 40 - 12 - 40 - 8)));
    return VStack({ ...root, align: "leading", spacing: 0 }, card, Spacer({ minLength: 12 }), buttons, Spacer({ minLength: 12 }), score, Spacer({ minLength: 12 }), yesterday);
  },
};
