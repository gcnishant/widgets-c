# 097 Code Kata

A small coding challenge every day, with an example to test your answer and a hint you can reveal.

- **Small:** the kata's title and whether it is Easy or Medium, with a button for the next kata.
- **Medium:** the title and difficulty, plus the example input and output in monospaced type. Buttons for the next kata, the hint and the previous kata. The hint shows in place of the example.
- **Large:** the full challenge, the example, the hint line (hidden until you tap Hint), and Previous, Hint, Today and Next buttons.
- **Extra large and iPad:** everything in large, plus the katas coming up over the next few days.

The widget has a built-in list of 66 katas written for it, each with a title, a difficulty, a one or two sentence challenge that works in any language, one example and a short hint. Classic ideas like FizzBuzz, balanced brackets and two sum are in there, all in fresh wording. Every example was checked by running a reference solution on its input and comparing the result with the output shown.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Code Kata code below. Keep the code as it is.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

## Permissions

- **Websites:** none. The widget makes no web requests.
- **Location:** not used.
- **Accounts or keys:** none.

## Privacy

The checked-in widget code makes no web requests. It only remembers which kata you are looking at today and which hints you opened today, and both reset the next day.

See [privacy and data handling](../../docs/privacy.md) for host-app behavior.

## Files

- `widget.js`: the widget's code.
- `widget.json`: the widget's name, look and settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
