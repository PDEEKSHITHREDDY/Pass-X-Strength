"""Match password fragments against user-supplied personal details."""
import re
from datetime import datetime
from .pattern_detection import normalize_leet


def _clean(value):
    """Normalize text for comparison while retaining only ASCII letters/digits."""
    return re.sub(r"[^a-z0-9]", "", str(value or "").casefold())


def _password_forms(password):
    raw = str(password or "")
    return {
        "plain": _clean(raw),
        "leet": _clean(normalize_leet(raw)),
        "digits": re.sub(r"\D", "", raw),
        "raw": raw,
    }


def analyze_personal(password, info):
    forms = _password_forms(password)
    found = []
    combinations = []
    details = []

    fields = [
        ("First name", info.get("first_name")),
        ("Last name", info.get("last_name")),
        ("Username", info.get("username")),
        ("Nickname", info.get("nickname")),
    ]
    keywords = info.get("keywords", [])
    if isinstance(keywords, str):
        keywords = re.split(r"[,;\n]", keywords)
    if isinstance(keywords, (list, tuple)):
        fields.extend(("Personal keyword", item) for item in keywords if str(item).strip())

    for label, raw_value in fields:
        original = str(raw_value or "").strip()
        term = _clean(original)
        # Ignore very short values: matching these creates too many false positives.
        if len(term) < 3:
            continue

        candidates = {term: "direct match", term[::-1]: "reversed match"}
        leet_term = _clean(normalize_leet(original))
        if leet_term:
            candidates[leet_term] = "common character substitution"

        matched_as = None
        for candidate, match_type in candidates.items():
            if candidate and (candidate in forms["plain"] or candidate in forms["leet"]):
                matched_as = match_type
                break

        if matched_as:
            display_value = original[:64]
            found.append(f"{label} detected: {display_value}")
            details.append({"field": label, "value": display_value, "match_type": matched_as})

            # Check the original value in the raw password to explain common structures.
            escaped = re.escape(original)
            if re.search(escaped + r"[\W_]*\d+", forms["raw"], re.IGNORECASE) or re.search(
                r"\d+[\W_]*" + escaped, forms["raw"], re.IGNORECASE
            ):
                combinations.append(f"{label} combined with numbers")
            if re.search(escaped + r"[\W_]+", forms["raw"], re.IGNORECASE):
                combinations.append(f"{label} combined with a symbol or separator")
            if matched_as == "reversed match":
                combinations.append(f"{label} appears reversed")
            if matched_as == "common character substitution":
                combinations.append(f"{label} uses a predictable character substitution")

    # Date of birth: accept ISO date input and common day/month/year formats.
    dob = str(info.get("dob") or "").strip()
    if dob:
        date_candidates = set()
        parsed = None
        for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%m/%d/%Y", "%d-%m-%y", "%d/%m/%y"):
            try:
                parsed = datetime.strptime(dob, fmt)
                break
            except ValueError:
                continue
        if parsed:
            date_candidates.update({
                (str(parsed.year), "birth year"),
                (parsed.strftime("%d%m%Y"), "date of birth (DDMMYYYY)"),
                (parsed.strftime("%d%m"), "date of birth (DDMM)"),
                (parsed.strftime("%m%d"), "date of birth (MMDD)"),
                (parsed.strftime("%y"), "birth year (two-digit)"),
            })
        digits = re.sub(r"\D", "", dob)
        if len(digits) >= 4:
            date_candidates.add((digits, "date of birth digits"))

        for candidate, description in sorted(date_candidates, key=lambda item: -len(item[0])):
            if len(candidate) >= 2 and candidate in forms["digits"]:
                found.append(f"Date of birth detected: {description}")
                details.append({"field": "Date of birth", "value": description, "match_type": "numeric date component"})
                if len(candidate) == 4 or "year" in description:
                    combinations.append("Birth year appears in the password")
                else:
                    combinations.append("Date-of-birth digits appear in the password")
                break

    found = list(dict.fromkeys(found))
    combinations = list(dict.fromkeys(combinations))
    return {
        "detected": found,
        "matches": details,
        "combinations": combinations,
        "risk_explanation": (
            "The password includes information you supplied. Names, usernames, nicknames and dates can be discovered or guessed by people who know you or through public information."
            if found else
            "No supplied personal detail was detected. This check only evaluates the information you provided; spelling changes and missing details can affect the result."
        ),
    }
