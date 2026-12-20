# Security policy

## Scope

This repository distributes source code and templates for widgets. Security and privacy reports about the checked-in widgets, their permissions, bundled data, repository checks, and release materials are welcome.

If a concern lies in the Claude app or iOS rather than this repository, report it to the responsible platform through [Anthropic responsible disclosure](https://www.anthropic.com/responsible-disclosure-policy) or [Apple Security Research](https://security.apple.com/bounty).

## Reporting a vulnerability

Do not open a public issue or pull request containing a vulnerability exploit, a credential, a private location, or personal data.

- If private vulnerability reporting is available, use the repository's [Security advisories page](https://github.com/gcnishant/widgets-c/security/advisories) and choose **Report a vulnerability**. This form is available only on public repositories with [private vulnerability reporting enabled](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository).
- Otherwise, contact the maintainer through an existing private channel. Do not include details until a private channel is established. If you have no private contact, open an issue requesting a private reporting channel without describing the vulnerability or including sensitive material.

Include the affected widget and commit, the observed behavior, expected behavior, impact, and minimal reproduction with synthetic data. Remove tokens, account identifiers, personal locations, and unredacted screenshots or logs.

Maintainers should establish a private contact route before publication and enable private vulnerability reporting when the repository becomes public. There is no bounty or guaranteed response timeline. Please coordinate disclosure with the maintainer while a fix is assessed.

If you accidentally expose a credential, revoke or rotate it immediately. Removing a file, branch, or commit from the current view does not guarantee removal of prior copies.

## What the checks cover

The repository uses automated permission, personal-data, screenshot-metadata, secret, structure, and offline runtime checks. They are safeguards, not a security certification. For their scope and limitations, see [automatic checks](docs/checks.md) and [privacy](docs/privacy.md).
