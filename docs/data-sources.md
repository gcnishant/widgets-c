# Data sources

Every outside source a widget reads, what its terms are, and why it was picked. A widget that's shared publicly can't safely hold an API key or token, so these widgets only use sources that work without one.

## GitHub contribution calendar

- **Used by:** [001 Coding Streak](../widgets/001-coding-streak/)
- **Address:** `https://github.com/users/USERNAME/contributions`
- **How often:** about every 4 hours, plus when you tap the refresh button.
- **What it is:** the public web page GitHub uses to draw the contribution graph on a profile. It needs no sign-in. Private contributions show up as counts only if the person has turned on "Include private contributions on my profile" in their GitHub settings.
- **Terms:** use falls under [GitHub's Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) and its [Acceptable Use Policies](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies). The widget reads one page for one user a few times a day, which is light, ordinary use.
- **Why this one:** it's GitHub's own data and needs no token.
- **Caveat:** this is a public web page, not GitHub's official API. GitHub can change its layout at any time, and if it does, the widget may stop reading it until the code is updated. The official way to get contribution counts is the [GraphQL API's contributionsCollection](https://docs.github.com/en/graphql/reference/objects#contributionscollection), but it needs a personal access token, which a shared widget can't safely hold.

## Open-Meteo weather forecast

- **Used by:** [002 Umbrella Today](../widgets/002-umbrella-today/)
- **Address:** `https://api.open-meteo.com/v1/forecast` with the latitude and longitude of the city set in the widget's code, rounded to 2 decimals.
- **How often:** about once an hour, plus when you tap the refresh button.
- **What it is:** [Open-Meteo](https://open-meteo.com/), an open weather API that combines forecasts from national weather services. It needs no sign-in and no key.
- **Terms:** the free API is for non-commercial use only, fewer than 10,000 calls a day, 5,000 an hour and 600 a minute, with limits applied by IP address and application. See [Open-Meteo's terms](https://open-meteo.com/en/terms). The data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and must be credited, and attribution should accompany the displayed data, including a source link and the license; see [third-party notices](third-party-notices.md). The widget derives precipitation windows and summaries from the forecast. Every layout includes a tappable Open-Meteo source credit; the link opens the provider’s license page, never as an automatic request. See [Open-Meteo's licence page](https://open-meteo.com/en/licence).
- **Privacy:** the widget sends only the fixed city's coordinates, never your phone's location. Open-Meteo says its server logs can hold IP addresses and coordinates and are deleted after 90 days.
- **Why this one:** it's well known, needs no key that a shared widget would have to hide, and allows calls straight from phones.

## Open-Meteo air quality (Copernicus CAMS)

- **Used by:** [003 Air Check](../widgets/003-air-check/)
- **Address:** `https://air-quality-api.open-meteo.com/v1/air-quality` with the latitude and longitude of the city set in the widget's code, rounded to 2 decimals.
- **How often:** every 30 minutes, plus when you tap the refresh button.
- **What it is:** the [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api), built on forecasts from the [Copernicus Atmosphere Monitoring Service (CAMS)](https://atmosphere.copernicus.eu/): the European forecast at about 11 km and the global one at about 45 km. Pollen is only available in Europe during the pollen season.
- **Terms:** the same free, non-commercial terms and limits as the weather forecast above. Open-Meteo asks for credit to both the Copernicus data and Open-Meteo, including a source link and the license; see [third-party notices](third-party-notices.md). The widget derives its air-quality and pollen summaries from model forecasts. Every layout includes a tappable Open-Meteo and CAMS credit linking to the API documentation, which identifies CAMS and links the license.
- **Privacy:** the widget sends only the fixed city's coordinates, never your phone's location.
- **Why this one:** it needs no key and covers the whole world for the US Air Quality Index. These are model forecasts, not readings from a nearby sensor, so they can differ from a local monitor.

## Apple Maps link

- **Used by:** [004 Parking Meter](../widgets/004-parking-meter/)
- **Address:** `https://maps.apple.com/?ll=LATITUDE,LONGITUDE&q=Parked%20car`, built from the spot saved when you tapped Parked.
- **How often:** never by itself. The link opens only when you tap your saved spot, and then Apple Maps shows it.
- **What it is:** Apple's documented [Maps URL](https://developer.apple.com/documentation/mapkit/unified-map-urls) for opening a place in the Maps app. Nothing is fetched, and it needs no key.
- **Privacy:** the widget requests location once per Parked action (including the Park here control), without a place-name lookup. It stores the current spot and accuracy in widget state and includes the coordinates in a user-opened Apple Maps link. The host controls access and storage; see [privacy and data handling](privacy.md).

## Built-in text

- **Used by:** [021 Daily Affirmation](../widgets/021-daily-affirmation/) (64 lines), [023 Word of the Day](../widgets/023-word-of-the-day/) (139 words with definitions and example sentences), [044 Kitchen Converter](../widgets/044-kitchen-converter/) (grams per cup for 11 ingredients) and [051 Phrase of the Day](../widgets/051-phrase-of-the-day/) (101 Spanish phrases with their meanings).
- **What it is:** short text kept inside the widget's code. Nothing is fetched.
- **Where it comes from:** written for this repo, in plain words, and shared under its [MIT license](../LICENSE). The definitions are not copied from any dictionary, and no line quotes a book, song or person.
- **Kitchen Converter:** the grams per cup are typical published kitchen values for a US cup (about 237 ml), rounded. A real cup can weigh a little more or less depending on how it is filled.

## Worked out on the phone in 073 to 082

- **Used by:** [073 Mini Sudoku](../widgets/073-mini-sudoku/), [074 Make 24](../widgets/074-make-24/), [076 Holiday Countdown](../widgets/076-holiday-countdown/), [077 Week Number](../widgets/077-week-number/) and [078 Roman Date](../widgets/078-roman-date/).
- **What it is:** rules kept in the widget's code. Nothing is fetched and no location is read.
- **Mini Sudoku and Make 24:** each day's puzzle is made from the date with a fixed random seed. A solver in the code checks every sudoku for exactly one answer and every set of four numbers for at least one way to 24 before it is shown.
- **Holiday Countdown:** the 11 federal holidays in [5 U.S.C. 6103](https://www.law.cornell.edu/uscode/text/5/6103), with the observed day off moved to the Friday before a Saturday holiday or the Monday after a Sunday one, as the [Office of Personnel Management](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/) describes. Inauguration Day is left out.
- **Week Number:** ISO 8601 weeks, which start on Monday, with week 1 holding the year's first Thursday.
- **Roman Date:** standard Roman numerals with subtractive pairs (IV, IX, XL, XC, CD, CM).
- **Gift Ideas:** [081 Gift Ideas](../widgets/081-gift-ideas/) uses a `data.json` of what you tell Claude, like the widgets under "What you tell Claude" below. It ships empty.

## Public-domain scripture translations

- **Used by:** [030 Gita Verse](../widgets/030-gita-verse/) (283 verses), [031 Bible Verse](../widgets/031-bible-verse/) (366 verses) and [032 Quran Verse](../widgets/032-quran-verse/) (357 verses).
- **What it is:** verses kept inside each widget's code, one shown per day by the date. Nothing is fetched, and the widgets have no links.
- **Bhagavad Gita:** Annie Besant's translation, fourth edition (G. A. Natesan & Co., Madras, 1922). Copied from the proofread and validated transcription of that edition on [English Wikisource](https://en.wikisource.org/wiki/Index:Bhagavad_Gita_-_Annie_Besant_4th_edition.djvu), and checked against the scan of the same edition on the [Internet Archive](https://archive.org/details/bhagavadgitaorlo00besa). Public domain in the United States (published 1922), and Besant died in 1933.
- **Bible:** the World English Bible from [eBible.org](https://ebible.org/engwebp/), the edition that writes the divine name as "LORD". Its editors dedicated it to the public domain. Checked against the World English Bible on [Project Gutenberg](https://www.gutenberg.org/ebooks/8247).
- **Quran:** Marmaduke Pickthall, *The Meaning of the Glorious Koran* (1930). Copied from the [Internet Sacred Text Archive](https://archive.sacred-texts.com/isl/pick/index.htm) and checked against the Pickthall lines of [Project Gutenberg eBook #16955](https://www.gutenberg.org/ebooks/16955), which was proofread against paper copies. Works published in 1930 entered the public domain in the United States on January 1, 2026, and Pickthall died in 1936.
- **How the text was handled:** wording, spelling and punctuation are kept as each source prints them. Footnote marks are left out, the lines of a Bible poem are joined with spaces, and a stray space before question marks in the Quran transcription is taken out. When a speech runs on past the verse, the verse keeps its opening quote mark without a closing one, as the translation prints it. Only verses short enough to show whole are kept, and no commentary or headings are added.
- **Why these:** these translations are identified as public domain in the United States or dedicated to the public domain by their editors; rights in other jurisdictions may differ, so the verses can ship inside the widget with no service, key or request.

## Built-in lists in 033 to 042

- **Used by:** [034 Journal Prompt](../widgets/034-journal-prompt/) (128 prompts), [040 Daily Riddle](../widgets/040-daily-riddle/) (109 riddles), [041 Quote of the Day](../widgets/041-quote-of-the-day/) (121 quotes) and [042 Capital Quiz](../widgets/042-capital-quiz/) (193 countries).
- **What it is:** text kept inside the widget's code. Nothing is fetched.
- **Where it comes from:** the prompts are written for this repo, and the riddles are traditional folk riddles or written for this repo, all shared under its [MIT license](../LICENSE). The quotes are public domain in the United States: authors and translators who died more than 70 years ago, from works first published before 1929. The translations are by George Long, James Legge, Benjamin Jowett, Aubrey Stewart (1887 and 1889) and D. P. Chase (1847). Each quote names its author and work. See the [source editions and references](../widgets/041-quote-of-the-day/README.md#source-editions-for-seneca-and-aristotle); check local rights before redistribution. The capitals are public facts, checked as of December 2026, for the 193 member states of the United Nations, with split or disputed capitals described in neutral words.

## Built-in lists in 053 to 062

- **Used by:** [055 Chess Puzzle](../widgets/055-chess-puzzle/) (110 positions), [056 Anagram](../widgets/056-anagram/) (113 words), [057 Stretch of the Day](../widgets/057-stretch-of-the-day/) (42 stretches) and [062 Shortcut of the Day](../widgets/062-shortcut-of-the-day/) (88 shortcuts).
- **What it is:** text kept inside the widget's code. Nothing is fetched.
- **Chess positions:** made for this repo and checked move by move with the [python-chess](https://python-chess.readthedocs.io/) library. Each mate in 1 has exactly one mating move. Each mate in 2 has exactly one first move that forces mate on the next move whatever Black plays, and no mate in 1.
- **Anagram words:** everyday English words picked for this repo. Each was checked against large public word lists, plurals and verb forms included, so that its letters spell no other everyday word (a few spell rare or dialect words, such as POTATO and "pattoo"), and each day's first scramble spells no word.
- **Stretches:** common, gentle stretches described in words written for this repo. They are not medical advice.
- **Shortcuts:** taken from Apple's own lists, [Mac keyboard shortcuts](https://support.apple.com/en-us/102650) and [Learn iPad keyboard shortcuts](https://support.apple.com/en-us/102393), checked in December 2026, with what each does put in our own short words.
- **License:** all shared under this repo's [MIT license](../LICENSE).

## What you tell Claude

- **Used by:** [014 Bills Due](../widgets/014-bills-due/), [017 Big Day Countdown](../widgets/017-big-day-countdown/), [024 Sober Days](../widgets/024-sober-days/), [025 Cycle Day](../widgets/025-cycle-day/), [028 Safe to Spend](../widgets/028-safe-to-spend/), [029 Card of the Day](../widgets/029-card-of-the-day/), [047 Birthday List](../widgets/047-birthday-list/), [048 Library Due](../widgets/048-library-due/), [049 Leftovers](../widgets/049-leftovers/) and [052 Keep in Touch](../widgets/052-keep-in-touch/).
- **What it is:** your own details, like a start date, a budget or your flashcards. Claude puts them in the widget's `data.json` when you tell it in the chat.
- **Privacy:** these widgets make no web requests. The checked-in `data.json` templates omit personal values, and a filled copy should never be committed. Information entered in Claude chat is subject to the host's privacy and retention policies; see [privacy and data handling](privacy.md).

## Worked out on the phone

- **Used by:** [012 Daylight](../widgets/012-daylight/) and [013 Moon Phase](../widgets/013-moon-phase/).
- **What it is:** astronomy formulas kept in the widget's code. Nothing is fetched and no location is read.
- **Daylight:** the standard sunrise equation for the city set in `CITY` (New York by default), right to about a minute. The solstice dates add the slow shift of the equinoxes since the year 2000.
- **Moon Phase:** the moon phase formulas in Jean Meeus, *Astronomical Algorithms*, chapter 49, right to a few minutes.

## Built-in lists and formulas in 063 to 072

- **Used by:** [065 Element of the Day](../widgets/065-element-of-the-day/) (118 elements), [066 Kanji of the Day](../widgets/066-kanji-of-the-day/) (80 kanji), [067 Sketch Prompt](../widgets/067-sketch-prompt/) (105 prompts), [068 Fun Fact](../widgets/068-fun-fact/) (100 facts), [070 Morse Practice](../widgets/070-morse-practice/) (36 characters) and [071 Star of the Month](../widgets/071-star-of-the-month/) (12 constellations).
- **What it is:** text and numbers kept inside the widget's code. Nothing is fetched and no location is read.
- **Where it comes from:** the prompts, facts and element notes are written for this repo in plain words and shared under its [MIT license](../LICENSE). Element names, symbols, numbers, families and states, the kanji and their readings and meanings, Morse code and star positions are public facts. The kanji are the 80 taught in first grade in Japan, with their main on and kun readings. Morse code follows ITU-R M.1677.
- **Star of the Month:** the evening's position uses the standard sidereal time and altitude and azimuth formulas for the city in `CITY` (New York by default), at 9 PM local time. Star positions are rounded and the figures are drawn for recognition, not for navigation.
- **Tea Timer:** the steep times and water temperatures are common guidance, and taste differs.

## Worked out on the phone and told to Claude in 083 to 091

- **No outside source:** none of these widgets makes a web request. [083 Month Calendar](../widgets/083-month-calendar/), [085 Sleep Log](../widgets/085-sleep-log/) and [087 Trash Day](../widgets/087-trash-day/) work from the date, your taps and the schedule in the code. [084 Sticky Note](../widgets/084-sticky-note/), [086 Fuel Log](../widgets/086-fuel-log/) and [088 Together Since](../widgets/088-together-since/) use what you tell Claude, kept in their `data.json`, which ships empty.
- **Prayer Times:** [089 Prayer Times](../widgets/089-prayer-times/) uses the Islamic Society of North America (ISNA) method: Fajr and Isha at 15 degrees below the horizon, the standard Asr shadow, Maghrib at sunset, with the sun's position from the standard low-precision formulas. For New York on December 19, 2026, it gives 5:54, 7:15, 11:54, 2:14, 4:31 and 5:54; [IslamicFinder's ISNA times for New York City](https://www.islamicfinder.org/world/united-states/5128581/new-york-city-prayer-times/) that day are 5:54, 7:15, 11:54, 2:13, 4:32 and 5:53, so every time agrees within a minute. Mosques often add a few minutes of caution.
- **Shabbat Times:** [090 Shabbat Times](../widgets/090-shabbat-times/) lights candles 18 minutes before sunset and gives Havdalah when the sun is 8.5 degrees below the horizon. For New York it matches [Hebcal's 2026 calendar for New York City](https://www.hebcal.com/shabbat/browse/united-states-new-york) to the minute on all seven Fridays and Saturdays checked (January 2, January 30, June 5, June 26, December 4, December 18 and December 25, 2026, with the Saturday after each).
- **Hijri Date:** [091 Hijri Date](../widgets/091-hijri-date/) uses the tabular Islamic calendar counted from the civil epoch (July 16, 622), with 11 leap years in each 30-year cycle. It gives the same dates as the `islamic-civil` calendar built into iOS and other systems. Calendars set by moon sighting, or by a country's own rules such as Umm al-Qura, can be a day or two apart: on December 19, 2026, the tabular date is 9 Rajab 1448, while IslamicFinder shows 10 Rajab.

## Built-in lists and tables in 092 to 101

- **No live outside requests:** none of these widgets makes a web request. [098 Tic-Tac-Toe](../widgets/098-tic-tac-toe/) and [099 Memory Match](../widgets/099-memory-match/) are games with no content. The others keep their content in the widget's code. Original descriptions are shared under the repository’s [MIT license](../LICENSE); the Nepali Date table incorporates separately licensed data. See [third-party notices](third-party-notices.md).
- **Nepali Date:** [092 Nepali Date](../widgets/092-nepali-date/) holds a table of Bikram Sambat month lengths for BS 2075 to 2095 (April 2018 to April 2039), counted from 1 Baisakh 2080 = April 14, 2023. Years 2075 to 2090 follow the open-source [medic/bikram-sambat](https://github.com/medic/bikram-sambat) data and 2091 to 2095 follow [npdatetime](https://docs.rs/crate/npdatetime/0.2.4/source/data/calendar_bs.csv). New Year's days for 2078, 2080 to 2083, 2091, 2093 and 2096, every month start of 2083, and December 19, 2026 (4 Poush 2083) were checked against [Hamro Patro](https://www.hamropatro.com/calendar) and the [Rat32 Nepali calendar](https://nepalicalendar.rat32.com/). Nepal publishes each official calendar about a year ahead, so month lengths after 2083 are projections that can shift by a day. Outside the table the widget says "Out of range".
- **Color of the Day:** [093 Color of the Day](../widgets/093-color-of-the-day/) has 140 colors with names written for this repo, not taken from any commercial color system. The palette is worked out on the phone: the complement, two neighbors 30 degrees around the color wheel, and mixes with 35% white and 35% black.
- **Seasonal Produce:** [094 Seasonal Produce](../widgets/094-seasonal-produce/) has a month-by-month table of 44 crops for the US Northeast, kept to items these sources broadly agree on: the [Penn State Extension harvest calendar](https://extension.psu.edu/harvest-calendar), the [Maine Federation of Farmers' Markets](https://mainefarmersmarkets.org/shoppers/whats-in-season/), [GrowNYC](https://grownyc.org/whats-available) and [SEMAP](https://semaponline.org/buy-local-food/whats-season), which also name the crops sold from storage in winter. Harvests move by a few weeks from year to year and from Maine to Pennsylvania.
- **Recipe Idea:** [095 Recipe Idea](../widgets/095-recipe-idea/) has 65 recipes written for this repo. Steps give safe inside temperatures for meat and fish (165°F / 74°C for poultry, 160°F / 71°C for ground meat, 145°F / 63°C for pork and fish) and there are no raw-egg dishes. No nutrition or health claims.
- **Guitar Chord:** [096 Guitar Chord](../widgets/096-guitar-chord/) has 47 chords in standard tuning. Every shape was checked by a script that works out the note on each string and compares it with the chord's notes, and the common shapes were also compared with public chord charts ([tmbw.net](https://tmbw.net/wiki/Guitar_Chords), [Mike Tyka's chord chart](https://miketyka.com/guitar/chordshp.htm)). The open C7 is the usual x32310 shape, which leaves out the fifth (G); the widget says so.
- **Code Kata:** [097 Code Kata](../widgets/097-code-kata/) has 66 small challenges written for this repo. Classic ideas like FizzBuzz are public; the wording and examples are new, and every example was checked against a reference solution.
- **Bird of the Day:** [100 Bird of the Day](../widgets/100-bird-of-the-day/) has 69 common North American birds. Names, scientific names, sizes, field marks, ranges and calls were checked against the Audubon online field guide (for example [American Robin](https://www.audubon.org/field-guide/bird/american-robin)), with sizes cross-checked on [All About Birds](https://www.allaboutbirds.org/), and names follow the American Ornithological Society's checklist as of December 2026. All facts are in our own words.
- **Knot of the Day:** [101 Knot of the Day](../widgets/101-knot-of-the-day/) has 21 knots, each with what it's for, tying steps and where it can slip or jam, checked against each knot's Wikipedia article (for example [Bowline](https://en.wikipedia.org/wiki/Bowline)). It isn't climbing, rescue or life-safety instruction.
