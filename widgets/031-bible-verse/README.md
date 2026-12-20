# 031 Bible Verse

One Bible verse each day, in the World English Bible, a public-domain modern English translation, with its book, chapter and verse. All 366 verses live inside the widget, so it makes no web requests. It changes at midnight.

- **Small:** a short verse in full with its reference. For a longer verse, the chapter and verse number large, with the book's name and "Chapter 3, verse 5" under it.
- **Medium:** the reference and the whole verse, with Next to read ahead and a button back to today's verse.
- **Large:** the reference and the whole verse beside a thin rule that fills as the year's verses go by, the translation's name, and Next verse.
- **Extra large and iPad:** adds the verses of the days before, as many as fit whole.

The verses follow the date: the first day of the year shows the first verse, the second day the second, and so on, with one for every day of a leap year. Next only reads ahead, and the widget goes back to today's verse the next day.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Bible Verse code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Translation and sources

- **Text:** the World English Bible, as published on eBible.org (the `engwebp` edition, which writes the divine name as "LORD"). Its editors dedicated it to the public domain. “World English Bible” identifies the translation and is a trademark; modified wording should not be presented as the World English Bible. See [the publisher’s copyright and trademark notice](https://ebible.org/engwebp/copyright.htm).
- **Copied from:** eBible.org's own chapter pages, word for word, with its curly quotes and punctuation. Footnote marks are left out, and the lines of a poem are joined with spaces.
- **Checked against:** the World English Bible on Project Gutenberg (eBook #8247, Proverbs). The first 25 Proverbs verses were read side by side and matched. The only differences come from the editions: the 2005 Gutenberg copy writes "Yahweh" where today's edition writes "LORD".
- **Which verses:** 366 short, well-known verses that stand on their own, most from Psalms (136) and Proverbs (127), with others from Matthew, John, Romans, Isaiah, Lamentations, Galatians and other letters. Each one is 105 characters or fewer so that it shows whole. No commentary is added.

Full details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code, with all 366 verses in it.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
