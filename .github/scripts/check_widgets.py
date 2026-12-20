#!/usr/bin/env python3
"""Privacy, personal-details, screenshot, structure and commit checks for widgets-c.

Run from anywhere:  python3 .github/scripts/check_widgets.py
Options:
  --root DIR         repo to check (default: the repo this script lives in)
  --commits RANGE    also check commit emails in a git range, e.g. origin/main..HEAD
  --require-tools    fail, instead of skipping, when node or exiftool is missing (CI uses this)

Standard library only. Allowlists live in .github/widget-checks.json.
Exit code 0 means every check passed, 1 means at least one problem was found.
"""
import argparse
import bisect
import datetime
import json
import math
import os
import re
import shutil
import subprocess
import sys

CHECKS = ["privacy", "personal", "screenshots", "structure", "commits"]
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".heic", ".heif", ".webp", ".gif", ".tif", ".tiff"}
WIDGET_FILES = {"README.md", "widget.js", "widget.json"}
OPTIONAL_FILES = {"data.json", "look.json"}
WIDGET_JSON_KEYS = {"skill": str, "harness": str, "name": str, "prompt": str, "look": dict,
                    "hosts": list, "location": bool, "settings": list, "updates": list}
FOLDER_RE = re.compile(r"^(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*$")
HOST_RE = re.compile(r"^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$")

# Names that reach the network, read the phone's location, or run code that a reader can't see.
NETWORK_NAMES = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "sendBeacon", "importScripts",
                 "WebTransport", "RTCPeerConnection"]
LOCATION_NAMES = ["location", "geolocation"]
# The shared widgets must not invoke an assistant from runtime code.
ASSISTANT_NAMES = ["claude"]
HIDDEN_CODE_NAMES = ["eval", "Function", "import", "require", "atob", "globalThis", "window", "self",
                     "Reflect", "Proxy", "WebAssembly", "Worker", "SharedWorker"]
# Words before a "/" that mean the "/" starts a regex literal, not a division.
REGEX_KEYWORDS = {"return", "typeof", "case", "do", "else", "in", "of", "new", "delete", "void",
                  "throw", "instanceof", "yield", "await"}

EMAIL_RE = re.compile(r"(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")
PHONE_RES = [
    # North American style: area code in brackets or not, with or without +1
    re.compile(r"(?<![\w.+-])(?:\+?1[\s.-]?)?(?:\(\d{3}\)\s?|\d{3}[\s.-])\d{3}[\s.-]\d{4}(?![\w.-]?\d)"),
    # International, starting with + and a country code
    re.compile(r"(?<![\w)+])\+\d{1,3}(?:[\s.-]?\d{2,5}){2,5}(?!\d)"),
    re.compile(r"\btel:\s*\+?\d[\d\s().-]{5,}", re.I),
]
LAT_RE = re.compile(r"(?<![A-Za-z0-9_])[\"']?(lat|latitude)[\"']?\s*[:=]\s*(-?\d{1,3}(?:\.\d+)?)")
LON_RE = re.compile(r"(?<![A-Za-z0-9_])[\"']?(lon|lng|long|longitude)[\"']?\s*[:=]\s*(-?\d{1,3}(?:\.\d+)?)")
PAIR_RE = re.compile(r"(?<![\w.])(-?\d{1,2}\.\d{2,})\s*,\s*(-?\d{1,3}\.\d{2,})(?![\w.])")
URL_RE = re.compile(r"(?i)\b(?:https?|wss?|ftp)://([^/?#\s\"'`<>\\]+)")
PROTO_REL_RE = re.compile(r"(?<![:\w])//((?:[a-z0-9-]+\.)+[a-z]{2,})(?=[/:?#\"'`]|$)", re.I)
DYNAMIC_URL_RE = re.compile(r"(?i)\b(?:https?|wss?|ftp)://(?=$|[/?#\"'`\s$])")
BARE_HOST_RE = re.compile(
    r"(?<![\w@./-])((?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+"
    r"(?:com|net|org|io|dev|app|co|me|ai|xyz|info|biz|us|uk|in|de|fr|jp|cn|ru|ly|gl|to|sh|cloud|site|"
    r"online|link|page|gg|tv|news|live|run|tech|api))(?![\w.-]*\w)", re.I)
# exiftool tags that hold a place or a person. Group "File" and "System" are about the file on disk.
EXIF_PRIVATE_RE = re.compile(
    r"^(GPS.*|.*Location.*|City|Country.*|State|Province.*|Sub-?location|.*Coordinates?|"
    r"OwnerName|CameraOwnerName|Artist|Creator|Author|By-line|.*SerialNumber)$", re.I)


