# Automatic checks

Every pull request and every push to `main` runs [`.github/workflows/checks.yml`](../.github/workflows/checks.yml) on GitHub. It takes under a minute and blocks nothing by itself, but a red check means something below needs fixing before you merge.

- **Privacy:** a widget may list hosts in `widget.json`, turn on `location`, call `fetch` or use a connector only if [`.github/widget-checks.json`](../.github/widget-checks.json) allows it for that widget's folder. Any web address in a widget's code or JSON must use an allowed host, written out in full. `eval`, `import`, `globalThis` and similar ways to hide code are never allowed. Comments don't count.
- **Secrets:** [gitleaks](https://github.com/gitleaks/gitleaks) scans the files and the new commits for keys and tokens. A `gitleaks:allow` comment does not skip it.
- **Personal details:** no email addresses or phone numbers anywhere, and any latitude and longitude must be an allowed default place (today only New York). A widget's `data.json` must stay empty.
- **Screenshots:** images must be real images and carry no GPS, place or owner metadata. To strip it: `exiftool -all= -overwrite_original path/to/image.png`.
- **Structure:** valid JSON, every widget folder named like `043-tide-times` with `README.md`, `widget.js`, `widget.json` and `screenshots/`, no stray files, no repeated numbers (a gap only adds a note, since batches are built side by side), `widget.js` that parses, and one gallery row per widget, in number order, with the same name as `widget.json`.
- **Commit emails:** new commits must use a GitHub noreply address.

Changing `.github/widget-checks.json` is how a new widget gets a host or location. The check adds a note when that file changes, so read that part of the pull request closely.

## Running the checks yourself

You need Python 3. Node and exiftool are used if installed, and skipped with a note if not.

```
python3 .github/scripts/check_widgets.py
python3 .github/scripts/check_widgets.py --commits origin/main..HEAD
python3 .github/scripts/test_check_widgets.py
```

The last one is the self-test: it copies the repo to a scratch folder, plants one problem at a time and confirms that the right check fails. For secrets, install gitleaks and run `gitleaks dir . --ignore-gitleaks-allow`.
