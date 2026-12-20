# 041 Quote of the Day

One quote a day from authors whose words are in the public domain, with who said it and where. It changes at midnight.

- **Small:** the quote, the author's name and Another.
- **Medium:** the quote in large type, the author and Another.
- **Large:** adds the date and the work the quote comes from, with the translator for a translation.
- **Extra large and iPad:** adds the quotes of the days before.

Another walks through every quote before one comes back, and the widget goes back to the day's quote at midnight.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Quote of the Day code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The widget remembers only which quote you are viewing and makes no web requests. See [Quotes](#quotes) for where the words come from.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Quotes

All 121 quotes are from works published before 1929 and authors or translators who died more than 70 years ago. The translations used here are George Long (Marcus Aurelius), James Legge (Confucius), Benjamin Jowett (Plato), Aubrey Stewart (Seneca) and D. P. Chase (Aristotle). These editions are public domain in the United States and were selected to avoid more recent translation rights in jurisdictions with life-plus-70-year terms. Copyright rules differ by jurisdiction; verify local rights before further redistribution. The repository's MIT license does not license third-party texts.

### Source editions for Seneca and Aristotle

- Seneca, translated by Aubrey Stewart (1844–1918): [*Minor Dialogues* (1889)](https://www.gutenberg.org/ebooks/64576), *On the Shortness of Life*, sections II and IX, and *On Anger*, book II, section XXIX. [*On Benefits* (1887)](https://www.gutenberg.org/ebooks/3794), book IV, section XIII and book VI, section XLI. See the [UC Berkeley library catalogue](https://digicoll.lib.berkeley.edu/record/205910) for the translator's dates.
- Aristotle, translated by D. P. Chase (1820–1902): [*Nicomachean Ethics* (1847; later reprint)](https://www.gutenberg.org/ebooks/8438), book I, chapter 7. See [Dictionary of National Biography](https://en.wikisource.org/wiki/Dictionary_of_National_Biography,_1912_supplement/Chase,_Drummond_Percy) for the translator's dates and publication.

The six entries are short excerpts of those historical translations, with capitalization and terminal punctuation normalized when a clause is taken from a longer sentence. Each quote carries the author and work; the larger layouts show the translator and the section where available.

## Files

- `widget.js`: the widget's code, with all 121 quotes in it, each with its author and work.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
