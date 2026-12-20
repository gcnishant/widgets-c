# Automatic checks

Every pull request and every push to `main` runs [`.github/workflows/checks.yml`](../.github/workflows/checks.yml) on GitHub. The workflow runs the static checks first, followed by the offline runtime suite. A red check means something below needs fixing before you merge; branch protection is configured separately.

- **Privacy:** a widget may list hosts in `widget.json`, turn on `location`, call `fetch` or use a connector only if [`.github/widget-checks.json`](../.github/widget-checks.json) allows it for that widget's folder. Any web address in a widget's code or JSON must use an allowed host, written out in full. `eval`, `import`, `globalThis` and similar ways to hide code are never allowed. Runtime assistant calls are also disallowed. The static checker recognizes restricted names in code and string literals, including common JavaScript escapes. Comments don't count.
- **Secrets:** [gitleaks](https://github.com/gitleaks/gitleaks) scans the files and the new commits for keys and tokens. A `gitleaks:allow` comment does not skip it.
- **Personal details:** the checker looks for non-allowlisted email addresses, phone numbers and coordinates outside allowed default places (today only New York). A widget's `data.json` must stay empty; its optional `at` marker may be an empty value or a valid UTC timestamp. Personal-detail findings omit detected values; the same applies to rejected commit identities and messages. Diagnostics avoid echoing rejected manifest values, JSON keys, gallery text and external parser errors. Paths containing detected personal details or control characters are withheld, and CI annotation properties are escaped.
- **Screenshots:** images must be real images and carry no GPS, place or owner metadata. To strip it: `exiftool -all= -overwrite_original path/to/image.png`.
- **Structure:** valid JSON (no duplicate keys or non-finite numbers), every widget folder named like `043-tide-times` with `README.md`, `widget.js`, `widget.json` and `screenshots/`, no stray files, no repeated numbers (a gap only adds a note, since batches are built side by side), `widget.js` that parses, and one gallery row per widget, in number order, with the same name as `widget.json`. Manifest checks also validate non-empty metadata, nested look fields, update kind/intervals, and consistency between chat updates, the feed flag, and the empty data template.
- **Runtime and regressions:** execute every widget in an offline Node 24 mock, test loading, rendering, actions, persisted state, timelines, controls and declared runtime permissions, and run every JavaScript regression suite.
- **Commit privacy:** new commits must use an allowlisted noreply address; commit messages are also checked for non-allowlisted emails, phone numbers and coordinates using the same personal-detail patterns.

Changing `.github/widget-checks.json` is how a new widget gets a host or location. The check adds a note when that file changes, so read that part of the pull request closely.

## Running the checks yourself

Use Python 3 and Node 24; install ExifTool and Gitleaks for complete validation. Run the checks from the repository root after committing your proposed changes and before pushing.

Select the original repository's current main branch in the same shell. For a direct clone with `origin` pointing to this repository, run `git fetch origin` and set `base_ref=origin/main`. For a fork, configure an `upstream` remote pointing to the original repository if needed, run `git fetch upstream`, and set `base_ref=upstream/main`. Adjust the remote name if yours differs; check that the fetch succeeds before continuing. Confirm that the listed commits are the ones intended for your PR.

```sh
(
  set -e
  : "${base_ref:?Choose origin/main or upstream/main as described above}"
  git rev-parse --verify "${base_ref}^{commit}" >/dev/null
  commit_range="${base_ref}..HEAD"
  git log --oneline "$commit_range"
  python3 .github/scripts/check_widgets.py --require-tools --commits "$commit_range"
  python3 .github/scripts/test_check_widgets.py --require-tools
  TZ=America/New_York node --test .github/scripts/test_*.js
  TZ=Asia/Kathmandu node --test .github/scripts/test_*.js
  gitleaks dir . --no-banner --redact --ignore-gitleaks-allow
  gitleaks git . --no-banner --redact --ignore-gitleaks-allow --log-opts="$commit_range"
)
```

The Python self-test copies the repo to a scratch folder, plants one problem at a time and confirms that the right check fails. If a required tool is unavailable, you can omit `--require-tools` for a partial local run of the Python checks; report all skipped checks and do not claim complete validation. Keep validation output private until reviewed and do not share unredacted logs, even if a check fails.

## Privacy check limits

The checks are defense in depth, not a sandbox or a guarantee of anonymity.
Static matching cannot resolve arbitrary dynamically constructed identifiers or URLs,
and the personal-detail patterns cannot recognize every encoding, format or kind of
personal data (such as names or street addresses). File paths that pass the patterns
can still contain private information; use non-personal filenames. Screenshots need
visual review in addition to metadata checks. Review changes and the repository's
history before publishing; the automated check covers the current files and the
specified commit range, not every historical file or every branch.

## Runtime contract and limits

CI runs the suite with both New York and Kathmandu as the process time zone.
The mock runs each checked-in widget with deterministic random values, synthetic
screen dimensions, fixed dates spanning year boundaries, a daylight-saving
transition and leap day, and US and UK locale settings. It checks the home,
extra-wide and declared lock-screen callbacks, runs bounded sequences of visible
buttons and controls in their originating families, and round-trips JSON state.
Each feed has a synthetic example in
[`runtime_fixtures.js`](../.github/scripts/runtime_fixtures.js); a missing example
fails the suite. The mock also tries missing and empty templates, an unexpected
feed shape, simulated network downtime and location denial. No real network,
location or personal feed data is accessed.

The manifest rules express the formats currently used in this repository, not
an official vendor schema. Extend and test them when adding a new manifest
format. Synthetic phone and lock-screen geometry errors fail the test; negative
dimensions on the unverified tablet sizes are printed as advisories. The mock
does not render pixels, prove native API compatibility, certify any device,
exhaust every action sequence, or verify the timing of actual host refreshes.
Test on physical devices before asserting support. Node's VM is a test
adapter, not a security boundary; run only reviewed sources locally.
