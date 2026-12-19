"""Local Python analysis service for the XAMPP/PHP frontend.

Run from the project root with: python backend\\server.py
The service binds to 127.0.0.1 only and does not log passwords or personal data.
"""
from __future__ import annotations

import json
import math
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
WORDLISTS_DIR = PROJECT_ROOT / "wordlists"
sys.path.insert(0, str(PROJECT_ROOT))

# Importing the package loads the coordinated analysis modules:
# general_analysis -> entropy_analysis + pattern_detection
# dictionary_analysis -> pattern_detection
# personal_analysis -> pattern_detection
# scoring_engine + recommendations are called by analyze_password.
from analyzer import analyze_password  # noqa: E402

HOST = "127.0.0.1"
PORT = 8765
MAX_BODY = 64 * 1024
ALLOWED_METHODS = {"general", "dictionary", "personal"}

LEAKED_CORPUS: set[str] = set()
LEET_MAP = str.maketrans({
    "@": "a",
    "4": "a",
    "8": "b",
    "3": "e",
    "1": "i",
    "!": "i",
    "0": "o",
    "$": "s",
    "5": "s",
    "7": "t",
})


def load_leaked_corpus() -> None:
    """Loads all .txt wordlists in PROJECT_ROOT/wordlists into an O(1) lookup set."""
    global LEAKED_CORPUS
    loaded: set[str] = set()
    WORDLISTS_DIR.mkdir(parents=True, exist_ok=True)

    for txt_file in sorted(WORDLISTS_DIR.glob("*.txt")):
        try:
            with txt_file.open("r", encoding="utf-8", errors="ignore") as f:
                for line in f:
                    entry = line.strip().lower()
                    if entry:
                        loaded.add(entry)
        except OSError:
            pass

    LEAKED_CORPUS = loaded


def score_to_rating(score: int) -> str:
    if score >= 80:
        return "Strong Resilience"
    if score >= 60:
        return "Moderate Resilience"
    if score >= 35:
        return "Vulnerable"
    return "Critical Weakness"


def augment_with_leaked_corpus(password: str, methods: list[str], result: dict) -> dict:
    """Enhances dictionary analysis with fast in-memory breach corpus & mutation checks."""
    if "dictionary" not in methods or not LEAKED_CORPUS:
        return result

    low = password.lower()
    stripped = re.sub(r"^[^a-z]+|[^a-z]+$", "", low)
    deleet = low.translate(LEET_MAP)
    deleet_stripped = re.sub(r"^[^a-z]+|[^a-z]+$", "", deleet)

    extra_findings: list[str] = []
    penalty = 0
    matched = False

    if low in LEAKED_CORPUS:
        matched = True
        penalty = 65
        extra_findings.append(
            f"Exact match found in breached password corpus ({len(LEAKED_CORPUS):,}+ leaked credentials)."
        )
    elif len(stripped) >= 4 and stripped in LEAKED_CORPUS:
        matched = True
        penalty = 40
        extra_findings.append(
            f"Contains frequently breached base word '{stripped}' with predictable prefix/suffix."
        )
    elif deleet in LEAKED_CORPUS or (len(deleet_stripped) >= 4 and deleet_stripped in LEAKED_CORPUS):
        matched = True
        penalty = 45
        extra_findings.append(
            "Matches a known breached password after common leetspeak (@/0/3/1/$) substitution."
        )

    if not matched:
        return result

    dict_section = result.get("dictionary")
    if not isinstance(dict_section, dict):
        dict_section = {}
        result["dictionary"] = dict_section

    dict_section["found"] = True
    dict_section["compromised"] = True
    dict_section["corpus_size"] = len(LEAKED_CORPUS)

    existing_findings = dict_section.get("findings")
    if not isinstance(existing_findings, list):
        existing_findings = []
        dict_section["findings"] = existing_findings

    for msg in extra_findings:
        if msg not in existing_findings:
            existing_findings.append(msg)

    score_key = "score" if "score" in result else ("overall_score" if "overall_score" in result else None)
    if score_key is not None and isinstance(result[score_key], (int, float)):
        new_score = max(0, min(100, int(round(result[score_key])) - penalty))
        result[score_key] = new_score
        if "strength" in result:
            result["strength"] = score_to_rating(new_score)
        if "rating" in result:
            result["rating"] = score_to_rating(new_score)

    recs = result.get("recommendations")
    if isinstance(recs, list):
        advice = "Avoid words or mutations found in public data-breach wordlists; use 4+ unrelated random words."
        if advice not in recs:
            recs.insert(0, advice)

    return result


def _find_numeric_recursive(obj, target_keys: set[str]) -> float | None:
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k.lower() in target_keys and isinstance(v, (int, float)) and not isinstance(v, bool):
                return float(v)
        for v in obj.values():
            found = _find_numeric_recursive(v, target_keys)
            if found is not None:
                return found
    elif isinstance(obj, list):
        for item in obj:
            found = _find_numeric_recursive(item, target_keys)
            if found is not None:
                return found
    return None


def _find_string_recursive(obj, target_keys: set[str]) -> str | None:
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k.lower() in target_keys and isinstance(v, str) and v.strip():
                return v.strip()
        for v in obj.values():
            found = _find_string_recursive(v, target_keys)
            if found is not None:
                return found
    elif isinstance(obj, list):
        for item in obj:
            found = _find_string_recursive(item, target_keys)
            if found is not None:
                return found
    return None