class Report:
    def __init__(self, root):
        self.root = root
        self.problems = {c: [] for c in CHECKS}
        self.notes = []
        self.annotate = os.environ.get("GITHUB_ACTIONS") == "true"

    def add(self, check, path, line, msg):
        rel = os.path.relpath(path, self.root) if path and os.path.isabs(path) else path
        self.problems[check].append((rel, line, msg))

    def note(self, msg):
        self.notes.append(msg)

    def finish(self, ran):
        total = 0
        for check in CHECKS:
            if check not in ran:
                continue
            items = self.problems[check]
            total += len(items)
            print(f"{check}: {'OK' if not items else str(len(items)) + ' problem' + ('s' if len(items) != 1 else '')}")
            for rel, line, msg in items:
                where = rel or "(repo)"
                if line:
                    where += f":{line}"
                print(f"  {where}: {msg}")
                if self.annotate:
                    loc = f" file={rel}" + (f",line={line}" if line else "") if rel else ""
                    clean = msg.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
                    print(f"::error{loc},title={check} check::{clean}")
        for n in self.notes:
            print(f"note: {n}")
            if self.annotate:
                print(f"::warning::{n}")
        print("All checks passed." if total == 0 else f"{total} problem{'s' if total != 1 else ''} found.")
        return 0 if total == 0 else 1


# ---------- helpers ----------

def read_text(path):
    with open(path, "rb") as f:
        data = f.read()
    if b"\0" in data[:8192]:
        return None
    try:
        return data.decode("utf-8")
    except UnicodeDecodeError:
        return data.decode("latin-1")


def line_index(text):
    starts = [0]
    for m in re.finditer("\n", text):
        starts.append(m.end())
    return lambda pos: bisect.bisect_right(starts, pos)


def all_files(root):
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d != ".git")
        for name in sorted(filenames):
            yield os.path.join(dirpath, name)


def widget_dirs(root):
    base = os.path.join(root, "widgets")
    if not os.path.isdir(base):
        return []
    return sorted(os.path.join(base, d) for d in os.listdir(base) if os.path.isdir(os.path.join(base, d)))


_JSON_CACHE = {}
_INVALID_JSON = object()


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key {key!r}")
        result[key] = value
    return result


def invalid_constant(value):
    raise ValueError(f"non-JSON constant {value}")


def finite_float(value):
    number = float(value)
    if not math.isfinite(number):
        raise ValueError(f"non-finite JSON number {value}")
    return number


def parse_json(file):
    return json.load(file, object_pairs_hook=unique_object, parse_constant=invalid_constant,
                     parse_float=finite_float)


def load_json(path, report):
    """Parse a JSON file once, so a parse error is reported once."""
    key = os.path.abspath(path)
    if key in _JSON_CACHE:
        return _JSON_CACHE[key]
    _JSON_CACHE[key] = _INVALID_JSON
    try:
        with open(path, encoding="utf-8") as f:
            _JSON_CACHE[key] = parse_json(f)
            return _JSON_CACHE[key]
    except (ValueError, UnicodeDecodeError) as e:
        report.add("structure", path, getattr(e, "lineno", None), f"not valid JSON: {e}")
    except OSError as e:
        report.add("structure", path, None, f"can't read: {e}")
    return _INVALID_JSON


def json_strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for k, v in value.items():
            yield k
            yield from json_strings(v)
    elif isinstance(value, list):
        for v in value:
            yield from json_strings(v)


