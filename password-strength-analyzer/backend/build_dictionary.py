from pathlib import Path
import urllib.request

PROJECT_ROOT = Path(__file__).resolve().parent.parent
WORDLISTS_DIR = PROJECT_ROOT / "wordlists"
OUT_FILE = WORDLISTS_DIR / "leaked_passwords.txt"

SOURCES = [
    (
        "SecLists NCSC 100k Most Used Passwords",
        "https://raw.githubusercontent.com/danielmiessler/SecLists/master/Passwords/Common-Credentials/100k-most-used-passwords-NCSC.txt",
    ),
    (
        "SecLists Xato Most Repeatedly Breached Passwords (755k+ duplicates)",
        "https://raw.githubusercontent.com/danielmiessler/SecLists/master/Passwords/Common-Credentials/xato-net-10-million-passwords-dup.txt",
    ),
    (
        "SecLists Xato Top 1,000,000 Breached Passwords",
        "https://raw.githubusercontent.com/danielmiessler/SecLists/master/Passwords/Common-Credentials/xato-net-10-million-passwords-1000000.txt",
    ),
    (
        "SecLists Probable-v2 Top 12,000 Breach-Compiled Passwords",
        "https://raw.githubusercontent.com/danielmiessler/SecLists/master/Passwords/Common-Credentials/probable-v2-top12000.txt",
    ),
]


def main() -> None:
    WORDLISTS_DIR.mkdir(parents=True, exist_ok=True)
    unique_passwords: set[str] = set()

    for label, url in SOURCES:
        print(f"Downloading: {label}...")
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "PassX-Dictionary-Builder/1.0"})
            with urllib.request.urlopen(req, timeout=45) as resp:
                raw = resp.read().decode("utf-8", errors="ignore")
                before = len(unique_passwords)
                for line in raw.splitlines():
                    pwd = line.strip().lower()
                    if pwd:
                        unique_passwords.add(pwd)
                print(f"  -> Added {len(unique_passwords) - before:,} new entries (Total: {len(unique_passwords):,})")
        except Exception as exc:
            print(f"  [!] Failed to fetch {label}: {exc}")

    sorted_pwds = sorted(unique_passwords, key=lambda s: (len(s), s))
    with OUT_FILE.open("w", encoding="utf-8") as f:
        for pwd in sorted_pwds:
            f.write(pwd + "\n")

    print(f"\nDone! Saved {len(sorted_pwds):,} unique breached passwords to:\n  {OUT_FILE}")


if __name__ == "__main__":
    main()