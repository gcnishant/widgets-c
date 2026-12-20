# 095 Recipe Idea

One simple meal idea a day, with how long it takes, how many it serves, the ingredients and short steps.

- **Small:** today's dish and about how long it takes, with a leaf if it is vegetarian. Another gives a new idea, and the round arrow goes back to today's.
- **Medium:** a timer ring with the minutes, the dish name and its ingredients. Buttons for another idea and back to today's idea.
- **Large:** the timer ring, how many it serves, the dish name, the ingredients with amounts and the numbered steps. Buttons for another idea and back to today's idea.
- **Extra large and iPad:** everything in large, with the meal type, a "Vegetarian" label, larger steps, a preview of tomorrow's idea, and Another idea and Today's idea buttons.

The widget holds 65 recipes written for it: breakfasts, lunches and dinners, 46 of them vegetarian, using everyday ingredients. It picks a new idea each day at midnight, and Another idea goes through all 65 before any repeat. Meat and fish steps give safe inside temperatures (chicken and turkey 165°F / 74°C, ground beef and sausage 160°F / 71°C, pork, steak and fish 145°F / 63°C), and every egg is cooked until set. Oven temperatures are in °F and °C.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Recipe Idea code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It only remembers how many times you tapped Another idea today in each widget size, and starts fresh each day.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