def _format_duration(seconds: float) -> str:
    if seconds < 0.001:
        return "Instant (< 1 ms)"
    if seconds < 1:
        return f"{int(seconds * 1000)} milliseconds"
    if seconds < 60:
        return f"{seconds:.1f} seconds"
    minutes = seconds / 60
    if minutes < 60:
        return f"{minutes:.1f} minutes"
    hours = minutes / 60
    if hours < 24:
        return f"{hours:.1f} hours"
    days = hours / 24
    if days < 365:
        return f"{days:.1f} days"
    years = days / 365.25
    if years < 1_000:
        return f"{years:.1f} years"
    if years < 1_000_000:
        return f"{years / 1_000:.1f} thousand years"
    if years < 1_000_000_000:
        return f"{years / 1_000_000:.1f} million years"
    return "Centuries (1B+ years)"


def ensure_entropy_and_crack_time(password: str, result: dict) -> dict:
    """Guarantees top-level `entropy` (bits) and `crack_time` fields exist in the JSON response."""
    entropy = _find_numeric_recursive(
        result, {"entropy", "entropy_bits", "bits", "shannon_entropy", "pool_entropy"}
    )
    if entropy is None:
        pool = 0
        if re.search(r"[a-z]", password):
            pool += 26
        if re.search(r"[A-Z]", password):
            pool += 26
        if re.search(r"[0-9]", password):
            pool += 10
        if re.search(r"[^A-Za-z0-9]", password):
            pool += 32
        pool = max(pool, 10)
        entropy = round(len(password) * math.log2(pool), 1)

    if result.get("dictionary", {}).get("found"):
        entropy = min(entropy, 18.0)

    result["entropy"] = round(float(entropy), 1)

    crack_time = _find_string_recursive(
        result,
        {
            "crack_time",
            "estimated_crack_time",
            "crack_time_display",
            "offline_crack_time",
            "time_to_crack",
        },
    )
    if crack_time is None or result.get("dictionary", {}).get("found"):
        if result.get("dictionary", {}).get("found"):
            crack_time = "Instant (< 1 ms · dictionary hit)"
        else:
            guesses = (2 ** float(entropy)) / 2
            guesses_per_sec = 10_000_000_000  # 10B guesses/sec (modern GPU cluster)
            crack_time = _format_duration(guesses / guesses_per_sec)

    result["crack_time"] = crack_time
    return result


class AnalysisHandler(BaseHTTPRequestHandler):
    server_version = "LocalPasswordAnalyzer/1.2"

    def _send_json(self, status: int, payload: dict) -> None:
        encoded = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(encoded)

    def do_GET(self) -> None:
        if self.path == "/health":
            self._send_json(
                200,
                {
                    "status": "ok",
                    "engine": "running",
                    "wordlist_entries": len(LEAKED_CORPUS),
                },
            )
        else:
            self._send_json(404, {"error": "Endpoint not found."})

    def do_POST(self) -> None:
        if self.path != "/analyze":
            self._send_json(404, {"error": "Endpoint not found."})
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_json(400, {"error": "Invalid content length."})
            return
        if content_length < 1 or content_length > MAX_BODY:
            self._send_json(413, {"error": "Request is empty or too large."})
            return

        try:
            payload = json.loads(self.rfile.read(content_length).decode("utf-8"))
            if not isinstance(payload, dict):
                raise ValueError("Request must be a JSON object.")
            password = payload.get("password")
            methods = payload.get("methods", [])
            personal = payload.get("personal", {})
            if not isinstance(password, str) or not password:
                self._send_json(400, {"error": "Enter a password to analyze."})
                return
            if len(password) > 1024:
                self._send_json(400, {"error": "Password is too long (maximum 1024 characters)."})
                return
            if not isinstance(methods, list) or not methods:
                self._send_json(400, {"error": "Select at least one analysis method."})
                return
            if any(not isinstance(method, str) or method not in ALLOWED_METHODS for method in methods):
                self._send_json(400, {"error": "Invalid analysis method selected."})
                return
            methods = list(dict.fromkeys(methods))
            if "personal" not in methods or not isinstance(personal, dict):
                personal = {}

            result = analyze_password(password, methods, personal, WORDLISTS_DIR)
            result = augment_with_leaked_corpus(password, methods, result)
            result = ensure_entropy_and_crack_time(password, result)
            self._send_json(200, result)
            print("[OK] Password analysis request completed.", flush=True)
        except (UnicodeDecodeError, json.JSONDecodeError, ValueError) as exc:
            self._send_json(400, {"error": str(exc) or "Invalid JSON request."})
        except Exception as exc:
            # Do not log the request body, password, or personal information.
            print(f"[ERROR] {type(exc).__name__}: {exc}", file=sys.stderr, flush=True)
            self._send_json(
                500,
                {"error": "The Python analysis engine encountered an internal error. Check CMD for details."},
            )

    def log_message(self, fmt: str, *args) -> None:
        # Request paths/status only; never log request bodies or secrets.
        print(f"[HTTP] {self.address_string()} - {fmt % args}", flush=True)


def main() -> None:
    load_leaked_corpus()
    server = ThreadingHTTPServer((HOST, PORT), AnalysisHandler)
    print("=" * 60, flush=True)
    print("Intelligent Password Strength Analyzer - Python Engine", flush=True)
    print(f"Engine status: RUNNING at http://{HOST}:{PORT}", flush=True)
    print(f"Wordlists dir: {WORDLISTS_DIR} ({len(LEAKED_CORPUS):,} entries loaded)", flush=True)
    print("Health check:  http://127.0.0.1:8765/health", flush=True)
    print("Keep this CMD window open while using the XAMPP interface.", flush=True)
    print("Press Ctrl+C to stop the Python engine.", flush=True)
    print("=" * 60, flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Python engine...", flush=True)
    finally:
        server.server_close()
        print("Python engine stopped.", flush=True)


if __name__ == "__main__":
    main()