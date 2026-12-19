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
- **Terms:** the free API is for non-commercial use only, up to 10,000 calls a day, 5,000 an hour and 600 a minute, counted per IP address, so each phone has its own allowance. See [Open-Meteo's terms](https://open-meteo.com/en/terms). The data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and must be credited, so the widget shows "Weather by Open-Meteo". See [Open-Meteo's licence page](https://open-meteo.com/en/licence).
- **Privacy:** the widget sends only the fixed city's coordinates, never your phone's location. Open-Meteo says its server logs can hold IP addresses and coordinates and are deleted after 90 days.
- **Why this one:** it's well known, needs no key that a shared widget would have to hide, and allows calls straight from phones.

## Open-Meteo air quality (Copernicus CAMS)

- **Used by:** [003 Air Check](../widgets/003-air-check/)
- **Address:** `https://air-quality-api.open-meteo.com/v1/air-quality` with the latitude and longitude of the city set in the widget's code, rounded to 2 decimals.
- **How often:** every 30 minutes, plus when you tap the refresh button.
- **What it is:** the [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api), built on forecasts from the [Copernicus Atmosphere Monitoring Service (CAMS)](https://atmosphere.copernicus.eu/): the European forecast at about 11 km and the global one at about 45 km. Pollen is only available in Europe during the pollen season.
- **Terms:** the same free, non-commercial terms and limits as the weather forecast above. Open-Meteo asks for credit to both the Copernicus data and Open-Meteo, so the widget shows "Air data by Open-Meteo, Copernicus CAMS".
- **Privacy:** the widget sends only the fixed city's coordinates, never your phone's location.
- **Why this one:** it needs no key and covers the whole world for the US Air Quality Index. These are model forecasts, not readings from a nearby sensor, so they can differ from a local monitor.

## Apple Maps link

- **Used by:** [004 Parking Meter](../widgets/004-parking-meter/)
- **Address:** `https://maps.apple.com/?ll=LATITUDE,LONGITUDE&q=Parked%20car`, built from the spot saved when you tapped Parked.
- **How often:** never by itself. The link opens only when you tap your saved spot, and then Apple Maps shows it.
- **What it is:** Apple's documented [Maps URL](https://developer.apple.com/documentation/mapkit/unified-map-urls) for opening a place in the Maps app. Nothing is fetched, and it needs no key.
- **Privacy:** the widget reads your location once, when you tap Parked, and keeps it on your phone. It doesn't look up a street name, so no service sees the spot until you tap it to open Maps.

## Built-in text

- **Used by:** [021 Daily Affirmation](../widgets/021-daily-affirmation/) (64 lines) and [023 Word of the Day](../widgets/023-word-of-the-day/) (139 words with definitions and example sentences).
- **What it is:** short text kept inside the widget's code. Nothing is fetched.
- **Where it comes from:** written for this repo, in plain words, and shared under its [MIT license](../LICENSE). The definitions are not copied from any dictionary, and no line quotes a book, song or person.

## What you tell Claude

- **Used by:** [014 Bills Due](../widgets/014-bills-due/), [017 Big Day Countdown](../widgets/017-big-day-countdown/), [024 Sober Days](../widgets/024-sober-days/), [025 Cycle Day](../widgets/025-cycle-day/), [028 Safe to Spend](../widgets/028-safe-to-spend/) and [029 Card of the Day](../widgets/029-card-of-the-day/).
- **What it is:** your own details, like a start date, a budget or your flashcards. Claude puts them in the widget's `data.json` when you tell it in the chat.
- **Privacy:** these widgets make no web requests. The `data.json` in this repo is empty, and a filled copy should never be committed.

## Worked out on the phone

- **Used by:** [012 Daylight](../widgets/012-daylight/) and [013 Moon Phase](../widgets/013-moon-phase/).
- **What it is:** astronomy formulas kept in the widget's code. Nothing is fetched and no location is read.
- **Daylight:** the standard sunrise equation for the city set in `CITY` (New York by default), right to about a minute. The solstice dates add the slow shift of the equinoxes since the year 2000.
- **Moon Phase:** the moon phase formulas in Jean Meeus, *Astronomical Algorithms*, chapter 49, right to a few minutes.
