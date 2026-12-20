# 092 Nepali Date

Today's date in the Bikram Sambat calendar used in Nepal, with the matching Gregorian date.

- **Small:** a crimson block with today's BS day in Devanagari digits, the month in Devanagari with the year, then the date in Latin letters (like "4 Poush 2083") and the weekday with the Gregorian date.
- **Medium:** the month and year in Devanagari, the weekday and BS date in Latin letters, the Gregorian date, how many days are left in the BS month, and how many days until the BS new year.
- **Large:** everything in medium, plus the whole BS month as a grid from Sunday, with today on a crimson block and the Gregorian day beside each BS day.
- **Extra large and iPad:** everything in large, plus the BS year as dots (one row for each month, the days gone filled in) and the Gregorian date of the next BS new year. On iPad the date and the year sit on the left and the month grid on the right.
- **Lock Screen:** above the time, the BS date in one line. Below the time, the wide one shows the date in Devanagari, the date in Latin letters, and the weekday with the Gregorian date; the small round one shows the month and the day.

The widget goes by your own phone's date and time zone, and turns to the new day at midnight. BS month lengths follow no fixed rule, so the code holds a published table for BS 2075 to 2095 (April 2018 to April 2039) and counts from one known date: 1 Baisakh 2080 is 14 April 2023. The table was checked against published Nepali calendars; years after 2083 are the usual projected lengths, since Nepal publishes each official calendar about a year ahead. Outside the table it shows "Out of range" instead of a wrong date.

## Data and licensing

The month-length table incorporates data from [medic/bikram-sambat](https://github.com/medic/bikram-sambat) (BS 2075–2090, [Apache-2.0](../../docs/licenses/bikram-sambat-Apache-2.0.txt)) and [npdatetime v0.2.4](https://github.com/4mritGiri/npdatetime/tree/v0.2.4) (BS 2091–2095, [MIT](../../docs/licenses/npdatetime-MIT.txt)). The values were extracted and reformatted as a JavaScript table. The standalone [widget.js](widget.js) contains the complete applicable license texts (including the repository’s MIT license) in its final comment. Keep the comment and source notices intact when copying or redistributing it. See [third-party notices](../../docs/third-party-notices.md).

## Get it

Paste this into Claude in the Claude app, followed by the full contents of [widget.js](widget.js), including its final license comment:

> Make me a Home Screen widget from the Nepali Date code below. Keep the code and all source and license comments as they are.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It saves no widget state: it works out the date fresh each time from the phone's clock.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