def lex_js(src):
    """Split JavaScript into code and strings.

    Returns (code, strings). code is src with comments, strings, template text and regex literals
    blanked out (newlines kept, so positions and line numbers still match). strings is a list of
    (offset, text) for every string literal and every static part of a template literal.
    """
    n = len(src)
    code = list(src)
    strings = []
    tmpl_stack = []
    depth = 0
    prev, prev_word = "", ""

    def blank(a, b):
        for k in range(a, min(b, n)):
            if code[k] != "\n":
                code[k] = " "

    def read_template(j):
        start, buf = j, []
        while j < n:
            c = src[j]
            if c == "\\":
                buf.append(src[j:j + 2])
                j += 2
                continue
            if c == "`":
                strings.append((start, "".join(buf)))
                blank(start, j)
                return j + 1, False
            if c == "$" and j + 1 < n and src[j + 1] == "{":
                strings.append((start, "".join(buf)))
                blank(start, j)
                return j + 2, True
            buf.append(c)
            j += 1
        strings.append((start, "".join(buf)))
        blank(start, n)
        return n, False

    i = 0
    while i < n:
        c = src[i]
        if c in " \t\r\n":
            i += 1
            continue
        if src.startswith("//", i):
            j = src.find("\n", i)
            j = n if j < 0 else j
            blank(i, j)
            i = j
            continue
        if src.startswith("/*", i):
            j = src.find("*/", i + 2)
            j = n if j < 0 else j + 2
            blank(i, j)
            i = j
            continue
        if c in "'\"":
            j, buf = i + 1, []
            while j < n and src[j] != c and src[j] != "\n":
                if src[j] == "\\":
                    buf.append(src[j:j + 2])
                    j += 2
                    continue
                buf.append(src[j])
                j += 1
            strings.append((i + 1, "".join(buf)))
            blank(i + 1, j)
            i, prev, prev_word = j + 1, '"', ""
            continue
        if c == "`":
            j, opened = read_template(i + 1)
            if opened:
                tmpl_stack.append(depth)
            i, prev, prev_word = j, '"', ""
            continue
        if c == "/":
            if prev == "" or prev in "(,=:[!&|?{};+-*%<>~^" or (prev == "a" and prev_word in REGEX_KEYWORDS):
                j, in_class = i + 1, False
                while j < n and src[j] != "\n":
                    ch = src[j]
                    if ch == "\\":
                        j += 2
                        continue
                    if ch == "[":
                        in_class = True
                    elif ch == "]":
                        in_class = False
                    elif ch == "/" and not in_class:
                        break
                    j += 1
                strings.append((i + 1, src[i + 1:j]))
                j += 1
                while j < n and (src[j].isalnum() or src[j] == "_"):
                    j += 1
                blank(i + 1, j)
                i, prev, prev_word = j, '"', ""
                continue
            i, prev, prev_word = i + 1, "/", ""
            continue
        if c == "{":
            depth += 1
        elif c == "}":
            if tmpl_stack and tmpl_stack[-1] == depth:
                tmpl_stack.pop()
                j, opened = read_template(i + 1)
                if opened:
                    tmpl_stack.append(depth)
                i, prev, prev_word = j, '"', ""
                continue
            depth -= 1
        if c.isalnum() or c in "_$":
            j = i
            while j < n and (src[j].isalnum() or src[j] in "_$"):
                j += 1
            prev_word, prev = src[i:j], "a"
            i = j
            continue
        prev, prev_word = c, ""
        i += 1
    return "".join(code), strings


def hosts_in(text, bare=True):
    found = set()
    for m in URL_RE.finditer(text):
        host = m.group(1).split("@")[-1].split(":")[0].lower().rstrip(".")
        found.add(host)
    for m in PROTO_REL_RE.finditer(text):
        found.add(m.group(1).lower())
    if bare:
        rest = re.sub(r"^\.+", "", PROTO_REL_RE.sub(" ", URL_RE.sub(" ", text)))
        for m in BARE_HOST_RE.finditer(rest):
            found.add(m.group(1).lower())
    return found


# ---------- checks ----------

def check_privacy(root, cfg, report):
    allowed_hosts = cfg.get("hosts", {})
    may_fetch = set(cfg.get("may_fetch", []))
    may_locate = set(cfg.get("location", []))
    may_connect = set(cfg.get("connector", []))
    for wdir in widget_dirs(root):
        folder = os.path.basename(wdir)
        allow = set(allowed_hosts.get(folder, []))
        wjson_path = os.path.join(wdir, "widget.json")
        wj = None
        if os.path.isfile(wjson_path):
            try:
                with open(wjson_path, encoding="utf-8") as f:
                    wj = json.load(f)
            except (ValueError, OSError):
                wj = None  # reported by the structure check
        declared = set()
        if isinstance(wj, dict):
            hosts = wj.get("hosts")
            if isinstance(hosts, list):
                for h in hosts:
                    if not isinstance(h, str) or not HOST_RE.match(h):
                        report.add("privacy", wjson_path, None,
                                   f"hosts entry {h!r} is not a plain host name like api.example.com")
                        continue
                    declared.add(h)
                    if h not in allow:
                        report.add("privacy", wjson_path, None,
                                   f"host {h!r} is not allowed for {folder} "
                                   f"(allowed: {sorted(allow) or 'none'}); see .github/widget-checks.json")
            if wj.get("location") is True and folder not in may_locate:
                report.add("privacy", wjson_path, None,
                           f"\"location\": true, but only {sorted(may_locate) or 'no widget'} may use location")
            if wj.get("connector") not in (None, "", [], {}) and folder not in may_connect:
                report.add("privacy", wjson_path, None,
                           f"\"connector\" is {wj.get('connector')!r}; no widget may read a connected app")
        # URLs inside any of the widget's JSON files
        for name in ("widget.json", "look.json", "data.json"):
            p = os.path.join(wdir, name)
            if not os.path.isfile(p):
                continue
            try:
                with open(p, encoding="utf-8") as f:
                    data = json.load(f)
            except (ValueError, OSError):
                continue
            for s in json_strings(data):
                for h in sorted(hosts_in(s, bare=False)):
                    if h not in allow:
                        report.add("privacy", p, None, f"web address with host {h!r}, which {folder} may not use")
        # widget.js
        js_path = os.path.join(wdir, "widget.js")
        if not os.path.isfile(js_path):
            continue
        src = read_text(js_path) or ""
        line_of = line_index(src)
        code, strings = lex_js(src)

        def flag_names(names, allowed, what):
            for name in names:
                for m in re.finditer(r"(?<![\w$])" + re.escape(name) + r"(?![\w$])", code):
                    if not allowed:
                        report.add("privacy", js_path, line_of(m.start()),
                                   f"uses {name}, {what}")
        flag_names(NETWORK_NAMES, folder in may_fetch,
                   f"which makes web requests, but {folder} isn't allowed to (may_fetch in .github/widget-checks.json)")
        flag_names(LOCATION_NAMES, folder in may_locate,
                   f"which reads the phone's location, but {folder} isn't allowed to (location in .github/widget-checks.json)")
        flag_names(HIDDEN_CODE_NAMES, False,
                   "which can load or hide code or reach the network unseen; no widget may use it")
        for m in re.finditer(r"\bnavigator\s*\.\s*geolocation\b", code):
            if folder not in may_locate:
                report.add("privacy", js_path, line_of(m.start()), "uses navigator.geolocation")
        flag_names(ASSISTANT_NAMES, False, "which can invoke an assistant; no widget may use it from runtime code")
        sensitive = set(NETWORK_NAMES + LOCATION_NAMES + HIDDEN_CODE_NAMES + ASSISTANT_NAMES)
        for off, text in strings:
            if text in sensitive:
                report.add("privacy", js_path, line_of(off),
                           f"the string {text!r} names a restricted feature (a way around the check)")
            if DYNAMIC_URL_RE.search(text):
                report.add("privacy", js_path, line_of(off),
                           "a web address whose host is filled in by code; write the host out in full so it can be checked")
            for h in sorted(hosts_in(text)):
                if h not in allow:
                    report.add("privacy", js_path, line_of(off),
                               f"web address or host {h!r}, which {folder} may not use "
                               f"(allowed: {sorted(allow) or 'none'})")
                elif h not in declared:
                    report.add("privacy", js_path, line_of(off),
                               f"host {h!r} is used here but not listed in widget.json \"hosts\"")


