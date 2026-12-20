# 056 Anagram

A scrambled everyday word each day on letter tiles, with a hint of its kind and how many letters it has. Shuffle mixes the tiles again. Reveal turns the tiles gold to spell the word, and it covers itself again at midnight.

- **Small:** the letters on one rack, with Reveal.
- **Medium:** the letters as tiles, with Reveal and Shuffle.
- **Large:** adds the last two words.
- **Extra large and iPad:** adds the words of the last week.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Anagram code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The 113 words are built into the widget.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
