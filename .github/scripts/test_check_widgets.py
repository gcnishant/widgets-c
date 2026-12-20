#!/usr/bin/env python3
"""Self-test for check_widgets.py: proves each check catches a planted problem.

Run:  python3 .github/scripts/test_check_widgets.py [--require-tools]

It copies the repo to a scratch folder, checks that the clean copy passes, then for each case
plants one problem in a fresh copy and checks that the right check fails with the right message.
It also checks a few things that must NOT fail (no false alarms). The repo itself is never changed.
Planted values are built at run time, so this file holds no email, phone, coordinate or key itself.
"""
import concurrent.futures
import json
import os
import random
import re
import shutil
import string
import struct
import subprocess
import sys
import tempfile
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
CHECKER = os.path.join(HERE, "check_widgets.py")
REQUIRE = "--require-tools" in sys.argv
AT = "@"


def first_widget(root, number):
    base = os.path.join(root, "widgets")
    return os.path.join(base, next(d for d in sorted(os.listdir(base)) if d.startswith(number + "-")))


def edit(path, old, new, count=1):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    if old not in text:
        raise AssertionError(f"test setup: {old!r} not found in {path}")
    with open(path, "w", encoding="utf-8") as f:
        f.write(text.replace(old, new, count))


def append(path, text):
    with open(path, "a", encoding="utf-8") as f:
        f.write(text)


def png(path, size=4):
    raw = b"".join(b"\x00" + b"\x80\x80\x80" * size for _ in range(size))
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
                + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


def exif(path, *tags):
    subprocess.run(["exiftool", "-q", "-overwrite_original", *tags, path], check=True)


def run_checker(root, *extra, annotations=False):
    args = [sys.executable, "-I", CHECKER, "--root", root] + (["--require-tools"] if REQUIRE else []) + list(extra)
    env = dict(os.environ)
    env.pop("GITHUB_ACTIONS", None)
    if annotations:
        env["GITHUB_ACTIONS"] = "true"
    r = subprocess.run(args, capture_output=True, text=True, env=env, timeout=600)
    return r.returncode, r.stdout + r.stderr


def failing_checks(output):
    return {m.group(1) for m in re.finditer(r"(?m)^(\w+): \d+ problems?$", output)}


# ---------- cases: (name, check that must fail, text the message must contain, plant) ----------

def p_host(r):
    w = first_widget(r, "005")
    edit(os.path.join(w, "widget.json"), '"hosts": []', '"hosts": ["tracker.example.net"]')

def p_location_json(r):
    edit(os.path.join(first_widget(r, "005"), "widget.json"), '"location": false', '"location": true')

def p_connector(r):
    edit(os.path.join(first_widget(r, "006"), "widget.json"), '"connector": null', '"connector": "gmail"')

def p_fetch(r):
    append(os.path.join(first_widget(r, "005"), "widget.js"), '\nconst ping = () => fetch("/x");\n')

def p_fetch_alias(r):
    append(os.path.join(first_widget(r, "007"), "widget.js"), '\nconst g = globalThis;\n')

def p_fetch_string(r):
    append(os.path.join(first_widget(r, "008"), "widget.js"), '\nconst k = "fetch";\n')

def p_url(r):
    append(os.path.join(first_widget(r, "002"), "widget.js"), '\nconst EXTRA = "https://stats.example.org/collect?id=1";\n')

def p_url_template(r):
    append(os.path.join(first_widget(r, "009"), "widget.js"), "\nconst u = n => `wss://${n}.relay.example.com/live`;\n")

def p_bare_host(r):
    append(os.path.join(first_widget(r, "010"), "widget.js"), '\nconst H = "collector.example.io";\n')

def p_url_json(r):
    edit(os.path.join(first_widget(r, "011"), "widget.json"), '"prompt": "', '"prompt": "see http://example.com/x ')

def p_location_js(r):
    append(os.path.join(first_widget(r, "012"), "widget.js"),
           "\nconst here = async () => await location.current({ precise: true });\n")