def near_place(lat, lon, cfg):
    tol = float(cfg.get("place_tolerance_degrees", 0.05))
    for p in cfg.get("places", []):
        if abs(lat - p["lat"]) <= tol and abs(lon - p["lon"]) <= tol:
            return True
    return False


def check_personal(root, cfg, report):
    allowed_emails = {e.lower() for e in cfg.get("emails", [])}
    place_names = ", ".join(p["name"] for p in cfg.get("places", [])) or "none"
    for path in all_files(root):
        if os.path.splitext(path)[1].lower() in IMAGE_EXTS:
            continue
        text = read_text(path)
        if text is None:
            continue
        line_of = line_index(text)
        for m in EMAIL_RE.finditer(text):
            if m.group(0).lower() not in allowed_emails:
                report.add("personal", path, line_of(m.start()), "email address detected (value redacted)")
        seen = set()
        for rx in PHONE_RES:
            for m in rx.finditer(text):
                digits = re.sub(r"\D", "", m.group(0))
                if 7 <= len(digits) <= 15 and m.start() not in seen:
                    seen.add(m.start())
                    report.add("personal", path, line_of(m.start()), "looks like a phone number (value redacted)")
        # Coordinates written as lat/lon keys, paired within a short span of text
        lons = [(m.start(), float(m.group(2))) for m in LON_RE.finditer(text)]
        used_lon = set()
        for m in LAT_RE.finditer(text):
            lat = float(m.group(2))
            match = next(((pos, lon) for pos, lon in lons if 0 < pos - m.start() <= 200 and pos not in used_lon), None)
            if match is None:
                if abs(lat) > 0.0001:
                    report.add("personal", path, line_of(m.start()),
                               f"a latitude with no longitude next to it; coordinates must be one of: {place_names}")
                continue
            used_lon.add(match[0])
            if not near_place(lat, match[1], cfg):
                report.add("personal", path, line_of(m.start()),
                           "coordinates are not an allowed default place (" + place_names + "); "
                           "use the placeholder city, never a real personal place")
        for pos, lon in lons:
            if pos not in used_lon and abs(lon) > 0.0001:
                report.add("personal", path, line_of(pos),
                           f"a longitude with no latitude before it; coordinates must be one of: {place_names}")
        for m in PAIR_RE.finditer(text):
            lat, lon = float(m.group(1)), float(m.group(2))
            if abs(lat) <= 90 and abs(lon) <= 180 and max(abs(lat), abs(lon)) >= 1 and not near_place(lat, lon, cfg):
                report.add("personal", path, line_of(m.start()),
                           f"looks like a latitude, longitude pair that isn't an allowed default place ({place_names})")
    # data.json ships empty: a filled copy holds someone's own bills, dates or cards
    for wdir in widget_dirs(root):
        p = os.path.join(wdir, "data.json")
        if not os.path.isfile(p):
            continue
        try:
            with open(p, encoding="utf-8") as f:
                data = json.load(f)
        except (ValueError, OSError):
            continue
        if not isinstance(data, dict):
            report.add("personal", p, None, "data.json must be an object whose fields are empty")
            continue
        for k, v in data.items():
            if k == "at":
                # A template revision marker may be a UTC timestamp, not arbitrary data.
                if v is not None and v != "":
                    valid = isinstance(v, str) and bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z", v))
                    if valid:
                        try:
                            datetime.datetime.fromisoformat(v.replace("Z", "+00:00"))
                        except ValueError:
                            valid = False
                    if not valid:
                        report.add("personal", p, None, "data.json at must be an empty value or a valid UTC timestamp")
                continue
            if v not in (None, "", [], {}):
                report.add("personal", p, None,
                           "a data.json field is filled in (value redacted); the repo copy must stay empty "
                           "(null or []), because a filled copy holds someone's own data")


