# Contributing

Contributions that fix bugs, improve reliability or accessibility, add useful widgets, or clarify documentation are welcome.

## Before changing code

Check existing issues, open pull requests and widget folders to avoid duplicate work. Keep changes focused; use a descriptive branch name and commit message. Use your GitHub-provided noreply address from GitHub **Settings > Emails** for Git commits (see [setting your commit email](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)). Configure it for this repository, before creating commits:

```sh
git config --local user.email "YOUR_GITHUB_NOREPLY_ADDRESS"
```

Replace the placeholder with your actual GitHub-provided noreply address, and check your author and committer identities locally before pushing. Do not post identity output or any private email.

Start from the original repository's current `main`. Choose the appropriate setup for your clone; the same `base_ref` will be used for verification.

**Direct clone** (when `origin` points to this repository):

```sh
git fetch origin
base_ref=origin/main
```

**Fork** (when `origin` points to your fork): add the upstream remote once if it does not already exist, then fetch it.

```sh
# Run the following add command only if upstream is not already configured.
git remote add upstream https://github.com/gcnishant/widgets-c.git
git fetch upstream
base_ref=upstream/main
```

Verify your remotes with `git remote -v` locally; if you use different remote names, adjust `base_ref`. Create a new branch from the selected base (skip this step if you are already working on your contribution):

```sh
git switch -c feat/descriptive-name "$base_ref"
```

Do not commit or push generated previews, local configuration, real account data, secrets, personalized widget feeds or private values in filenames and commit messages. Review your staged diff and screenshots before committing; deleting a branch or file later does not guarantee removal of previously exposed data.

## Widget changes

- Preserve documented behavior and declared layouts unless a change explicitly alters them. Coordinate unused widget numbers with other contributors to avoid duplicates. Use `widgets/NNN-name/` with a three-digit number and lowercase hyphenated name, `README.md`, `widget.js`, `widget.json` and `screenshots/`.
- Add or update the numbered gallery row in `README.md` in order. Match the folder number and manifest name in the widget README title and gallery. Document permissions, installation, data sources and known limitations.
- Default to no network, location, connected apps or runtime assistant calls. Declare and justify any new permission; distinguish data-fetching hosts from user-opened links. Changes to `.github/widget-checks.json` merit separate review. Use reviewed, readable code and deterministic offline tests rather than live requests.
- For a feed widget, keep `data.json` free of personal values, keep the manifest's feed flag and chat update consistent, and add a synthetic example keyed by widget folder in [runtime fixtures](.github/scripts/runtime_fixtures.js). Add or update a deterministic runtime mock for any new external request. Keep actual data out of committed test fixtures.
- Contribute only material you have the right to redistribute. Identify source editions or upstream versions, licenses and attribution, and preserve required notices, including any bundled in standalone widget code. Follow the [repository license](LICENSE), [data sources](docs/data-sources.md) and applicable third-party terms; an open-data license does not necessarily permit unrestricted use of a hosted service.
- Screenshots must use synthetic data, have no identifying details in visible pixels, and have private metadata removed. A screenshot or an offline render does not establish native device support. State when the host app controls data storage, chat processing or privacy rendering instead of promising device-only storage or guaranteed redaction.

## Verification

Use Python 3 and Node 24; install ExifTool and Gitleaks for complete validation. Run the checks from the repository root after committing your proposed changes and before pushing. Refresh the appropriate remote and select `base_ref` as above in the same shell. Confirm the listed commits are the ones intended for your PR. The command group stops on the first failure, including an unset or invalid base reference.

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

If a required tool is unavailable, you can omit `--require-tools` for a partial local run of the Python checks, but report all skipped checks and do not claim complete validation. See [automatic checks](docs/checks.md) for scope and limits. Add a regression test when fixing incorrect behavior. Report what was actually tested in the offline runtime and on physical devices, including unverified layouts; never claim hardware validation based only on a mock.

## Pull requests

Target `gcnishant/widgets-c:main`. Describe the problem, affected widgets, changes and verification. Identify changed permissions, sources, licenses, screenshots and untested behavior. Keep unrelated changes in separate PRs. CI must pass before merging; document unresolved limitations. Do not share unredacted logs or screenshots, even when a validation check fails.

Ordinary installation and behavior questions can be raised in [issues](https://github.com/gcnishant/widgets-c/issues) using synthetic examples. For security or privacy concerns, follow the [repository security policy and advisories](https://github.com/gcnishant/widgets-c/security). Use private vulnerability reporting if available, or contact the maintainer privately. If you have no private channel, open an issue requesting one without describing the vulnerability or including sensitive material. Do not post suspected secrets, private details or exploit reproductions in issues or PRs.
