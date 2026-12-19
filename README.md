[passx_strength_readme.md](https://github.com/user-attachments/files/36587927/passx_strength_readme.md)
# PassX Strength

**PassX Strength** is a multi-layer, zero-persistence password strength analyzer and batch credential auditing tool. It evaluates passwords strictly in volatile memory against structural heuristics, nearly **1 million unique breached passwords**, and optional personal-context mutations—without storing, logging, or transmitting credentials to external APIs.

---

## Features

- **Multi-Layer Inspection Engine**
  - **01 · General Password Analysis:** Evaluates length, character-set diversity (`a–z`, `A–Z`, `0–9`, symbols), repetition, entropy (bits), and estimated offline GPU crack time (assuming $10^{10}$ guesses/sec).
  - **02 · Hacker Dictionaries & Wordlists:** Performs $O(1)$ in-memory lookups against **984,801 unique breached passwords** (compiled from SecLists NCSC 100k, Xato Top 1M, and Xato duplicates), including exact matches, stripped root-word matches, and leetspeak normalization (`@`/`4`→`a`, `0`→`o`, `3`→`e`, `1`/`!`→`i`, `$`/`5`→`s`, `7`→`t`, `8`→`b`).
  - **03 · Personal Information Analysis:** Detects targeted password guessing patterns using optional user-provided hints (name, username, DOB, keywords) across reversed, partial, and leetspeak mutations.
- **Real-Time Typing Checklist:** Instant PortSwigger-inspired live policy feedback checking minimum length (12+ chars), 3-of-4 character classes, and no more than 2 identical characters in a row as you type.
- **Batch Wordlist Audit Mode:** Upload a `.txt` or `.csv` file (or paste up to 100 passwords line-by-line) to generate a consolidated audit report featuring KPI summaries, strength filtering, password masking/reveal toggles, and browser-side CSV export.
- **Polished UI/UX:** Clean `#E2EDF0` fluid full-screen layout with a single-color interactive brand splash screen (auto-dismisses after 2s or on cursor movement), staggered animations, and responsive design.

---

## Tech Stack

- **Frontend:** HTML5, CSS3 (custom properties, grid/flexbox, keyframe animations), Vanilla JavaScript
- **Backend Bridge:** PHP (XAMPP-compatible)
- **Analysis Engine:** Python 3 (`http.server` threading server bound to `127.0.0.1:8765`)

---

## Project Structure

```text
password-strength-analyzer/
├── analyzer/                  # Core coordinated analysis modules
├── api/
│   └── analyze.php            # PHP bridge forwarding requests to Python engine
├── backend/
│   ├── server.py              # Local Python HTTP engine (127.0.0.1:8765)
│   └── build_dictionary.py    # One-time SecLists corpus builder script
├── static/
│   ├── css/style.css          # Design system, animations, responsive layout
│   └── js/main.js             # Splash screen, live checklist, single & batch audit UI
├── wordlists/
│   └── leaked_passwords.txt   # Deduplicated breached password corpus (984,801 entries)
├── analyzer.php               # Single & batch password audit workbench
├── index.php                  # Landing page & inspection layer selector
└── README.md
```

---

## Getting Started

### Prerequisites
- **PHP** (via [XAMPP](https://www.apachefriends.org/) or built-in PHP server)
- **Python 3.10+**

### 1. Clone the Repository
```bash
git clone https://github.com/PDEEKSHITHREDDY/password-strength-analyzer.git
cd password-strength-analyzer
```

### 2. Build the Breached Password Corpus (Optional)
If `wordlists/leaked_passwords.txt` is not included in the repository (due to GitHub file size limits), run the builder script once while online to download and deduplicate the corpus:
```bash
python backend/build_dictionary.py
```
This downloads **SecLists NCSC 100k**, **Xato Most Repeatedly Breached**, and **Xato Top 1,000,000** lists and saves **984,801 unique entries** to `wordlists/leaked_passwords.txt`.

### 3. Start the Python Analysis Engine
Keep this terminal open while using the app:
```bash
python backend/server.py
```
Verify the engine is running by opening:
```text
http://127.0.0.1:8765/health
```

### 4. Launch the Web Interface
Place the project folder inside your XAMPP `htdocs` directory (`C:\xampp\htdocs\password-strength-analyzer`), start **Apache** in the XAMPP Control Panel, and open:
```text
http://localhost/password-strength-analyzer/
```

---

## Privacy & Security Architecture

- **Zero-Persistence Evaluation:** Passwords are evaluated exclusively in volatile memory and are never written to disk, databases, or log files.
- **Loopback-Only Engine:** `backend/server.py` binds strictly to `127.0.0.1:8765` and logs only HTTP request paths/status codes—never request bodies, passwords, or personal hints.
- **Client-Side Batch Processing:** Uploaded `.txt`/`.csv` files are parsed directly in the browser via `FileReader`, and CSV exports are generated locally without server-side file storage.

---



## Author

**PINNINTI DEEKSHITH REDDY**  
GitHub: [@PDEEKSHITHREDDY](https://github.com/PDEEKSHITHREDDY)