def p_eval(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"), '\nconst run = s => eval(s);\n')

def p_email(r):
    append(os.path.join(first_widget(r, "015"), "README.md"), "\nQuestions: someone" + AT + "example.com\n")

def p_phone(r):
    append(os.path.join(first_widget(r, "016"), "README.md"), "\nCall (" + "212" + ") 555-" + "0143 for help.\n")

def p_phone_intl(r):
    append(os.path.join(first_widget(r, "016"), "widget.js"), '\nconst ring = "+' + "44 20 7946 " + '0958";\n')

def p_coords(r):
    w = first_widget(r, "012")
    y, x = 12.0 + 0.3456, 98.0 + 0.7654   # a made-up point, not anyone's place
    edit(os.path.join(w, "widget.js"), "lat: 40.7128, lon: -74.006", f"lat: {y}, lon: {x}")

def p_coords_pair(r):
    append(os.path.join(first_widget(r, "017"), "README.md"), "\nSpot: " + str(12.0 + 0.3456) + ", " + str(98.0 + 0.7654) + "\n")

def p_data_filled(r):
    p = os.path.join(first_widget(r, "025"), "data.json")
    with open(p, "w", encoding="utf-8") as f:
        f.write('{"at": "2026-12-19T21:10:00Z", "starts": ["2026-11-02", "2026-11-30"], "length": 28}\n')

def p_bad_timestamp(r):
    p = os.path.join(first_widget(r, "025"), "data.json")
    edit(p, "2026-12-19T21:10:00Z", "2026-02-30T21:10:00Z")


def p_timestamp_object(r):
    p = os.path.join(first_widget(r, "025"), "data.json")
    edit(p, '"2026-12-19T21:10:00Z"', '{"private": "private-template-marker"}')


def p_assistant(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"), '\nconst ask = () => claude.ask("hello");\n')


def p_assistant_string(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"), '\nconst key = "claude";\n')


def p_escaped_identifier(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"),
           "\n" + r"const ask = () => cl\u0061ude.ask('hello');" + "\n")


def p_escaped_identifier_template(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"),
           "\n" + r"const answer = () => `result: ${cl\u{61}ude.ask('hello')}`;" + "\n")


def p_escaped_string(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"),
           "\n" + r'const key = "cl\x61\u{75}de";' + "\n")


def p_escaped_template(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"),
           "\n" + r"const key = `cl\u0061ude`;" + "\n")


def p_escaped_octal(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"),
           "\n" + r'const key = "cl\141ude";' + "\n")


def p_escaped_continuation(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"),
           '\nconst key = "cl' + "\\\n" + 'aude";\n')


def p_escaped_fetch(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"),
           "\n" + r"const request = () => f\u0065tch('/x');" + "\n")


def p_escaped_host(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"),
           "\n" + r'const url = "https\x3a//synthetic.example.net/path";' + "\n")


def ok_escape_text(r):
    append(os.path.join(first_widget(r, "013"), "widget.js"),
           "\n" + r'const display = "cl\\u0061ude";' + "\n" + r"// cl\u0061ude" + "\n")


def p_bad_json(r):
    edit(os.path.join(first_widget(r, "018"), "widget.json"), "{", "{,")

def change_manifest(root, number, mutate):
    path = os.path.join(first_widget(root, number), "widget.json")
    with open(path, encoding="utf-8") as f:
        manifest = json.load(f)
    mutate(manifest)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(manifest, f)


def p_duplicate_json(r):
    path = os.path.join(first_widget(r, "005"), "widget.json")
    edit(path, '"hosts": []', '"hosts": [], "hosts": []')


def p_nonfinite_json(r):
    change_manifest(r, "005", lambda m: m["look"].update(level=float("nan")))


def p_null_manifest(r):
    path = os.path.join(first_widget(r, "005"), "widget.json")
    with open(path, "w", encoding="utf-8") as f:
        f.write("null")


def p_blank_prompt(r):
    change_manifest(r, "005", lambda m: m.update(prompt=" "))


def p_bad_look(r):
    change_manifest(r, "005", lambda m: m["look"].update(level=True))


def p_duplicate_hosts(r):
    change_manifest(r, "001", lambda m: m["hosts"].append(m["hosts"][0]))


def p_bad_setting(r):
    change_manifest(r, "005", lambda m: m.update(settings=["invalid"]))


def p_clock_interval(r):
    change_manifest(r, "006", lambda m: m["updates"][0].update(every=0))


def p_poll_interval(r):
    change_manifest(r, "002", lambda m: m["updates"][0].update(minutes=True))


def p_bad_update(r):
    change_manifest(r, "005", lambda m: m["updates"].append({"kind": "unknown", "origin": "inferred"}))


def p_missing_feed_template(r):
    os.remove(os.path.join(first_widget(r, "014"), "data.json"))


def p_missing_chat(r):
    change_manifest(r, "014", lambda m: m.update(updates=[u for u in m["updates"] if u["kind"] != "chat"]))


def p_gallery_alias(r):
    folder = os.path.basename(first_widget(r, "030"))
    edit(os.path.join(r, "README.md"), f"](widgets/{folder}/)", f"](widgets/../widgets/{folder}/)")


def p_missing_readme(r):
    os.remove(os.path.join(first_widget(r, "019"), "README.md"))

def p_duplicate_number(r):
    src = first_widget(r, "020")
    shutil.copytree(src, os.path.join(r, "widgets", "020-focus-copy"))

def ok_gap(r):
    # A later batch opened before an earlier one merges: copy the highest-numbered widget to the
    # number after next, with its title and gallery row fixed. Only a note, never a failure.
    base = os.path.join(r, "widgets")
    last = max(d for d in os.listdir(base) if re.match(r"^\d{3}-", d))
    num, slug = int(last[:3]), last[4:]
    new_num = f"{num + 2:03d}"
    dest = os.path.join(base, new_num + "-" + slug)
    shutil.copytree(os.path.join(base, last), dest)
    edit(os.path.join(dest, "README.md"), f"# {num:03d} ", f"# {new_num} ")
    readme = os.path.join(r, "README.md")
    with open(readme, encoding="utf-8") as f:
        lines = f.read().split("\n")
    i = next(k for k, l in enumerate(lines) if l.startswith(f"| {num:03d} |"))
    lines.insert(i + 1, lines[i].replace(f"| {num:03d} |", f"| {new_num} |", 1).replace(last, new_num + "-" + slug))
    with open(readme, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

def p_bad_folder(r):
    w = first_widget(r, "021")
    os.rename(w, os.path.join(r, "widgets", "21-" + os.path.basename(w)[4:]))

def p_stray_file(r):
    with open(os.path.join(first_widget(r, "022"), "index.html"), "w") as f:
        f.write("<html></html>\n")

def p_js_syntax(r):
    append(os.path.join(first_widget(r, "023"), "widget.js"), "\nconst broken = {;\n")

def p_gallery_order(r):
    readme = os.path.join(r, "README.md")
    with open(readme, encoding="utf-8") as f:
        lines = f.read().split("\n")
    i = next(k for k, l in enumerate(lines) if l.startswith("| 030 |"))
    lines[i], lines[i + 1] = lines[i + 1], lines[i]
    with open(readme, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

def p_gallery_missing(r):
    readme = os.path.join(r, "README.md")
    with open(readme, encoding="utf-8") as f:
        lines = [l for l in f.read().split("\n") if not l.startswith("| 031 |")]
    with open(readme, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

def p_name_mismatch(r):
    edit(os.path.join(first_widget(r, "024"), "widget.json"), '"name": "Sober Days"', '"name": "Fresh Start"')

def p_screenshot_gps(r):
    p = os.path.join(first_widget(r, "026"), "screenshots", "small.png")
    png(p)
    exif(p, "-GPSLatitude=12.3456", "-GPSLatitudeRef=N", "-GPSLongitude=98.7654", "-GPSLongitudeRef=E")

def p_screenshot_city(r):
    p = os.path.join(first_widget(r, "027"), "screenshots", "medium.png")
    png(p)
    exif(p, "-XMP-photoshop:City=Springfield", "-XMP-dc:Creator=Somebody")

def p_junk_file(r):
    os.makedirs(os.path.join(r, "docs", "__pycache__"))
    with open(os.path.join(r, "docs", "__pycache__", "x.pyc"), "wb") as f:
        f.write(b"\0")

def p_screenshot_fake_png(r):
    with open(os.path.join(first_widget(r, "031"), "screenshots", "large.png"), "w") as f:
        f.write("not really a picture\n")

def p_screenshot_not_image(r):
    with open(os.path.join(first_widget(r, "028"), "screenshots", "notes.txt"), "w") as f:
        f.write("draft\n")

CASES = [
    ("host not allowed in widget.json", "privacy", "contains a host that is not allowed", p_host),
    ("location turned on", "privacy", "location: true is not allowed", p_location_json),
    ("connector turned on", "privacy", "no widget may read a connected app", p_connector),
    ("fetch in a widget with no network", "privacy", "uses fetch", p_fetch),
    ("globalThis to hide a call", "privacy", "uses globalThis", p_fetch_alias),
    ("restricted name as a string", "privacy", "names a restricted feature", p_fetch_string),
    ("URL to a host not on the list", "privacy", "web address or host not allowed", p_url),
    ("URL in a template literal", "privacy", "host is filled in by code", p_url_template),
    ("bare host name in a string", "privacy", "web address or host not allowed", p_bare_host),
    ("URL inside widget.json", "privacy", "web address with a disallowed host", p_url_json),
    ("location API in code", "privacy", "reads the phone's location", p_location_js),
    ("eval", "privacy", "uses eval", p_eval),
    ("assistant call", "privacy", "uses claude", p_assistant),
    ("assistant name as string", "privacy", "names a restricted feature", p_assistant_string),
    ("Unicode escape in restricted identifier", "privacy", "uses claude", p_escaped_identifier),
    ("braced Unicode escape in template expression", "privacy", "uses claude", p_escaped_identifier_template),
    ("hex and Unicode escapes in restricted string", "privacy", "names a restricted feature", p_escaped_string),
    ("Unicode escape in restricted template literal", "privacy", "names a restricted feature", p_escaped_template),
    ("legacy octal escape in restricted string", "privacy", "names a restricted feature", p_escaped_octal),
    ("line continuation in restricted string", "privacy", "names a restricted feature", p_escaped_continuation),
    ("escaped network identifier", "privacy", "uses fetch", p_escaped_fetch),
    ("escaped URL scheme", "privacy", "web address or host not allowed", p_escaped_host),
    ("email address", "personal", "email address", p_email),
    ("US phone number", "personal", "phone number", p_phone),
    ("international phone number", "personal", "phone number", p_phone_intl),
    ("coordinates that aren't the default city", "personal", "not an allowed default place", p_coords),
    ("bare coordinate pair", "personal", "latitude, longitude pair", p_coords_pair),
    ("filled-in data.json", "personal", "must stay empty", p_data_filled),
    ("impossible template date", "personal", "valid UTC timestamp", p_bad_timestamp),
    ("arbitrary template revision data", "personal", "valid UTC timestamp", p_timestamp_object),
    ("invalid JSON", "structure", "not valid JSON", p_bad_json),
    ("duplicate JSON keys", "structure", "duplicate JSON key", p_duplicate_json),
    ("non-finite JSON", "structure", "non-JSON constant", p_nonfinite_json),
    ("null manifest", "structure", "widget.json must be an object", p_null_manifest),
    ("blank prompt", "structure", '"prompt" must not be empty', p_blank_prompt),
    ("boolean look level", "structure", "look.level must be a positive integer", p_bad_look),
    ("duplicate hosts", "structure", "hosts must not contain duplicate entries", p_duplicate_hosts),
    ("invalid settings entry", "structure", "settings[0] must be an object", p_bad_setting),
    ("invalid clock interval", "structure", "every must be a positive integer", p_clock_interval),
    ("boolean poll interval", "structure", "minutes must be a positive integer", p_poll_interval),
    ("unknown update kind", "structure", "kind must be clock, poll or chat", p_bad_update),
    ("missing feed template", "structure", "data.json template must be present together", p_missing_feed_template),
    ("missing chat update", "structure", "chat update must be declared together", p_missing_chat),
    ("non-canonical gallery path", "structure", "doesn't point to a widget folder", p_gallery_alias),
    ("missing README.md", "structure", "missing README.md", p_missing_readme),
    ("duplicate number", "structure", "used by more than one folder", p_duplicate_number),
    ("bad folder name", "structure", "three-digit number", p_bad_folder),
    ("stray build file", "structure", "unexpected file", p_stray_file),
    ("JavaScript syntax error", "structure", "syntax error", p_js_syntax),
    ("gallery out of order", "structure", "out of order", p_gallery_order),
    ("gallery row missing", "structure", "has no row in the README gallery", p_gallery_missing),
    ("name differs from gallery", "structure", "doesn't match widget.json name", p_name_mismatch),
    ("screenshot with GPS", "screenshots", "metadata holds location or personal tags", p_screenshot_gps),
    ("screenshot with city and creator", "screenshots", "metadata holds location or personal tags", p_screenshot_city),
    ("non-image in screenshots/", "structure", "only images and README.md", p_screenshot_not_image),
    ("text file named .png", "screenshots", "not a real image", p_screenshot_fake_png),
    ("cache file committed", "structure", "shouldn't be committed", p_junk_file),
]
NEEDS = {"JavaScript syntax error": "node", "screenshot with GPS": "exiftool", "screenshot with city and creator": "exiftool",
         "text file named .png": "exiftool"}


# ---------- things that must pass ----------

def ok_comment(r):
    append(os.path.join(first_widget(r, "005"), "widget.js"),
           "\n// No fetch here, no location. See https://example.com for why.\n/* eval is not used */\n")

def ok_readme_link(r):
    append(os.path.join(first_widget(r, "005"), "README.md"), "\nMore at https://open-meteo.com/en/terms.\n")

def ok_default_city(r):
    append(os.path.join(first_widget(r, "006"), "widget.js"), '\nconst SPOT = { name: "New York", lat: 40.71, lon: -74.01 };\n')

def ok_clean_screenshot(r):
    png(os.path.join(first_widget(r, "029"), "screenshots", "small.png"))

def ok_regex_and_division(r):
    append(os.path.join(first_widget(r, "007"), "widget.js"), '\nconst half = x => x / 2 / 1;\nconst re = /fetch|"location"/g;\n')

PASSES = [
    ("fetch and eval named only in comments", ok_comment),
    ("literal escaped backslash and commented escape", ok_escape_text),
    ("outside link in a README", ok_readme_link),
    ("default city coordinates", ok_default_city),
    ("clean screenshot", ok_clean_screenshot),
    ("regex literal and division", ok_regex_and_division),
    ("a gap in the numbers while another batch is open", ok_gap),
]


def fresh(tmp, name):
    dest = os.path.join(tmp, re.sub(r"\W+", "-", name))
    shutil.copytree(ROOT, dest, ignore=shutil.ignore_patterns(".git", "__pycache__"))
    return dest


def gitleaks_cases(tmp):
    gl = shutil.which("gitleaks")
    if not gl:
        return None
    results = []
    def scan(root):
        return subprocess.run([gl, "dir", root, "--no-banner", "--redact", "--ignore-gitleaks-allow", "--log-level", "error"],
                              capture_output=True, text=True).returncode
    base = fresh(tmp, "gitleaks-clean")
    results.append(("gitleaks: clean copy passes", scan(base) == 0))
    token = "ghp_" + "".join(random.choice(string.ascii_letters + string.digits) for _ in range(36))
    for label, line in [("gitleaks: GitHub token in widget.js", f'\nconst TOKEN = "{token}";\n'),
                        ("gitleaks: token marked gitleaks:allow still caught", f'\nconst TOKEN = "{token}"; // gitleaks:allow\n')]:
        r = fresh(tmp, label)
        append(os.path.join(first_widget(r, "030"), "widget.js"), line)
        results.append((label, scan(r) != 0))
    return results


def diagnostic_cases(tmp):
    # Cross-check privacy, personal and structure together, not just the redacted finding.
    root = fresh(tmp, "private-diagnostics")
    email = "synthetic-diagnostic" + AT + "example.com"
    secret = "private-" + "diagnostic-marker"
    change_manifest(root, "006", lambda m: m.update(connector=email, hosts=[secret], name=secret))
    with open(os.path.join(root, "duplicate.json"), "w", encoding="utf-8") as f:
        f.write("{" + json.dumps(email) + ":null," + json.dumps(email) + ":null}")
    with open(os.path.join(root, "widgets", email + ".txt"), "w", encoding="utf-8") as f:
        f.write("synthetic filename")
    results = []
    for annotations in (False, True):
        code, out = run_checker(root, annotations=annotations)
        ok = (code == 1 and failing_checks(out) == {"privacy", "personal", "structure"}
              and "duplicate JSON key" in out and "connector is not empty" in out
              and "first line must match" in out and "filename: email address" in out
              and email not in out and secret not in out and "[path redacted]" in out
              and (not annotations or "::error " in out))
        results.append(("diagnostics: all checks redact values (" + ("CI" if annotations else "console") + ")", ok))
    root = fresh(tmp, "annotation-properties")
    # One path whose punctuation needs escaping, and one that must not be logged at all.
    for name in ("punctuation,percent%:name.txt", "line\n::warning::synthetic-command.txt"):
        with open(os.path.join(root, "widgets", name), "w", encoding="utf-8") as f:
            f.write("synthetic")
    code, out = run_checker(root, annotations=True)
    commands = [line for line in out.splitlines() if line.startswith("::")]
    # Partial local validation deliberately emits one warning when ExifTool is absent.
    # Only accept that specific warning; unexpected commands must still fail the test.
    expected_warnings = [line for line in commands if re.fullmatch(
        r"::warning::exiftool is not installed, so \d+ image\(s\) were not checked for location data "
        r"\(install exiftool to run this check\)", line)]
    if not REQUIRE and not shutil.which("exiftool") and len(expected_warnings) == 1:
        commands.remove(expected_warnings[0])
    results.append(("diagnostics: escape annotation properties and suppress unsafe paths",
                    code == 1 and len(commands) == 2 and all(line.startswith("::error ") for line in commands)
                    and any("file=widgets/punctuation%2Cpercent%25%3Aname.txt," in line for line in commands)
                    and "synthetic-command" not in out and "[path redacted]" in out))
    return results


def commit_cases(tmp):
    results = []
    repo = os.path.join(tmp, "commits")
    os.makedirs(repo)
    def git(*a, email="1+someone" + AT + "users.noreply.github.com"):
        env = dict(os.environ, GIT_AUTHOR_NAME="t", GIT_COMMITTER_NAME="t",
                   GIT_AUTHOR_EMAIL=email, GIT_COMMITTER_EMAIL=email, GIT_CONFIG_GLOBAL=os.devnull)
        return subprocess.run(["git", "-C", repo, *a], capture_output=True, text=True, env=env, check=True)
    git("init", "-q")
    git("commit", "-q", "--allow-empty", "-m", "base")
    git("commit", "-q", "--allow-empty", "-m", "good\n\nCo-Authored-By: Claude <noreply" + AT + "anthropic.com>")
    root_cfg = ["--config", os.path.join(ROOT, ".github", "widget-checks.json")]
    code, out = run_checker(repo, "--only", "commits", "--commits", "HEAD~1..HEAD", *root_cfg)
    results.append(("commits: noreply identity passes", code == 0))
    git("commit", "-q", "--allow-empty", "-m", "bad", email="someone" + AT + "example.com")
    code, out = run_checker(repo, "--only", "commits", "--commits", "HEAD~1..HEAD", *root_cfg)
    results.append(("commits: personal author email fails", code == 1 and "authored as" in out and "someone" + AT + "example.com" not in out))
    git("commit", "-q", "--allow-empty", "-m", "trailer\n\nCo-authored-by: Pal <pal" + AT + "example.com>")
    code, out = run_checker(repo, "--only", "commits", "--commits", "HEAD~1..HEAD", *root_cfg)
    results.append(("commits: personal co-author trailer fails", code == 1 and "trailer" in out and "pal" + AT + "example.com" not in out))
    phone = "+1 " + "202" + "-555-" + "0100"
    lat, lon = str(12.0 + 0.3456), str(98.0 + 0.7654)
    git("commit", "-q", "--allow-empty", "-m", "Contact " + phone + "\nPlace: " + lat + ", " + lon)
    for annotations in (False, True):
        code, out = run_checker(repo, "--only", "commits", "--commits", "HEAD~1..HEAD", *root_cfg,
                                annotations=annotations)
        results.append(("commits: phone and coordinates redacted (" + ("CI" if annotations else "console") + ")",
                        code == 1 and "phone number" in out and "latitude, longitude pair" in out
                        and all(v not in out for v in (phone, lat, lon))))
    git("commit", "-q", "--allow-empty", "-m", "Default lat: 40.7128, lon: -74.006")
    code, out = run_checker(repo, "--only", "commits", "--commits", "HEAD~1..HEAD", *root_cfg)
    results.append(("commits: allowlisted default coordinates pass", code == 0))
    git("commit", "-q", "--allow-empty", "-m", "Record separator " + chr(30) + " contact " + phone)
    code, out = run_checker(repo, "--only", "commits", "--commits", "HEAD~2..HEAD", *root_cfg)
    results.append(("commits: delimiters in message do not split records", code == 1 and "phone number" in out
                    and "couldn't parse commit" not in out and phone not in out))
    return results


def main():
    failures = 0
    def report(label, ok, detail=""):
        nonlocal failures
        print(("PASS " if ok else "FAIL ") + label + ("" if ok or not detail else "\n" + detail))
        failures += 0 if ok else 1

    with tempfile.TemporaryDirectory() as tmp:
        code, out = run_checker(fresh(tmp, "clean"))
        report("clean copy of the repo passes", code == 0, out)
        if code != 0:
            print("\nThe repo itself doesn't pass the widget checks (see above), so the planted-problem "
                  "tests can't run. Fix those problems first.")
            return 1
        # Each case gets its own copy, so they run side by side; results print in the listed order.
        jobs = []
        for label, plant in PASSES:
            jobs.append(("no false alarm: " + label, plant, None, None))
        for label, check, needle, plant in CASES:
            tool = NEEDS.get(label)
            if tool and not shutil.which(tool):
                if REQUIRE:
                    report(label, False, f"{tool} is not installed")
                else:
                    print(f"SKIP {label} ({tool} not installed)")
                continue
            jobs.append((f"{label} -> {check} fails", plant, check, needle))

        def run_job(job):
            label, plant, check, needle = job
            r = fresh(tmp, label)
            plant(r)
            code, out = run_checker(r)
            shutil.rmtree(r, ignore_errors=True)
            ok = code == 0 if check is None else (code == 1 and failing_checks(out) == {check} and needle in out)
            if check == "personal":
                # The normal output must not turn a private finding into another disclosure.
                values = ("someone" + AT + "example.com", "212" + ") 555-" + "0143",
                          "44 20 7946 " + "0958", str(12.0 + 0.3456), str(98.0 + 0.7654),
                          "2026-11-" + "02", "private-template-marker")
                ok = ok and not any(value in out for value in values)
            return label, ok, out

        with concurrent.futures.ThreadPoolExecutor(max_workers=max(2, os.cpu_count() or 2)) as pool:
            for label, ok, out in pool.map(run_job, jobs):
                report(label, ok, out)
        for label, ok in diagnostic_cases(tmp) + commit_cases(tmp):
            report(label, ok)
        gl = gitleaks_cases(tmp)
        if gl is None:
            if REQUIRE:
                report("gitleaks", False, "gitleaks is not installed")
            else:
                print("SKIP gitleaks cases (gitleaks not installed)")
        else:
            for label, ok in gl:
                report(label, ok)
    print(f"\n{'All self-tests passed.' if not failures else str(failures) + ' self-test(s) failed.'}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
