from pathlib import Path
import re
from .pattern_detection import normalize_leet

MAX_LINE_LENGTH = 256
COMMON_VARIATIONS = ("", "1", "12", "123", "1234", "!", "@", "1!", "123!")

def _iter_words(path):
    # Stream line-by-line; do not load multi-GB wordlists into RAM.
    try:
        with path.open("r", encoding="utf-8", errors="ignore") as handle:
            for line in handle:
                word = line.strip()
                if word and len(word) <= MAX_LINE_LENGTH:
                    yield word
    except (OSError, PermissionError):
        return

def _files(root):
    root = Path(root)
    if not root.exists():
        return []
    return sorted(p for p in root.rglob("*") if p.is_file() and p.suffix.lower() in {".txt", ".lst", ".dic"})

def get_wordlist_status(root):
    entries = []
    for path in _files(root):
        try:
            entries.append({"name": str(path.relative_to(root)), "available": True, "bytes": path.stat().st_size})
        except OSError:
            pass
    return {"loaded_files": entries, "note": "Files are streamed and checked during each request. A file is not reported as checked unless it was readable."}

def analyze_dictionary(password, root):
    normalized = normalize_leet(password).lower()
    p_lower = password.lower()
    checked, matches = [], []
    for path in _files(root):
        readable = False
        try:
            with path.open("r", encoding="utf-8", errors="ignore") as handle:
                for line in handle:
                    word = line.strip()
                    if not word or len(word) > MAX_LINE_LENGTH:
                        continue
                    readable = True
                    w = word.lower()
                    # Exact, embedded word, and common suffix/prefix variation checks.
                    if p_lower == w:
                        matches.append({"wordlist": str(path.relative_to(root)), "type": "Exact match", "matched_term": word})
                        break
                    if len(w) >= 4 and (w in normalized or w in p_lower):
                        matches.append({"wordlist": str(path.relative_to(root)), "type": "Dictionary word embedded", "matched_term": word})
                        break
                    if len(w) >= 4 and normalized.startswith(w) and normalized[len(w):] in {"1","12","123","1234","!","@","123!"}:
                        matches.append({"wordlist": str(path.relative_to(root)), "type": "Predictable variation", "matched_term": word})
                        break
        except (OSError, PermissionError):
            continue
        if readable:
            checked.append(str(path.relative_to(root)))
    return {
        "checked_wordlists": checked,
        "match_found": bool(matches),
        "matches": matches,
        "status": "Matched" if matches else ("No match in readable local wordlists" if checked else "No readable wordlists found"),
        "explanation": "A match indicates the password or a recognizable dictionary component is present in a local wordlist." if matches else "No match was found in the readable wordlists listed. This is not proof the password is absent from breach data."
    }
