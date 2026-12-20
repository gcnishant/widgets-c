# 001 Coding Streak

Shows your consecutive days of GitHub contribution activity, read from your contribution calendar, so you don't have to log anything by hand. GitHub counts more than commits; the name is a shorthand for contribution activity.

- **Small:** your streak in days, today's state and this week as a row of dots.
- **Medium:** the streak beside a grid of the last 7 weeks, with your best streak.
- **Large and extra large:** the streak, a grid of the last 15 to 20 weeks, this week day by day, and stats (days this week, best streak, contributions in the last year).
- **Lock Screen:** the streak with a flame that fills once you've coded today.

A day counts if GitHub shows at least one contribution for it. The streak stays alive until the end of today, so "None yet today" means there's still time. The calendar's color intensity shows activity but is not an exact number; missing exact counts are shown as unavailable, and missing calendar days make streaks lower bounds (marked ≥). The annual total comes from GitHub's reported total, not a sum of color levels. Calendar data older than 24 hours or belonging to a different username requires a refresh. Dates after the day the calendar was fetched are not treated as observed activity.

## Get it

Paste this into Claude in the Claude app, followed by the contents of [widget.js](widget.js):

> Make me a Home Screen widget from the Coding Streak code below. It shows how many days in a row I've coded, read from my GitHub contribution calendar. Use my GitHub username, which is ______, in place of your-github-username.

Then follow [docs/install.md](../../docs/install.md) to add it to your Home Screen.

If you want private work to count, turn on "Include private contributions on my profile" in your GitHub profile settings. Only counts show, never repo names.

## Permissions

- **Websites:** reads one public page on github.com (your contribution calendar).
- **Location:** not used.
- **Accounts or keys:** none. It doesn't sign in to GitHub.

## Data source

The public contribution calendar at `https://github.com/users/USERNAME/contributions`, read about every 4 hours and when you tap refresh. It's a public web page rather than GitHub's official API, so a change on GitHub's side could break it. Details are in [docs/data-sources.md](../../docs/data-sources.md).

## Files

- `widget.js`: the widget's code. Set `USER` to your GitHub username.
- `widget.json`: the widget's name, look and refresh settings.
- `screenshots/`: `small.png` and `medium.png`, pictures of the small and medium sizes.
