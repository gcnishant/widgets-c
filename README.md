# widgets-c

A gallery of Home Screen widgets for the Claude app. C is the Roman numeral for 100, and the goal is 100 widgets.

Each widget is a small piece of code that runs inside the Claude app on iPhone or iPad (iOS 26.4 or later) and shows up on your Home Screen or Lock Screen. You don't install anything from this repo directly. You ask Claude to build the widget for you from the code here, and Claude makes your own copy.

## Gallery

| # | Widget | What it solves | Screenshot |
|---|--------|----------------|------------|
| 001 | [Coding Streak](widgets/001-coding-streak/) | Shows how many days in a row you've coded, read from your public GitHub contribution calendar, with a commit-style grid of past weeks. | _coming soon_ |
| 002 | [Umbrella Today](widgets/002-umbrella-today/) | A plain yes or no on whether you need an umbrella today in your city, with the hour rain or snow starts. | _coming soon_ |
| 003 | [Air Check](widgets/003-air-check/) | A calm green, amber or red signal for the air and the pollen in your city, in words first. | _coming soon_ |
| 004 | [Parking Meter](widgets/004-parking-meter/) | Tap Parked to save the time and your spot, then watch a live countdown to the meter limit. | _coming soon_ |
| 005 | [Running Low](widgets/005-running-low/) | Tap a kitchen staple when it runs low, and the widget keeps your buy list. | _coming soon_ |
| 006 | [Last Time](widgets/006-last-time/) | How many days since you last did a few recurring things, with an amber warning when one is overdue. | _coming soon_ |
| 007 | [Bit Flip](widgets/007-bit-flip/) | A binary puzzle: flip switches to make the target number, with harder rounds as you go. | _coming soon_ |
| 008 | [Tiny Pet](widgets/008-tiny-pet/) | A small creature you feed and play with by tapping, and it gets grumpy if you forget it. | _coming soon_ |
| 009 | [Team Clocks](widgets/009-team-clocks/) | The time in a few cities, who is at work now, and the next overlap in working hours, in your own time. | _coming soon_ |
| 010 | [Did I Take It](widgets/010-did-i-take-it/) | One tap logs today's daily pill, with Taken or Not yet at a glance and a week of history. | _coming soon_ |
| 021 | [Daily Affirmation](widgets/021-daily-affirmation/) | One short, kind line a day from a built-in list, with Another if today's doesn't fit. | _coming soon_ |
| 022 | [Fast Timer](widgets/022-fast-timer/) | Tap to start a fast and watch the live time and a ring fill toward 16 hours, with your last 7 fasts. | _coming soon_ |
| 023 | [Word of the Day](widgets/023-word-of-the-day/) | A new word each day from a built-in list, with a plain definition and an example sentence. | _coming soon_ |
| 024 | [Sober Days](widgets/024-sober-days/) | A discreet day counter from a start date you give Claude, with the next milestone and the money saved. | _coming soon_ |
| 025 | [Cycle Day](widgets/025-cycle-day/) | A discreet cycle day and about how many days to the next start, from dates you give Claude, kept on your phone. | _coming soon_ |
| 026 | [Time Left](widgets/026-time-left/) | How much of today, this week, this month and this year has passed, with the time left for each. | _coming soon_ |
| 027 | [Last Feed](widgets/027-last-feed/) | One tap logs a baby's feed as left, right or bottle, with a live time since the last one. | _coming soon_ |
| 028 | [Safe to Spend](widgets/028-safe-to-spend/) | What's left of this week's budget and per day, from amounts you tell Claude, with no bank link. | _coming soon_ |
| 029 | [Card of the Day](widgets/029-card-of-the-day/) | A flashcard a day from cards you give Claude: flip it, then Got it or Again. | _coming soon_ |

## How to get one

1. Open the widget's folder and copy the request in its README.
2. Paste it into Claude in the Claude app, along with the widget's code, and fill in anything it asks for (like your username or your city).
3. Add the widget to your Home Screen.

The full steps are in [docs/install.md](docs/install.md). Every outside service a widget talks to is listed, with its terms, in [docs/data-sources.md](docs/data-sources.md).

## Private first

These widgets ask for as little as they can. None of them signs in or holds a key. Widgets that need a city use one you set in the code, not your phone's location, so only that city's coordinates ever leave your phone. Parking Meter is the one widget that reads your location, once when you tap Parked, and it keeps the spot on your phone.

## Repo layout

```
widgets-c/
  README.md            this gallery
  LICENSE              MIT
  docs/
    install.md         how to get a widget onto your Home Screen
    data-sources.md    every outside source used, its terms and why it was picked
  widgets/
    001-coding-streak/
      README.md        what it does, the request to paste, permissions, sources
      widget.js        the widget's code
      widget.json      the widget's settings and look
      screenshots/
```

## License

MIT. See [LICENSE](LICENSE).