def check_screenshots(root, cfg, report, require_tools):
    images = [p for p in all_files(root) if os.path.splitext(p)[1].lower() in IMAGE_EXTS]
    if not images:
        return
    exiftool = shutil.which("exiftool")
    if not exiftool:
        msg = f"exiftool is not installed, so {len(images)} image(s) were not checked for location data"
        if require_tools:
            report.add("screenshots", None, None, msg)
        else:
            report.note(msg + " (install exiftool to run this check)")
        return
    # One exiftool process per batch of images, not one per image: much faster on a big repo.
    found = {}
    for start in range(0, len(images), 200):
        batch = images[start:start + 200]
        try:
            out = subprocess.run([exiftool, "-j", "-G1", "-a", "-n", "--", *batch],
                                 capture_output=True, text=True, timeout=300)
            for item in json.loads(out.stdout or "[]"):
                found[os.path.abspath(item.get("SourceFile", ""))] = item
        except (subprocess.SubprocessError, ValueError) as e:
            for path in batch:
                report.add("screenshots", path, None, f"exiftool couldn't read this image: {e}")
            continue
    for path in images:
        tags = found.get(os.path.abspath(path))
        if tags is None:
            if not any(p[0] == os.path.relpath(path, root) for p in report.problems["screenshots"]):
                report.add("screenshots", path, None, "exiftool couldn't read this image")
            continue
        mime = str(tags.get("File:MIMEType", ""))
        if not mime.startswith("image/"):
            report.add("screenshots", path, None, f"not a real image (exiftool reads it as {mime or 'unknown'})")
            continue
        if "ExifTool:Error" in tags:
            report.add("screenshots", path, None, f"exiftool: {tags['ExifTool:Error']}")
        bad = []
        for key, value in tags.items():
            group, _, name = key.rpartition(":")
            if group in ("System", "File", "ExifTool", "SourceFile", "") or key == "SourceFile":
                continue
            if EXIF_PRIVATE_RE.match(name) and value not in ("", None):
                bad.append(key)
        if bad:
            report.add("screenshots", path, None,
                       "image metadata holds location or personal tags: " + ", ".join(sorted(bad)) +
                       ". Strip them with: exiftool -all= -overwrite_original " + os.path.relpath(path, root))


# Parses every widget.js in one node process (the same parse as `node --check`, without running
# anything), instead of starting node once per file.
NODE_SYNTAX_CHECK = r"""
const fs = require("fs"), vm = require("vm");
const out = [];
for (const f of process.argv.slice(1)) {
  try { new vm.Script(fs.readFileSync(f, "utf8"), { filename: f }); }
  catch (e) {
    const m = String(e.stack || "").match(/:(\d+)\n/);
    out.push({ file: f, line: m ? +m[1] : null, message: e.name + ": " + e.message });
  }
}
process.stdout.write(JSON.stringify(out));
"""


