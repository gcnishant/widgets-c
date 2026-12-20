# Contributing

Contributions that fix bugs, improve reliability or accessibility, add useful widgets, or clarify documentation are welcome.

## Before changing code

Check existing issues and widget folders so contributions do not duplicate work. Keep changes focused and start a branch from current `main`; use a descriptive branch name and commit message. Do not commit generated previews, local configuration, real account data, secrets or personalized widget feeds. Use GitHub's noreply commit email.

## Widget changes

- Preserve the widget's documented behavior and supported layouts unless the change explicitly alters them.
- Use the existing folder structure: `widgets/NNN-name/`, with `README.md`, `widget.js`, `widget.json` and `screenshots/`. Optional feed and look files should follow existing examples.
- Add or update the gallery row for a new widget. Document permissions, installation instructions, data sources and known limitations.
- Default to no external network, location or connected apps. If a new host or other permission is needed, explain why and keep it as narrow as possible. Changes to `.github/widget-checks.json` merit separate review.
- Use original content or properly licensed and attributed sources. Keep required notices with any redistributed material; identify the source and relevant terms.
- Screenshots must show synthetic data, omit identifiable details in their pixels, and have private metadata removed.

## Verification

Use Python 3 and Node 24; install Exiftool and gitleaks for the complete static checks.

```sh
python3 .github/scripts/check_widgets.py --require-tools --commits origin/main..HEAD
python3 .github/scripts/test_check_widgets.py --require-tools
TZ=America/New_York node --test .github/scripts/test_*.js
TZ=Asia/Kathmandu node --test .github/scripts/test_*.js
gitleaks dir . --redact --ignore-gitleaks-allow
gitleaks git . --redact --ignore-gitleaks-allow --log-opts="origin/main..HEAD"
```

See [automatic checks](docs/checks.md) for the runtime contract and limitations. Add a regression test when fixing incorrect behavior, and report what was actually tested on a physical device versus the offline runtime. Never claim a layout was tested on hardware when it was only tested in the mock.

## Pull requests

Describe the problem, what changed, the affected widgets and the verification performed. Explicitly identify any changed permissions, data sources, licenses, screenshots or untested behavior. Keep unrelated changes for a separate PR. CI must pass before merging, and unresolved limitations should be called out in the review.

Ordinary installation and behavior questions can be raised in [issues](https://github.com/gcnishant/widgets-c/issues) without including personal data. Do not publish a vulnerability or suspected secret in an issue; use the repository's Security tab or a private channel.
