<?php
$methods = [];
$personal = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $decodedMethods = json_decode($_POST['methods'] ?? '[]', true);
    $decodedPersonal = json_decode($_POST['personal'] ?? '{}', true);
    $allowed = ['general', 'dictionary', 'personal'];
    if (is_array($decodedMethods)) {
        foreach ($decodedMethods as $method) {
            if (is_string($method) && in_array($method, $allowed, true) && !in_array($method, $methods, true)) {
                $methods[] = $method;
            }
        }
    }
    if (is_array($decodedPersonal)) {
        $personal = $decodedPersonal;
    }
}
if (!$methods) {
    header('Location: index.php');
    exit;
}
if (!in_array('personal', $methods, true)) {
    $personal = [];
}
$configJson = json_encode(
    ['methods' => $methods, 'personal' => $personal],
    JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_INVALID_UTF8_SUBSTITUTE
);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PassX Strength — Check Password</title>
  <link rel="stylesheet" href="static/css/style.css?v=20" />
</head>
<body class="page-analyzer">

  <!-- Sticky Top Brand Bar -->
  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a href="index.php" class="brand-lockup" aria-label="PassX Strength Home">
        <span class="brand-emblem" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/>
          </svg>
        </span>
        <span class="brand-title">Pass<span class="brand-x">X</span> <span class="brand-sub">Strength</span></span>
      </a>

      <div class="header-actions">
        <a href="index.php" class="back-pill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>Change methods</span>
        </a>
      </div>
    </div>
  </header>

  <!-- Main Audit Workspace -->
  <main class="workspace">
    <div class="container">

      <!-- Top-Left Intro Header -->
      <section class="analyzer-hero" aria-labelledby="analyzer-title">
        <div class="kicker-row stagger-in" style="--i: 0;">
          <span class="kicker-line" aria-hidden="true"></span>
          <span class="kicker-text">ACTIVE CREDENTIAL AUDIT</span>
        </div>
        <h1 id="analyzer-title" class="display-title stagger-in" style="--i: 1;">Check Your Password Strength</h1>
        <p class="lead-copy stagger-in" style="--i: 2;">
          Inspect a single credential or upload/paste a list of passwords to generate an instant batch security audit report.
        </p>
      </section>

      <!-- Centered Password Entering Workbench -->
      <section class="analyzer-workbench" aria-label="Password inspection console">
        <div class="workbench-topbar stagger-in" style="--i: 3;">
          <div class="selected-checks">
            <span class="checks-label">ACTIVE LAYERS</span>
            <div id="method-chips" class="chips-row"></div>
          </div>

          <!-- Single vs Batch Mode Switcher -->
          <div class="mode-switch" role="tablist" aria-label="Audit input mode">
            <button
              type="button"
              role="tab"
              id="tab-single"
              class="mode-tab is-active"
              aria-selected="true"
              aria-controls="panel-single"
            >
              Single Password
            </button>
            <button
              type="button"
              role="tab"
              id="tab-batch"
              class="mode-tab"
              aria-selected="false"
              aria-controls="panel-batch"
            >
              Batch List (.txt)
            </button>
          </div>
        </div>

        <!-- MODE 1: Single Password Panel -->
        <div id="panel-single" role="tabpanel" aria-labelledby="tab-single" class="password-console stagger-in" style="--i: 4;">
          <div class="password-field-wrap" id="password-field-wrap">
            <span class="key-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </span>
            <label for="password" class="sr-only">Password to inspect</label>
            <input
              id="password"
              type="password"
              placeholder="Enter password to inspect…"
              autocomplete="new-password"
              spellcheck="false"
            />
            <button id="toggle-password" type="button" class="btn-reveal" aria-label="Show password">Show</button>
          </div>

          <!-- Real-Time PortSwigger-Style Live Policy & Suggestion Checklist -->
          <div id="live-checklist-wrap" class="live-checklist-wrap hidden" aria-live="polite">
            <div class="live-status-line is-weak" id="live-status-line">
              <span class="live-status-icon" id="live-status-icon" aria-hidden="true">!</span>
              <span id="live-status-text">The password is too weak</span>
            </div>

            <div class="live-rules-box">
              <p class="live-rules-title">A strong password should contain:</p>
              <ul class="live-rules-list">
                <li class="live-rule" id="rule-length">
                  <span class="rule-marker" aria-hidden="true">•</span>
                  <span>At least 12 characters</span>
                </li>
                <li class="live-rule-group" id="rule-variety">
                  <div class="live-rule-head">
                    <span class="rule-marker" aria-hidden="true">•</span>
                    <span>At least 3 of the following:</span>
                  </div>
                  <ul class="live-subrules">
                    <li class="live-rule" id="rule-lower">
                      <span class="rule-marker" aria-hidden="true">•</span>
                      <span>Lower case letters (a-z)</span>
                    </li>
                    <li class="live-rule" id="rule-upper">
                      <span class="rule-marker" aria-hidden="true">•</span>
                      <span>Upper case letters (A-Z)</span>
                    </li>
                    <li class="live-rule" id="rule-number">
                      <span class="rule-marker" aria-hidden="true">•</span>
                      <span>Numbers (0-9)</span>
                    </li>
                    <li class="live-rule" id="rule-symbol">
                      <span class="rule-marker" aria-hidden="true">•</span>
                      <span>Special characters (e.g. !@#$%^&amp;*)</span>
                    </li>
                  </ul>
                </li>
                <li class="live-rule" id="rule-repeat">
                  <span class="rule-marker" aria-hidden="true">•</span>
                  <span>No more than 2 identical characters in a row</span>
                </li>
              </ul>
            </div>
          </div>

          <div class="console-actions">
            <button id="analyze-btn" type="button" class="btn-proceed">
              <span>Analyze Password</span>
              <svg class="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
            <button id="clear-btn" type="button" class="btn-secondary">Clear</button>
          </div>
        </div>

        <!-- MODE 2: Batch Password List Panel -->
        <div id="panel-batch" role="tabpanel" aria-labelledby="tab-batch" class="batch-console hidden">
          <div class="batch-dropzone" id="batch-dropzone">
            <input type="file" id="batch-file-input" accept=".txt,.csv,text/plain" class="sr-only" />
            <div class="dropzone-copy">
              <span class="dropzone-title">Upload a password list (.txt or .csv)</span>
              <span class="dropzone-sub">One password per line · Parsed directly in browser memory · Up to 100 entries per run</span>
            </div>
            <label for="batch-file-input" class="btn-secondary dropzone-btn">Choose File</label>
          </div>

          <div class="batch-textarea-wrap">
            <div class="batch-meta-row">
              <label for="batch-textarea" class="batch-label">OR PASTE PASSWORDS (ONE PER LINE)</label>
              <span id="batch-line-count" class="batch-counter">0 passwords queued</span>
            </div>
            <textarea
              id="batch-textarea"
              rows="5"
              placeholder="Summer2024!&#10;Rohan@1999&#10;correct-horse-battery-staple&#10;qwerty123"
              spellcheck="false"
              autocomplete="off"
            ></textarea>
          </div>

          <div class="console-actions">
            <button id="batch-analyze-btn" type="button" class="btn-proceed">
              <span>Analyze All Passwords</span>
              <svg class="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
            <button id="batch-clear-btn" type="button" class="btn-secondary">Clear List</button>
          </div>
        </div>

        <div id="error" class="alert-error hidden" role="alert"></div>
        <div id="loading" class="loading-bar hidden" role="status">
          <span class="spinner" aria-hidden="true"></span>
         <span id="loading-text">Running multi-layer security audit…</span>
        </div>

        <!-- Detailed Single or Batch Audit Report -->
        <section id="results" class="results-panel hidden" aria-live="polite"></section>
      </section>

    </div>

    <!-- Centered Bottom Footer with GitHub Credit (Matches index.php) -->
    <footer class="provenance-bar site-bottom-footer stagger-in" style="--i: 5;">
      <div class="provenance-item">
        <span class="pulse-dot" aria-hidden="true"></span>
        <span>Zero-persistence evaluation</span>
      </div>
      <span class="divider" aria-hidden="true">/</span>
      <div class="provenance-item">Memory-only evaluation</div>
      <span class="divider" aria-hidden="true">/</span>
      <div class="provenance-item">
        Built by
        <a
          href="https://github.com/PDEEKSHITHREDDY"
          target="_blank"
          rel="noopener noreferrer"
          class="author-github-link"
          aria-label="Visit PINNINTI DEEKSHITH REDDY on GitHub"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          <span>PINNINTI DEEKSHITH REDDY</span>
        </a>
      </div>
    </footer>
  </main>

  <script id="analysis-config-script">window.ANALYSIS_CONFIG = <?= $configJson ?: '{"methods":[],"personal":{}}' ?>;</script>
  <script src="static/js/main.js?v=21"></script>
</body>
</html>