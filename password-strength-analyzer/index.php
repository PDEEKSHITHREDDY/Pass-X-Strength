<?php
session_start();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PassX Strength — Password Strength Analyzer</title>
  <link rel="stylesheet" href="static/css/style.css?v=21" />
</head>
<body class="page-index">
<body class="page-index">

  <!-- Single-Color Brand Splash Screen (Auto-exits in 2s or on cursor movement) -->
  <div id="passx-splash" class="passx-splash" aria-hidden="true">
    <div class="splash-stage" id="splash-stage">
      <div class="splash-emblem">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/>
        </svg>
      </div>
      <div class="splash-wordmark">
        Pass<span class="brand-x">X</span> <span class="brand-sub">Strength</span>
      </div>
      <div class="splash-progress-track">
        <div class="splash-progress-bar"></div>
      </div>
    </div>
  </div>
  <!-- Sticky Header aligned to shared 1200px container -->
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

      <div class="header-meta" aria-hidden="true">
      </div>
    </div>
  </header>

  <!-- Main Workspace -->
  <main class="workspace">
    <div class="container">

      <!-- Left-Aligned Hero + Right Live Demo Widget -->
      <section class="hero-grid" aria-labelledby="page-title">
        <div class="hero-copy">
          <div class="kicker-row stagger-in" style="--i: 0;">
            <span class="kicker-line" aria-hidden="true"></span>
            <span class="kicker-text">PASSWORD INSPECTION</span>
          </div>
          <h1 id="page-title" class="display-title stagger-in" style="--i: 1;">Password Strength Analyzer</h1>
          <p class="lead-copy stagger-in" style="--i: 2;">
            Select the inspection layers below to evaluate password resilience against structural entropy flaws, leaked breach wordlists, and targeted personal profiling attacks.
          </p>
        </div>

        <!-- Decorative Live Simulation Widget -->
        <aside class="hero-demo stagger-in" style="--i: 2;" aria-hidden="true">
          <div class="demo-window">
            <div class="demo-topbar">
              <span class="demo-dots"><i></i><i></i><i></i></span>
              
            </div>

            <div class="demo-input-box">
              <svg class="demo-lock-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <span class="demo-typed" id="demo-typed-text"></span><span class="demo-caret">|</span>
            </div>

            <div class="demo-meter-head">
              <span class="demo-meter-label">ESTIMATED RESILIENCE</span>
              <span class="demo-status-badge" id="demo-status-badge" data-level="weak">Weak</span>
            </div>

            <div class="demo-meter-track">
              <div class="demo-meter-fill" id="demo-meter-fill" data-level="weak"></div>
            </div>

            <div class="demo-tags" id="demo-tags">
              <span class="demo-tag" data-tag="dict">dictionary word</span>
              <span class="demo-tag" data-tag="year">year pattern</span>
              <span class="demo-tag" data-tag="suffix">common suffix</span>
            </div>
          </div>
        </aside>
      </section>

      <!-- Multi-Select Layer Form (Left-Aligned with Hero) -->
      <section class="audit-section" aria-label="Configure inspection layers">
        <form action="analyzer.php" method="POST" id="passx-form" class="audit-form" novalidate>
          <input type="hidden" name="methods" id="methods-payload" value='["general"]' />
          <input type="hidden" name="personal" id="personal-payload" value="{}" />

          <div class="module-stack" id="module-stack" role="group" aria-label="Select analysis checks">

            <label class="module-card stagger-in" style="--i: 3;" for="opt-general">
              <input
                type="checkbox"
                id="opt-general"
                value="general"
                class="module-input sr-only"
                checked
              />
              <span class="checkbox-box" aria-hidden="true">
                <svg class="check-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline class="check-path" points="20 6 9 17 4 12"></polyline>
                </svg>
              </span>
              <span class="module-details">
                <span class="module-name">General Password Analysis</span>
                <span class="module-summary">Evaluates bit-entropy, character space diversity, and predictable keyboard or sequence patterns.</span>
              </span>
              <span class="module-code" aria-hidden="true">01</span>
            </label>

            <label class="module-card stagger-in" style="--i: 4;" for="opt-dictionary">
              <input
                type="checkbox"
                id="opt-dictionary"
                value="dictionary"
                class="module-input sr-only"
              />
              <span class="checkbox-box" aria-hidden="true">
                <svg class="check-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline class="check-path" points="20 6 9 17 4 12"></polyline>
                </svg>
              </span>
              <span class="module-details">
                <span class="module-name">Hacker Dictionaries ,Wordlists &amp; Breached Passwords</span>
                <span class="module-summary">Cross-references local RockYou, SecLists, and custom breach corpora for known exposures.</span>
              </span>
              <span class="module-code" aria-hidden="true">02</span>
            </label>

            <label class="module-card stagger-in" style="--i: 5;" for="opt-personal">
              <input
                type="checkbox"
                id="opt-personal"
                value="personal"
                class="module-input sr-only"
              />
              <span class="checkbox-box" aria-hidden="true">
                <svg class="check-svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline class="check-path" points="20 6 9 17 4 12"></polyline>
                </svg>
              </span>
              <span class="module-details">
                <span class="module-name">Personal Information Analysis</span>
                <span class="module-summary">Detects targeted credential guessing using names, handles, dates, and custom identifiers.</span>
              </span>
              <span class="module-code" aria-hidden="true">03</span>
            </label>

          </div>

          <!-- Expandable Personal Context Drawer -->
          <div id="personal-drawer" class="personal-drawer hidden" aria-hidden="true">
            <div class="drawer-header">
              <span class="drawer-badge">03 · TARGETED CONTEXT</span>
              <span class="drawer-hint">Optional hints checked locally against your password</span>
            </div>
            <div class="drawer-grid">
              <div class="field-group">
                <label for="p-name">Full Name / Nickname</label>
                <input type="text" id="p-name" placeholder="e.g. Rohan Sharma" autocomplete="off" />
              </div>
              <div class="field-group">
                <label for="p-username">Username / Handle</label>
                <input type="text" id="p-username" placeholder="e.g. rohan_sec" autocomplete="off" />
              </div>
              <div class="field-group">
                <label for="p-dob">Birth Date / Year</label>
                <input type="text" id="p-dob" placeholder="e.g. 2006 or 14-08-2006" autocomplete="off" />
              </div>
              <div class="field-group">
                <label for="p-keywords">Keywords (comma-separated)</label>
                <input type="text" id="p-keywords" placeholder="e.g. hyderabad, pet, college" autocomplete="off" />
              </div>
            </div>
          </div>

          <p id="selection-warning" class="selection-warning" role="alert" aria-live="polite"></p>

          <!-- Continue CTA + Animated Layer Counter & 3-Segment Progress Bar -->
          <div class="action-footer stagger-in" style="--i: 6;">
            <button type="submit" class="btn-proceed" id="continue-btn">
              <span>Continue to Analyzer</span>
              <svg class="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>

            <div class="status-cluster">
              <div class="layer-meter" aria-live="polite">
                <div class="counter-readout">
                  <span class="roll-digit-wrap"><span class="roll-digit" id="active-count-num">1</span></span>
                  <span>of 3 layers active</span>
                </div>
                <div class="segment-bar" aria-hidden="true">
                  <span class="segment is-filled"></span>
                  <span class="segment"></span>
                  <span class="segment"></span>
                </div>
              </div>
              <button type="button" class="btn-link" id="toggle-all-btn">Select all</button>
            </div>
          </div>
        </form>

        <!-- Trust Row with Ripple Pulse -->
      
      </section>

      <!-- Scroll-Revealed Editorial Section -->
      <section class="editorial-band" aria-labelledby="how-heading">
        <div class="editorial-split">
          <!-- Left Column: Narrative + Wipe Highlight -->
          <div class="editorial-narrative">
            <h2 id="how-heading" class="editorial-heading scroll-reveal">
              How this analyzer<br />
              <span class="title-highlight" id="highlight-phrase">scores a password</span>
            </h2>

            <p class="scroll-reveal">
              Attackers don't guess one character at a time. They start with lists of leaked passwords, then dictionary words with capitals, years, and a symbol stuck on the end, then keyboard runs, dates, and personal names—falling back to pure brute force only at the very end.
            </p>

            <p class="scroll-reveal">
              <strong>PassX Strength</strong> mirrors real-world cracking pipelines across three isolated local layers: mathematical entropy &amp; pattern detection, offline <code>RockYou</code> / <code>SecLists</code> breach corpus matching, and targeted personal OSINT profiling.
            </p>

            <p class="scroll-reveal">
              Crack resistance also depends on how a service hashes credentials. A rate-limited login slows online guessing, whereas a leaked database hashed with fast algorithms lets modern GPUs test billions of candidates per second.
            </p>
          </div>

          <!-- Right Column: "What leaves your device" Card -->
          <div class="editorial-ledger scroll-reveal" id="leaves-card">
            <div class="ledger-panel">
              <h3 class="ledger-title">What leaves your device</h3>

              <dl class="ledger-list">
                <div class="ledger-row" style="--row-i: 0;">
                  <dt>Password you type</dt>
                  <dd class="status-safe">
                    <svg class="lock-anim" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path class="lock-shackle" d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                    <span>Never leaves</span>
                  </dd>
                </div>

                <div class="ledger-row" style="--row-i: 1;">
                  <dt>Strength score &amp; patterns</dt>
                  <dd class="status-local">
                    <span class="local-pulse" aria-hidden="true"></span>
                    <span>Computed locally</span>
                  </dd>
                </div>

                <div class="ledger-row" style="--row-i: 2;">
                  <dt>Personal keywords box</dt>
                  <dd class="status-safe">
                    <svg class="lock-anim" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path class="lock-shackle" d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                    <span>Never leaves</span>
                  </dd>
                </div>

                <div class="ledger-row" style="--row-i: 3;">
                  <dt>Wordlist &amp; breach lookup</dt>
                  <dd class="status-local">
                    <span class="local-pulse" aria-hidden="true"></span>
                    <span>Computed locally</span>
                  </dd>
                </div>

                <div class="ledger-row" style="--row-i: 4;">
                  <dt>Logs, telemetry &amp; cookies</dt>
                  <dd class="status-safe">
                    <svg class="lock-anim" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path class="lock-shackle" d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                    <span>Never leaves</span>
                  </dd>
                </div>
              </dl>
            </div>

            <p class="ledger-footnote">
              All inspection runs in volatile memory on your local machine. Add custom <code>.txt</code> wordlists anytime inside <code>wordlists/custom/</code> for tailored offline audits.
            </p>
          </div>
        </div>

        <!-- Accessible Grid-Animated FAQ Accordion -->
        <div class="faq-block scroll-reveal">
          <div class="faq-header">
            <span class="kicker-text">FREQUENTLY ASKED QUESTIONS</span>
            <h2 class="faq-heading">Common questions about security & privacy</h2>
          </div>

          <div class="faq-list">
            <div class="faq-item is-open">
              <h3 class="faq-heading-wrap">
                <button
                  type="button"
                  class="faq-trigger"
                  aria-expanded="true"
                  aria-controls="faq-panel-1"
                  id="faq-btn-1"
                >
                  <span>Is my password ever sent over the internet or saved to a database?</span>
                  <span class="faq-icon" aria-hidden="true">+</span>
                </button>
              </h3>
              <div
                id="faq-panel-1"
                class="faq-panel"
                role="region"
                aria-labelledby="faq-btn-1"
              >
                <div class="faq-panel-inner">
                  <p>
                    No. PassX Strength operates on a strict zero-persistence architecture. Passwords are evaluated strictly in volatile memory and are never stored in any database, written to disk, or logged.
                  </p>
                </div>
              </div>
            </div>

            <div class="faq-item">
              <h3 class="faq-heading-wrap">
                <button
                  type="button"
                  class="faq-trigger"
                  aria-expanded="false"
                  aria-controls="faq-panel-2"
                  id="faq-btn-2"
                >
                  <span>Why combine Hacker Dictionaries with General Password Analysis?</span>
                  <span class="faq-icon" aria-hidden="true">+</span>
                </button>
              </h3>
              <div
                id="faq-panel-2"
                class="faq-panel"
                role="region"
                aria-labelledby="faq-btn-2"
              >
                <div class="faq-panel-inner">
                  <p>
                    A password can satisfy uppercase, symbol, and length rules while still appearing verbatim—or with predictable leetspeak substitutions—inside leaked corpora like RockYou or SecLists.
                  </p>
                </div>
              </div>
            </div>

            <div class="faq-item">
              <h3 class="faq-heading-wrap">
                <button
                  type="button"
                  class="faq-trigger"
                  aria-expanded="false"
                  aria-controls="faq-panel-3"
                  id="faq-btn-3"
                >
                  <span>How does Personal Information Analysis catch targeted guessing?</span>
                  <span class="faq-icon" aria-hidden="true">+</span>
                </button>
              </h3>
              <div
                id="faq-panel-3"
                class="faq-panel"
                role="region"
                aria-labelledby="faq-btn-3"
              >
                <div class="faq-panel-inner">
                  <p>
                   Targeted attacks build custom dictionaries from names, usernames, birth years, cities, and institution keywords. Layer 03 checks reversed, partial, and leetspeak mutations of those hints in real time.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
    <!-- Site Footer with GitHub Credit -->
      <footer class="provenance-bar site-bottom-footer">
        <div class="provenance-item">
          <span class="pulse-dot" aria-hidden="true"></span>
          <span>Offline Local Audit Engine</span>
        </div>
        <span class="divider" aria-hidden="true">/</span>
        <div class="provenance-item">PassX Strength</div>
        <span class="divider" aria-hidden="true">/</span>
        <div class="provenance-item">
          Built by
          <a
            href="https://github.com/PDEEKSHITHREDDY"
            target="_blank"
            rel="noopener noreferrer"
            class="author-github-link"
            aria-label="Visit Your Name on GitHub"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>
            <span>PINNINTI DEEKSHITH REDDY</span>
          </a>
        </div>
      </footer>
  </main>

  <script src="static/js/main.js?v=21"></script>
</body>
</html>