# Intelligent Password Strength Analyzer — XAMPP + CMD Python Engine

This version serves the interface with XAMPP/PHP and runs the Python analysis engine as a separate, continuously running local process in Windows CMD. It does not use Flask and does not require MySQL or third-party Python packages.

## Requirements

- Windows with XAMPP (Apache + PHP)
- Python 3.10 or newer
- PHP stream wrappers enabled (`allow_url_fopen=On`, normally the XAMPP default)

## Install

1. Extract the `password-strength-analyzer` folder into `C:\xampp\htdocs\`.
2. Start **Apache** in XAMPP. MySQL is not needed.
3. Open CMD and run:

   ```bat
   cd C:\xampp\htdocs\password-strength-analyzer
   python --version
   python backend\server.py
   ```

4. Keep that CMD window open. It should show `Engine status: RUNNING at http://127.0.0.1:8765`.
5. Open the interface in your browser:

   `http://localhost/password-strength-analyzer/`

6. Select the checks, continue, enter a dummy password, and click **Analyze Password**. PHP sends the request to the Python engine running in CMD, and the results are returned to the page.

## Stop the Python engine

Focus the CMD window running the engine and press `Ctrl+C`. Restart it with `python backend\server.py` when needed.

## Check whether the engine is running

Open `http://127.0.0.1:8765/health`. A running engine returns:

```json
{"status":"ok","engine":"running"}
```

## Python modules loaded by the engine

Run `python backend\server.py` once. The package imports and coordinates the modules automatically:

- `analyzer/general_analysis.py` — general password characteristics
- `analyzer/entropy_analysis.py` — entropy estimation, used by general analysis
- `analyzer/pattern_detection.py` — predictable-pattern and substitution checks
- `analyzer/dictionary_analysis.py` — local wordlist matching
- `analyzer/personal_analysis.py` — matching supplied personal information
- `analyzer/scoring_engine.py` — combines section results into a score
- `analyzer/recommendations.py` — creates recommendations
- `analyzer/__init__.py` — coordinates the analysis modules

You do **not** run each module separately. The main engine imports and calls the relevant modules when a request arrives. All selected analysis methods run as part of the same request.

## Run the automated tests

Open a second CMD window in the project folder and run:

```bat
python -m unittest discover -s tests -v
```

## Troubleshooting

- **Python is not recognized:** install Python from https://www.python.org/downloads/ and enable **Add Python to PATH**, then reopen CMD.
- **Address already in use:** another process is already using port `8765`. Stop the other instance before starting this one.
- **Browser says Python engine is not running:** make sure the CMD window is still open and displays `RUNNING`.
- **PHP cannot connect to Python:** in XAMPP's `php.ini`, check that `allow_url_fopen=On`, save, and restart Apache.
- **Port/firewall:** the service binds only to `127.0.0.1`; it is intended for local use only.

## Privacy and safety

- The Python service listens only on the local loopback interface (`127.0.0.1`), not on the LAN.
- Passwords and personal details are sent from PHP to Python over the local machine and are not written to a database or logged by the Python server.
- CMD logs request completion and errors only; it does not print password values or personal details.
- Use dummy passwords for testing and screenshots. Do not test a real account password in a development project.
- Do not expose this development setup to the public internet.
