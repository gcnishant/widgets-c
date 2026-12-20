# 032 Quran Verse

One verse of the Quran each day, in Marmaduke Pickthall's public-domain translation, *The Meaning of the Glorious Koran* (1930), with its surah and verse number. All 357 verses live inside the widget, so it makes no web requests. It changes at midnight.

- **Small:** a short verse in full with its reference. For a longer verse, the surah and verse number large, with "The Quran" and "Surah 93, verse 3" under it.
- **Medium:** the reference and the whole verse, with Next to read ahead and a button back to today's verse.
- **Large:** the reference and the whole verse beside a thin rule that fills as the year's verses go by, the translation's name, and Next verse.
- **Extra large and iPad:** adds the verses of the days before, as many as fit whole.

The verses follow the date and read in order: Al-Fatihah first, then surahs 84 to 114, so each short surah is read whole over a few days. There are 357 verses, so from day 358 the list starts again from the top. Next only reads ahead, and the widget goes back to today's verse the next day.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Quran Verse code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Translation and sources

- **Text:** Marmaduke Pickthall, *The Meaning of the Glorious Koran* (1930), an English rendering of the meaning of the Quran. Works published in 1930 entered the public domain in the United States on January 1, 2026, and Pickthall died in 1936, so it is also out of copyright in countries that count 70 years after the author's death.
- **Copied from:** the Internet Sacred Text Archive's long-standing transcription (sacred-texts.com, `isl/pick`), surah by surah, word for word. Three changes: a stray space before question marks in that transcription is taken out, 103:2 gets back the word "in" ("Lo! man is in a state of loss"), and 114:6 gets its closing full stop.
- **Checked against:** the Pickthall lines of Project Gutenberg's *Three translations of the Koran side by side* (eBook #16955), which was proofread against paper copies. Al-Fatihah and surahs 99 to 114 were read side by side. They matched apart from 114:6, whose closing full stop the transcription drops. That stop and the "in" of 103:2 were also checked against a scan of the 1930 printing.
- **Which verses:** Al-Fatihah (1:1 to 1:7) and surahs 84 to 114, whole and in order, except 98:5 and 98:8, which are too long to show whole in the widget. No commentary is added.

Full details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code, with all 357 verses in it.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
