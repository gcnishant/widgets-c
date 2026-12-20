# 061 Sticker Chart

A chore chart for a child. Tap a chore when it's done today and it gets a gold star. The stars add up toward a treat, and the chart starts fresh each Monday.

- **Small:** the stars this week and a Done button for the next chore.
- **Medium:** today's four chores as star buttons.
- **Large:** the whole week as a chart, and the bar toward the treat.
- **Extra large and iPad:** adds last week, chore by chore.
- **Lock Screen:** the stars this week toward the goal.

The child's name, chores, goal and treat are placeholders: `KID` is Sam, the chores are make bed, brush teeth, tidy toys and clothes away, the goal is 20 stars and the treat is a movie night. Set them at the top of `widget.js`, or ask Claude to change them when you paste the code.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Sticker Chart code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. The widget keeps the stars of the last 3 weeks. The code uses privacy flags for sensitive display values; review Lock Screen access settings and verify visibility on your device before using real data.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