def js_syntax_errors(node, files):
    r = subprocess.run([node, "-e", NODE_SYNTAX_CHECK, *files], capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        return [(None, None, "syntax checker exited with status " + str(r.returncode) + ": " + r.stderr.strip()[:200])]
    try:
        return [(e["file"], e["line"], e["message"]) for e in json.loads(r.stdout)]
    except ValueError:
        return [(None, None, "couldn't run the syntax check: " + (r.stderr or r.stdout).strip()[:200])]


def gallery_rows(root, report):
    path = os.path.join(root, "README.md")
    text = read_text(path) if os.path.isfile(path) else None
    if text is None:
        report.add("structure", "README.md", None, "the main README.md is missing")
        return None
    lines = text.split("\n")
    rows, in_gallery, found = [], False, False
    row_re = re.compile(r"^\|\s*(\d{3})\s*\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*$")
    for i, line in enumerate(lines, 1):
        if line.startswith("## "):
            in_gallery = line.strip() == "## Gallery"
            found = found or in_gallery
            continue
        if not in_gallery or not line.startswith("|"):
            continue
        if re.match(r"^\|\s*#\s*\|", line) or re.match(r"^\|[\s:|-]+\|\s*$", line):
            continue
        m = row_re.match(line)
        if not m:
            report.add("structure", path, i, "gallery row isn't in the form | 001 | [Name](widgets/001-name/) | what it solves | screenshot |")
            continue
        rows.append({"line": i, "num": m.group(1), "name": m.group(2), "link": m.group(3), "what": m.group(4)})
    if not found:
        report.add("structure", path, None, "README.md has no \"## Gallery\" section")
    return rows


def check_manifest(path, manifest, present, report):
    """Validate the repository's observed manifest contract, not a vendor SDK schema."""
    def issue(message):
        report.add("structure", path, None, message)

    def nonblank(value):
        return isinstance(value, str) and bool(value.strip())

    def positive_int(value):
        return type(value) is int and value > 0

    for key in ("skill", "harness", "prompt"):
        if isinstance(manifest.get(key), str) and not nonblank(manifest[key]):
            issue(f'"{key}" must not be empty')
    look = manifest.get("look")
    if isinstance(look, dict):
        if not positive_int(look.get("level")):
            issue("look.level must be a positive integer")
        for key in ("style", "idea", "hero", "archetype", "palette", "type"):
            if not nonblank(look.get(key)):
                issue(f"look.{key} must be a non-empty string")
    hosts = manifest.get("hosts")
    if isinstance(hosts, list):
        # The privacy check owns host syntax/allowlisting; duplicates are a structure error.
        strings = [h for h in hosts if isinstance(h, str)]
        if len(strings) != len(set(strings)):
            issue("hosts must not contain duplicate entries")
    settings = manifest.get("settings")
    if isinstance(settings, list):
        for i, setting in enumerate(settings):
            if not isinstance(setting, dict):
                issue(f"settings[{i}] must be an object")
    feed = manifest.get("feed", False)
    if type(feed) is not bool:
        issue("feed must be a boolean when present")
    elif feed != ("data.json" in present):
        issue("feed: true and a data.json template must be present together")
    updates = manifest.get("updates")
    if isinstance(updates, list):
        has_chat = False
        for i, update in enumerate(updates):
            prefix = f"updates[{i}]"
            if not isinstance(update, dict):
                issue(f"{prefix} must be an object")
                continue
            kind = update.get("kind")
            if kind not in ("clock", "poll", "chat"):
                issue(f"{prefix}.kind must be clock, poll or chat")
            if update.get("origin") not in ("asked", "inferred"):
                issue(f"{prefix}.origin must be asked or inferred")
            if "words" in update and not nonblank(update["words"]):
                issue(f"{prefix}.words must be a non-empty string")
            if kind == "clock":
                every = update.get("every")
                if not positive_int(every) and every != "second":
                    issue(f"{prefix}.every must be a positive integer or 'second'")
                if "minutes" in update:
                    issue(f"{prefix}.minutes is only for poll updates")
            elif kind == "poll":
                if not positive_int(update.get("minutes")):
                    issue(f"{prefix}.minutes must be a positive integer")
                if "every" in update:
                    issue(f"{prefix}.every is only for clock updates")
            elif kind == "chat":
                has_chat = True
                if not nonblank(update.get("words")):
                    issue(f"{prefix}.words is required for a chat update")
                if "every" in update or "minutes" in update:
                    issue(f"{prefix}: chat updates must not declare a schedule")
        if type(feed) is bool and feed != has_chat:
            issue("feed: true and a chat update must be declared together")


def check_structure(root, cfg, report, require_tools):
    # every JSON file in the repo parses, and no junk files are committed
    for path in all_files(root):
        if path.endswith(".json"):
            load_json(path, report)
        name = os.path.basename(path)
        if (name in (".DS_Store", "Thumbs.db") or name.endswith((".pyc", ".pyo")) or "__pycache__" in path.split(os.sep)
                or name == ".env" or name.startswith(".env.")):
            report.add("structure", path, None, "junk or local file that shouldn't be committed (cache, system or .env file)")
    base = os.path.join(root, "widgets")
    if not os.path.isdir(base):
        report.add("structure", "widgets", None, "the widgets/ folder is missing")
        return
    for name in sorted(os.listdir(base)):
        if not os.path.isdir(os.path.join(base, name)):
            report.add("structure", os.path.join(base, name), None, "unexpected file directly under widgets/; each widget needs its own folder")
    numbers = {}
    names = {}
    js_files = []
    node = shutil.which("node")
    if not node:
        msg = "node is not installed, so widget.js syntax was not checked"
        if require_tools:
            report.add("structure", None, None, msg)
        else:
            report.note(msg)
    for wdir in widget_dirs(root):
        folder = os.path.basename(wdir)
        m = FOLDER_RE.match(folder)
        if not m:
            report.add("structure", wdir, None,
                       f"folder name {folder!r} must be a three-digit number and a lowercase name, like 043-tide-times")
            continue
        numbers.setdefault(m.group(1), []).append(folder)
        present = set(os.listdir(wdir))
        for need in sorted(WIDGET_FILES):
            if need not in present or not os.path.isfile(os.path.join(wdir, need)):
                report.add("structure", wdir, None, f"missing {need}")
        if "screenshots" not in present or not os.path.isdir(os.path.join(wdir, "screenshots")):
            report.add("structure", wdir, None, "missing the screenshots/ folder")
        for item in sorted(present & OPTIONAL_FILES):
            if not os.path.isfile(os.path.join(wdir, item)):
                report.add("structure", os.path.join(wdir, item), None, f"{item} must be a file")
        for item in sorted(present - WIDGET_FILES - OPTIONAL_FILES - {"screenshots"}):
            report.add("structure", os.path.join(wdir, item), None,
                       "unexpected file in a widget folder (allowed: README.md, widget.js, widget.json, data.json, "
                       "look.json, screenshots/). Build files like index.html or preview.json don't belong in the repo")
        sdir = os.path.join(wdir, "screenshots")
        if os.path.isdir(sdir):
            for dirpath, dirnames, filenames in os.walk(sdir):
                for fn in filenames:
                    if fn != "README.md" and os.path.splitext(fn)[1].lower() not in IMAGE_EXTS:
                        report.add("structure", os.path.join(dirpath, fn), None,
                                   "only images and README.md belong in screenshots/")
        # widget.json shape
        wj = load_json(os.path.join(wdir, "widget.json"), report) if "widget.json" in present else None
        if "widget.json" in present and wj is not _INVALID_JSON:
            if not isinstance(wj, dict):
                report.add("structure", os.path.join(wdir, "widget.json"), None, "widget.json must be an object")
            else:
                for key, kind in WIDGET_JSON_KEYS.items():
                    if key not in wj:
                        report.add("structure", os.path.join(wdir, "widget.json"), None, f"missing \"{key}\"")
                    elif not isinstance(wj[key], kind):
                        report.add("structure", os.path.join(wdir, "widget.json"), None,
                                   f"\"{key}\" should be a {kind.__name__}, not {type(wj[key]).__name__}")
                check_manifest(os.path.join(wdir, "widget.json"), wj, present, report)
                if "connector" not in wj:
                    report.add("structure", os.path.join(wdir, "widget.json"), None, "missing \"connector\" (use null)")
                if isinstance(wj.get("name"), str) and wj["name"].strip():
                    names[folder] = wj["name"]
                elif "name" in wj:
                    report.add("structure", os.path.join(wdir, "widget.json"), None, "\"name\" is empty")
        # README title matches
        if os.path.isfile(os.path.join(wdir, "README.md")) and folder in names:
            first = (read_text(os.path.join(wdir, "README.md")) or "").split("\n", 1)[0].strip()
            want = f"# {m.group(1)} {names[folder]}"
            if first != want:
                report.add("structure", os.path.join(wdir, "README.md"), 1,
                           f"first line should be {want!r} (from widget.json), found {first!r}")
        # widget.js
        js = os.path.join(wdir, "widget.js")
        if os.path.isfile(js):
            src = read_text(js) or ""
            if not src.strip():
                report.add("structure", js, None, "widget.js is empty")
            elif not re.search(r"(?m)^\s*widget\s*=", lex_js(src)[0]):
                report.add("structure", js, None, "widget.js never sets `widget = { ... }`")
            js_files.append(js)
    if node and js_files:
        for js, line, detail in js_syntax_errors(node, js_files):
            report.add("structure", js, line, f"JavaScript syntax error: {detail}")
    for num, folders in sorted(numbers.items()):
        if len(folders) > 1:
            report.add("structure", "widgets", None, f"number {num} is used by more than one folder: {', '.join(folders)}")
    nums = sorted(int(n) for n in numbers)
    if nums:
        missing = sorted(set(range(1, nums[-1] + 1)) - set(nums))
        if missing:
            # Batches are built side by side, so a later batch can open before an earlier one merges.
            # A gap is fine for now; repeats and order are still errors.
            report.note("widget numbers skip " + ", ".join(f"{x:03d}" for x in missing) +
                        " (fine while another batch is still open)")
    # gallery
    rows = gallery_rows(root, report)
    if rows is None:
        return
    readme = os.path.join(root, "README.md")
    last = 0
    listed = {}
    for r in rows:
        n = int(r["num"])
        if n <= last:
            report.add("structure", readme, r["line"], f"gallery row {r['num']} is out of order (it comes after {last:03d})")
        last = max(last, n)
        link = r["link"].rstrip("/")
        folder = os.path.basename(link)
        if link != "widgets/" + folder or not FOLDER_RE.fullmatch(folder) or not os.path.isdir(os.path.join(root, link)):
            report.add("structure", readme, r["line"], f"gallery link {r['link']!r} doesn't point to a widget folder")
            continue
        if not folder.startswith(r["num"] + "-"):
            report.add("structure", readme, r["line"], f"gallery row number {r['num']} doesn't match its folder {folder}")
        if folder in listed:
            report.add("structure", readme, r["line"], f"{folder} is listed twice in the gallery (also line {listed[folder]})")
        listed.setdefault(folder, r["line"])
        if folder in names and r["name"] != names[folder]:
            report.add("structure", readme, r["line"], f"gallery name {r['name']!r} doesn't match widget.json name {names[folder]!r}")
        if not r["what"]:
            report.add("structure", readme, r["line"], "gallery row has no \"What it solves\" text")
    for wdir in widget_dirs(root):
        folder = os.path.basename(wdir)
        if FOLDER_RE.match(folder) and folder not in listed:
            report.add("structure", readme, None, f"{folder} has no row in the README gallery")


def check_commits(root, cfg, report, rng):
    ok_exact = {e.lower() for e in cfg.get("commit_emails", [])}
    ok_suffix = [s.lower() for s in cfg.get("commit_email_suffixes", [])]
    if ".." in rng:
        args = ["git", "-C", root, "log", "--format=%H%x00%ae%x00%ce%x00%B%x1e", rng]
    else:
        args = ["git", "-C", root, "log", "-1", "--format=%H%x00%ae%x00%ce%x00%B%x1e", rng]
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode != 0:
        report.add("commits", None, None, f"couldn't read commits {rng!r}: {r.stderr.strip()}")
        return

    def ok(email):
        e = email.strip().lower()
        return e in ok_exact or any(e.endswith(s) and len(e) > len(s) for s in ok_suffix)

    count = 0
    for rec in r.stdout.split("\x1e"):
        rec = rec.strip("\n")
        if not rec:
            continue
        sha, author, committer, body = (rec.split("\x00", 3) + ["", "", ""])[:4]
        count += 1
        short = sha[:7]
        if not ok(author):
            report.add("commits", None, None, f"commit {short} is authored as a non-allowlisted email (redacted); use your GitHub noreply address")
        if not ok(committer):
            report.add("commits", None, None, f"commit {short} is committed as a non-allowlisted email (redacted); use your GitHub noreply address")
        for m in re.finditer(r"(?im)^(?:co-authored-by|signed-off-by):.*<([^>]*)>", body):
            if not ok(m.group(1)):
                report.add("commits", None, None, f"commit {short} has a trailer with a non-allowlisted email (redacted); use a noreply address")
        for m in EMAIL_RE.finditer(re.sub(r"(?im)^(?:co-authored-by|signed-off-by):.*$", "", body)):
            if m.group(0).lower() not in ok_exact and not ok(m.group(0)):
                report.add("commits", None, None, f"commit {short} message contains a non-allowlisted email address (redacted)")
    if ".." in rng:
        changed = subprocess.run(["git", "-C", root, "diff", "--name-only", rng.replace("...", ".."), "--",
                                  ".github/widget-checks.json"], capture_output=True, text=True)
        if changed.stdout.strip():
            report.note(".github/widget-checks.json changed in these commits: an allowlist was edited, so read that change closely")
    return count


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser(description="Check widgets-c for privacy, personal details and structure.")
    ap.add_argument("--root", default=os.path.abspath(os.path.join(here, "..", "..")))
    ap.add_argument("--config", default=None)
    ap.add_argument("--commits", default=None, help="git range to check commit emails in, e.g. origin/main..HEAD")
    ap.add_argument("--require-tools", action="store_true", help="fail when node or exiftool is missing")
    ap.add_argument("--only", default=None, help="comma-separated checks to run: " + ",".join(CHECKS))
    args = ap.parse_args()
    root = os.path.abspath(args.root)
    cfg_path = args.config or os.path.join(root, ".github", "widget-checks.json")
    try:
        with open(cfg_path, encoding="utf-8") as f:
            cfg = parse_json(f)
    except (OSError, ValueError) as e:
        print(f"can't read the allowlist {cfg_path}: {e}")
        return 1
    report = Report(root)
    ran = set(args.only.split(",")) if args.only else set(CHECKS) - ({"commits"} if not args.commits else set())
    if "privacy" in ran:
        check_privacy(root, cfg, report)
    if "personal" in ran:
        check_personal(root, cfg, report)
    if "screenshots" in ran:
        check_screenshots(root, cfg, report, args.require_tools)
    if "structure" in ran:
        check_structure(root, cfg, report, args.require_tools)
    if "commits" in ran and args.commits:
        check_commits(root, cfg, report, args.commits)
    return report.finish(ran)


if __name__ == "__main__":
    sys.exit(main())
