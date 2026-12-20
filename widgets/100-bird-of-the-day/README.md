# 100 Bird of the Day

A common North American bird each day, with how to spot it, where and when to look, what it sounds like, and its size on a simple ruler.

- **Small:** the bird's name and length, a size bar, a Next button and a button to jump back to today's bird.
- **Medium:** the name, length and scientific name, and a ruler that places the bird between a sparrow, a robin, a crow and a goose, with Previous, Today and Next buttons.
- **Large:** everything in medium plus how to spot it, where and when it lives, and its song or call.
- **Extra large and iPad:** everything in large plus the birds coming up on the next four days.

The widget picks one bird a day from a built-in list of 69 widespread North American species you could see in a backyard, park, field or on the shore, and goes through all of them before any repeats. The facts were checked against the Audubon and Cornell Lab online guides and written in plain words, with current names as of late 2026. There are no pictures: the ruler shows each bird's length on a scale from sparrow to goose, in inches or centimeters to match your phone's settings.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Bird of the Day code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It only remembers which bird you have stepped to today, and goes back to today's bird at midnight.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
