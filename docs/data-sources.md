# Data sources

Every outside source a widget reads, what its terms are, and why it was picked. A widget that's shared publicly can't safely hold an API key or token, so these widgets only use sources that work without one.

## GitHub contribution calendar

- **Used by:** [001 Coding Streak](../widgets/001-coding-streak/)
- **Address:** `https://github.com/users/USERNAME/contributions`
- **How often:** about every 4 hours, plus when you tap the refresh button.
- **What it is:** the public web page GitHub uses to draw the contribution graph on a profile. It needs no sign-in. Private contributions show up as counts only if the person has turned on "Include private contributions on my profile" in their GitHub settings.
- **Terms:** use falls under [GitHub's Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) and its [Acceptable Use Policies](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies). The widget reads one page for one user a few times a day, which is light, ordinary use.
- **Why this one:** it's GitHub's own data and needs no token.
- **Caveat:** this is a public web page, not GitHub's official API. GitHub can change its layout at any time, and if it does, the widget may stop reading it until the code is updated. The official way to get contribution counts is the [GraphQL API's contributionsCollection](https://docs.github.com/en/graphql/reference/objects#contributionscollection), but it needs a personal access token, which a shared widget can't safely hold.
