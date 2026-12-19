"""Local command-line bridge used by the XAMPP/PHP frontend."""
import json
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from analyzer import analyze_password  # noqa: E402


def main() -> int:
    try:
        payload = json.load(sys.stdin)
        password = payload.get("password", "")
        methods = payload.get("methods", [])
        personal = payload.get("personal", {})
        result = analyze_password(password, methods, personal, PROJECT_ROOT / "wordlists")
        sys.stdout.write(json.dumps(result, ensure_ascii=False))
        return 0
    except Exception as exc:  # details go to Apache's error log via PHP, never to the browser
        print(f"Analyzer error: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
