# 042 Capital Quiz

A country a day, with a tap to reveal its capital and a score for the week.

- **Small:** the country, and an eye button that shows the capital.
- **Medium:** the country in large type, with Reveal and the capital.
- **Large:** adds Knew it and Missed it, the week's score, and yesterday's country with its capital.
- **Extra large and iPad:** adds the countries and capitals of the last 7 days.

The list is the 193 member states of the United Nations, one per day, with no repeat for 193 days. The capital covers itself again at midnight. You give one answer a day, and can change it that day.

Where a country names more than one capital, or where its capital is disputed, the answer says so in a few neutral words, for example Bolivia: "Sucre (constitutional), La Paz (government)". Equatorial Guinea shows Ciudad de la Paz, which replaced Malabo in January 2026. The capitals were checked as of December 2026.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Capital Quiz code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests and has no links.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

Your answers are kept in widget state for 14 days. The checked-in widget code makes no web requests. No flags or emblems are drawn.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code, with all 193 countries and capitals in it.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
