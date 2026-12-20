# 030 Gita Verse

One verse of the Bhagavad Gita each day, in Annie Besant's public-domain translation (fourth edition, 1922), with its discourse and verse number. All 283 verses live inside the widget, so it makes no web requests. It changes at midnight.

- **Small:** a short verse in full with its reference. For a longer verse, the discourse and verse number large, with "Bhagavad Gita" and "Discourse 2, verse 47" under it.
- **Medium:** the reference and the whole verse, with Next to read ahead and a button back to today's verse.
- **Large:** the reference and the whole verse beside a thin rule that fills as the year's verses go by, the translation's name, and Next verse.
- **Extra large and iPad:** adds the verses of the days before, as many as fit whole.

The verses follow the date: the first day of the year shows the first verse, the second day the second, and so on. There are 283 verses, so from day 284 the list starts again from the top. Next only reads ahead, and the widget goes back to today's verse the next day.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Gita Verse code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Translation and sources

- **Text:** *The Bhagavad-Gita, or The Lord's Song*, translated by Annie Besant, fourth edition (G. A. Natesan & Co., Madras, October 1922). Published in 1922, it is in the public domain in the United States, and Besant died in 1933, so it is also out of copyright in countries that count 70 years after the author's death.
- **Copied from:** the proofread and validated transcription of that edition on English Wikisource ("Bhagavad Gita - Annie Besant 4th edition"), page by page. Wording, spelling, accents such as Pârtha and Kuntî, and punctuation are kept as printed. Footnote marks are left out.
- **Checked against:** the scan of the same 1922 edition on the Internet Archive (`bhagavadgitaorlo00besa`). About 55 verses from Discourses 2 and 3 were read side by side and matched word for word.
- **Which verses:** 283 verses from Discourses 2 to 18, in their order, kept to those of 150 characters or fewer so that each one shows whole. Discourse 1, which sets the scene of the battle, is left out. Nothing is added: no commentary and no headings of our own.

Full details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code, with all 283 verses in it.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
