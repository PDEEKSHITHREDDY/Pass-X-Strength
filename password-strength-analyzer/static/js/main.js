document.addEventListener("DOMContentLoaded", () => {
  initSplashScreen();
  initStickyHeader();
  initHeroDemo();
  initSelectionPage();
  initScrollReveals();
  initFaqAccordion();
  initAnalyzerPage();
});

/* =========================================================
   Single-Color Brand Splash Screen (2s Timer + Cursor Move)
   ========================================================= */
function initSplashScreen() {
  const splash = document.getElementById("passx-splash");
  const stage = document.getElementById("splash-stage");
  if (!splash || !stage) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alreadyShown = sessionStorage.getItem("passx_splash_seen") === "1";

  if (prefersReduced || alreadyShown) {
    splash.remove();
    return;
  }

  let dismissed = false;
  let initialX = null;
  let initialY = null;

  function dismissSplash() {
    if (dismissed) return;
    dismissed = true;
    sessionStorage.setItem("passx_splash_seen", "1");
    splash.classList.add("is-hidden");
    window.setTimeout(() => splash.remove(), 600);
  }

  // 1. Auto-dismiss after 2 seconds
  const autoTimer = window.setTimeout(dismissSplash, 2000);

  // 2. React to cursor movement (parallax tilt) and exit once cursor moves
  splash.addEventListener("mousemove", (e) => {
    if (initialX === null) {
      initialX = e.clientX;
      initialY = e.clientY;
    }

    const dx = e.clientX - initialX;
    const dy = e.clientY - initialY;

    const offsetX = (e.clientX / window.innerWidth - 0.5) * 24;
    const offsetY = (e.clientY / window.innerHeight - 0.5) * 24;
    stage.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;

    if (Math.hypot(dx, dy) > 18) {
      window.clearTimeout(autoTimer);
      window.setTimeout(dismissSplash, 220);
    }
  });

  // Also dismiss immediately on click or touch
  splash.addEventListener("click", () => {
    window.clearTimeout(autoTimer);
    dismissSplash();
  });
}

/* =========================================================
   Sticky Header Scroll Border
   ========================================================= */
function initStickyHeader() {
  const header = document.getElementById("site-header");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* =========================================================
   Hero Live Demo Loop (Pauses on hidden tab / reduced-motion)
   ========================================================= */
function initHeroDemo() {
  const typedEl = document.getElementById("demo-typed-text");
  const badgeEl = document.getElementById("demo-status-badge");
  const fillEl = document.getElementById("demo-meter-fill");
  const tagsContainer = document.getElementById("demo-tags");
  if (!typedEl || !badgeEl || !fillEl || !tagsContainer) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tagMap = {
    dict: tagsContainer.querySelector('[data-tag="dict"]'),
    year: tagsContainer.querySelector('[data-tag="year"]'),
    suffix: tagsContainer.querySelector('[data-tag="suffix"]'),
  };

  const sample = "Summer2024!";

  function applyStage(text) {
    typedEl.textContent = text;
    const len = text.length;

    if (len === 0) {
      badgeEl.textContent = "Ready";
      badgeEl.dataset.level = "weak";
      fillEl.dataset.level = "weak";
      fillEl.style.transform = "scaleX(0.06)";
      Object.values(tagMap).forEach((t) => t && t.classList.remove("is-visible"));
      return;
    }

    if (len < 6) {
      badgeEl.textContent = "Weak";
      badgeEl.dataset.level = "weak";
      fillEl.dataset.level = "weak";
      fillEl.style.transform = `scaleX(${Math.max(0.14, len * 0.06)})`;
    } else if (len < 10) {
      badgeEl.textContent = "Fair";
      badgeEl.dataset.level = "fair";
      fillEl.dataset.level = "fair";
      fillEl.style.transform = `scaleX(${0.35 + (len - 5) * 0.07})`;
    } else {
      badgeEl.textContent = "Strong";
      badgeEl.dataset.level = "strong";
      fillEl.dataset.level = "strong";
      fillEl.style.transform = "scaleX(0.84)";
    }

    if (tagMap.dict) tagMap.dict.classList.toggle("is-visible", len >= 6);
    if (tagMap.year) tagMap.year.classList.toggle("is-visible", len >= 10);
    if (tagMap.suffix) tagMap.suffix.classList.toggle("is-visible", len >= 11);
  }

  if (prefersReduced) {
    applyStage(sample);
    return;
  }

  let index = 0;
  let timerId = null;

  function tick() {
    if (document.hidden) return;

    if (index <= sample.length) {
      applyStage(sample.slice(0, index));
      index++;
      const delay = index > sample.length ? 2200 : 125;
      timerId = window.setTimeout(tick, delay);
    } else {
      index = 0;
      applyStage("");
      timerId = window.setTimeout(tick, 650);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.clearTimeout(timerId);
    } else {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(tick, 300);
    }
  });

  timerId = window.setTimeout(tick, 450);
}

/* =========================================================
   Layer Selection, Segment Progress, Rolling Count & Shake
   ========================================================= */
function initSelectionPage() {
  const form = document.getElementById("passx-form");
  const stack = document.getElementById("module-stack");
  const inputs = document.querySelectorAll(".module-input");
  if (!form || !inputs.length) return;

  const countDigit = document.getElementById("active-count-num");
  const segments = document.querySelectorAll(".segment-bar .segment");
  const toggleAllBtn = document.getElementById("toggle-all-btn");
  const continueBtn = document.getElementById("continue-btn");
  const warningEl = document.getElementById("selection-warning");
  const personalDrawer = document.getElementById("personal-drawer");
  const methodsPayload = document.getElementById("methods-payload");
  const personalPayload = document.getElementById("personal-payload");

  let previousCount = null;

  function getSelectedMethods() {
    return Array.from(inputs)
      .filter((input) => input.checked)
      .map((input) => input.value);
  }

  function syncUI() {
    const selected = getSelectedMethods();
    const count = selected.length;

    if (countDigit) {
      if (previousCount !== null && previousCount !== count) {
        countDigit.classList.remove("is-rolling");
        void countDigit.offsetWidth;
        countDigit.classList.add("is-rolling");
      }
      countDigit.textContent = String(count);
      previousCount = count;
    }

    segments.forEach((seg, idx) => {
      seg.classList.toggle("is-filled", idx < count);
    });

    if (personalDrawer) {
      const hasPersonal = selected.includes("personal");
      personalDrawer.classList.toggle("hidden", !hasPersonal);
      personalDrawer.setAttribute("aria-hidden", String(!hasPersonal));
    }

    if (toggleAllBtn) {
      toggleAllBtn.textContent =
        count === inputs.length ? "Clear all" : "Select all";
    }

    if (continueBtn) {
      continueBtn.disabled = count === 0;
    }

    if (count > 0 && warningEl) {
      warningEl.textContent = "";
    }
  }

  inputs.forEach((input) => {
    input.addEventListener("change", syncUI);
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", () => {
      const allChecked = getSelectedMethods().length === inputs.length;
      inputs.forEach((input) => {
        input.checked = !allChecked;
      });
      syncUI();
    });
  }

  form.addEventListener("submit", (e) => {
    const selected = getSelectedMethods();

    if (selected.length === 0) {
      e.preventDefault();
      if (warningEl) {
        warningEl.textContent = "Select at least one inspection layer to continue.";
      }
      if (stack) {
        stack.classList.remove("is-shaking");
        void stack.offsetWidth;
        stack.classList.add("is-shaking");
      }
      return;
    }

    if (methodsPayload) {
      methodsPayload.value = JSON.stringify(selected);
    }

    if (personalPayload) {
      if (selected.includes("personal")) {
        const name = (document.getElementById("p-name")?.value || "").trim();
        const username = (document.getElementById("p-username")?.value || "").trim();
        const dob = (document.getElementById("p-dob")?.value || "").trim();
        const rawKeywords = (document.getElementById("p-keywords")?.value || "").trim();
        const keywords = rawKeywords
          ? rawKeywords.split(",").map((k) => k.trim()).filter(Boolean)
          : [];

        personalPayload.value = JSON.stringify({
          name,
          username,
          dob,
          keywords,
        });
      } else {
        personalPayload.value = "{}";
      }
    }
  });

  syncUI();
}

/* =========================================================
   Scroll Reveals (threshold 0.2, unobserve after trigger)
   ========================================================= */
function initScrollReveals() {
  const targets = document.querySelectorAll(".scroll-reveal");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  targets.forEach((el) => observer.observe(el));
}

/* =========================================================
   FAQ Accordion (grid-template-rows 0fr -> 1fr)
   ========================================================= */
function initFaqAccordion() {
  const triggers = document.querySelectorAll(".faq-trigger");
  if (!triggers.length) return;

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      item.classList.toggle("is-open", !isExpanded);
    });
  });
}

/* =========================================================
   Analyzer Page (Single Password + Live Checklist + Batch)
   ========================================================= */
function initAnalyzerPage() {
  const config = window.ANALYSIS_CONFIG;
  const passwordInput = document.getElementById("password");
  if (!config || !passwordInput) return;

  const chipsContainer = document.getElementById("method-chips");
  const togglePasswordBtn = document.getElementById("toggle-password");
  const analyzeBtn = document.getElementById("analyze-btn");
  const clearBtn = document.getElementById("clear-btn");
  const errorBox = document.getElementById("error");
  const loadingBox = document.getElementById("loading");
  const loadingText = document.getElementById("loading-text");
  const resultsSection = document.getElementById("results");

  // Live Typing Checklist Elements
  const fieldWrap = document.getElementById("password-field-wrap");
  const checklistWrap = document.getElementById("live-checklist-wrap");
  const liveStatusLine = document.getElementById("live-status-line");
  const liveStatusIcon = document.getElementById("live-status-icon");
  const liveStatusText = document.getElementById("live-status-text");

  const ruleEls = {
    length: document.getElementById("rule-length"),
    variety: document.getElementById("rule-variety"),
    lower: document.getElementById("rule-lower"),
    upper: document.getElementById("rule-upper"),
    number: document.getElementById("rule-number"),
    symbol: document.getElementById("rule-symbol"),
    repeat: document.getElementById("rule-repeat"),
  };

  // Batch Mode Elements
  const tabSingle = document.getElementById("tab-single");
  const tabBatch = document.getElementById("tab-batch");
  const panelSingle = document.getElementById("panel-single");
  const panelBatch = document.getElementById("panel-batch");
  const batchDropzone = document.getElementById("batch-dropzone");
  const batchFileInput = document.getElementById("batch-file-input");
  const batchTextarea = document.getElementById("batch-textarea");
  const batchLineCount = document.getElementById("batch-line-count");
  const batchAnalyzeBtn = document.getElementById("batch-analyze-btn");
  const batchClearBtn = document.getElementById("batch-clear-btn");

  const METHOD_LABELS = {
    general: { num: "01", title: "General Password Analysis" },
    dictionary: { num: "02", title: "Hacker Dictionaries" },
    personal: { num: "03", title: "Personal Info Analysis" },
  };

  if (chipsContainer && Array.isArray(config.methods)) {
    chipsContainer.innerHTML = config.methods
      .map((m) => {
        const meta = METHOD_LABELS[m] || { num: "•", title: m };
        return `<span class="method-chip"><span class="chip-num">${escapeHtml(meta.num)}</span>${escapeHtml(meta.title)}</span>`;
      })
      .join("");
  }

  /* ---------------------------------------------------------
     Real-Time Typing Checklist (PortSwigger-Style Feedback)
     --------------------------------------------------------- */
  function setRuleState(el, met) {
    if (!el) return;
    el.classList.toggle("is-met", met);
    const marker = el.querySelector(".rule-marker");
    if (marker) marker.textContent = met ? "✓" : "•";
  }

  function updateLiveChecklist() {
    if (!checklistWrap || !passwordInput) return;
    const val = passwordInput.value;

    if (val.length === 0) {
      checklistWrap.classList.add("hidden");
      if (fieldWrap) {
        fieldWrap.classList.remove("is-weak-border", "is-strong-border");
      }
      return;
    }

    checklistWrap.classList.remove("hidden");

    const hasLength = val.length >= 12;
    const hasLower = /[a-z]/.test(val);
    const hasUpper = /[A-Z]/.test(val);
    const hasNumber = /[0-9]/.test(val);
    const hasSymbol = /[^A-Za-z0-9]/.test(val);
    const varietyCount = [hasLower, hasUpper, hasNumber, hasSymbol].filter(Boolean).length;
    const hasVariety = varietyCount >= 3;
    const noTripleRepeat = !/(.)\1\1/.test(val);

    setRuleState(ruleEls.length, hasLength);
    setRuleState(ruleEls.lower, hasLower);
    setRuleState(ruleEls.upper, hasUpper);
    setRuleState(ruleEls.number, hasNumber);
    setRuleState(ruleEls.symbol, hasSymbol);
    setRuleState(ruleEls.variety, hasVariety);
    setRuleState(ruleEls.repeat, noTripleRepeat);

    const allMet = hasLength && hasVariety && noTripleRepeat;
    const partialMet = val.length >= 8 && varietyCount >= 2 && noTripleRepeat;

    if (liveStatusLine && liveStatusText && liveStatusIcon) {
      liveStatusLine.classList.remove("is-weak", "is-fair", "is-strong");

      if (allMet) {
        liveStatusLine.classList.add("is-strong");
        liveStatusIcon.textContent = "✓";
        liveStatusText.textContent = "Meets all strong password guidelines";
        if (fieldWrap) {
          fieldWrap.classList.remove("is-weak-border");
          fieldWrap.classList.add("is-strong-border");
        }
      } else if (partialMet) {
        liveStatusLine.classList.add("is-fair");
        liveStatusIcon.textContent = "!";
        liveStatusText.textContent = "Getting closer — complete the remaining rules below";
        if (fieldWrap) {
          fieldWrap.classList.remove("is-weak-border", "is-strong-border");
        }
      } else {
        liveStatusLine.classList.add("is-weak");
        liveStatusIcon.textContent = "!";
        liveStatusText.textContent = "The password is too weak";
        if (fieldWrap) {
          fieldWrap.classList.add("is-weak-border");
          fieldWrap.classList.remove("is-strong-border");
        }
      }
    }
  }

  passwordInput.addEventListener("input", updateLiveChecklist);

  /* ---------------------------------------------------------
     Single Password Mode Controls
     --------------------------------------------------------- */
  if (togglePasswordBtn) {
    togglePasswordBtn.addEventListener("click", () => {
      const isHidden = passwordInput.type === "password";
      passwordInput.type = isHidden ? "text" : "password";
      togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
      togglePasswordBtn.setAttribute(
        "aria-label",
        isHidden ? "Hide password" : "Show password"
      );
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      passwordInput.value = "";
      updateLiveChecklist();
      passwordInput.focus();
      if (errorBox) errorBox.classList.add("hidden");
      if (resultsSection) resultsSection.classList.add("hidden");
    });
  }

  passwordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runAnalysis();
    }
  });

  if (analyzeBtn) {
    analyzeBtn.addEventListener("click", runAnalysis);
  }

  async function runAnalysis() {
    const password = passwordInput.value;
    if (errorBox) errorBox.classList.add("hidden");

    if (!password) {
      showError("Please enter a password to run the audit.");
      passwordInput.focus();
      return;
    }

    if (loadingText) loadingText.textContent = "Running multi-layer security audit…";
    if (loadingBox) loadingBox.classList.remove("hidden");
    if (resultsSection) resultsSection.classList.add("hidden");
    if (analyzeBtn) analyzeBtn.disabled = true;

    try {
      const response = await fetch("api/analyze.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          methods: config.methods,
          personal: config.personal || {},
        }),
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error || "Password analysis failed.");
      }

      renderResults(data);
    } catch (err) {
      showError(err.message || "Unable to reach the analysis engine. Please try again.");
    } finally {
      if (loadingBox) loadingBox.classList.add("hidden");
      if (analyzeBtn) analyzeBtn.disabled = false;
    }
  }

  function renderResults(data) {
    if (!resultsSection) return;

    const rawScore = Number(data.score ?? data.overall_score ?? 0);
    const score = Math.min(100, Math.max(0, Math.round(rawScore)));
    const label = data.strength || data.rating || getScoreLabel(score);

    const entropy = extractEntropy(data);
    const crackTime = extractCrackTime(data);

    const pwd = passwordInput.value;
    const lengthVal = data.length ?? data.general?.length ?? pwd.length;

    const levelClass =
      score >= 80
        ? "level-strong"
        : score >= 60
        ? "level-good"
        : score >= 35
        ? "level-fair"
        : "level-weak";

    const targetRatio = Math.min(1, Math.max(0.05, score / 100));

    const charChecks = [
      { label: "A–Z Upper", present: /[A-Z]/.test(pwd) },
      { label: "a–z Lower", present: /[a-z]/.test(pwd) },
      { label: "0–9 Digits", present: /[0-9]/.test(pwd) },
      { label: "!@# Symbols", present: /[^A-Za-z0-9]/.test(pwd) },
    ];

    const layerCardsHtml = (config.methods || [])
      .map((m, idx) => {
        const meta = METHOD_LABELS[m] || { num: "•", title: m };
        const modData = data[m];
        const modIssues = modData
          ? collectItems({ [m]: modData }, [
              "findings",
              "issues",
              "warnings",
              "matches",
              "reasons",
              "weaknesses",
              "feedback",
              "details",
            ])
          : [];
        const isFlagged =
          modIssues.length > 0 || modData?.found === true || modData?.compromised === true;
        const statusText = isFlagged
          ? `${modIssues.length || 1} signal${modIssues.length === 1 ? "" : "s"}`
          : "Clear";
        const noteText = isFlagged
          ? modIssues[0] || "Pattern or wordlist match detected."
          : "No direct weaknesses flagged in this layer.";

        return `
          <div class="layer-status-card" style="--r-i: ${idx + 3};">
            <div class="layer-status-top">
              <span class="layer-status-name">${escapeHtml(meta.num)} · ${escapeHtml(meta.title)}</span>
              <span class="layer-status-pill ${isFlagged ? "is-flagged" : "is-clean"}">${escapeHtml(statusText)}</span>
            </div>
            <p class="layer-status-note">${escapeHtml(noteText)}</p>
          </div>
        `;
      })
      .join("");

    const findings = collectItems(data, [
      "findings",
      "issues",
      "warnings",
      "matches",
      "reasons",
      "weaknesses",
      "feedback",
      "details",
      "penalties",
      "messages",
    ]);
    const recommendations = collectItems(data, [
      "recommendations",
      "suggestions",
      "advice",
      "improvements",
      "tips",
    ]);

    let html = `
      <div class="score-header">
        <div>
          <span class="verdict-kicker">AUDIT VERDICT</span>
          <h2 class="verdict-title">${escapeHtml(String(label))}</h2>
        </div>
        <span class="score-badge"><span id="score-counter">0</span><small>/ 100</small></span>
      </div>

      <div class="meter-track" role="progressbar" aria-valuenow="${score}" aria-valuemin="0" aria-valuemax="100">
        <div class="meter-fill ${levelClass}" id="result-meter-fill"></div>
      </div>
      <div class="meter-scale" aria-hidden="true">
        <span>CRITICAL</span>
        <span>VULNERABLE</span>
        <span>MODERATE</span>
        <span>STRONG</span>
      </div>

      <div class="charset-strip" aria-label="Character set diversity">
        ${charChecks
          .map(
            (c, i) => `
          <span class="charset-pill ${c.present ? "is-present" : ""}" style="--r-i: ${i};">
            <span>${c.present ? "✓" : "○"}</span>
            <span>${escapeHtml(c.label)}</span>
          </span>`
          )
          .join("")}
      </div>

      <div class="metrics-grid">
        <div class="metric-box" style="--r-i: 1;">
          <span class="metric-label">Length</span>
          <span class="metric-value">${escapeHtml(String(lengthVal))} chars</span>
        </div>
        <div class="metric-box" style="--r-i: 2;">
          <span class="metric-label">Entropy</span>
          <span class="metric-value">${escapeHtml(String(entropy))}</span>
        </div>
        <div class="metric-box" style="--r-i: 3;">
          <span class="metric-label">Crack Estimate</span>
          <span class="metric-value">${escapeHtml(String(crackTime))}</span>
        </div>
      </div>

      ${layerCardsHtml ? `<div class="layer-breakdown">${layerCardsHtml}</div>` : ""}
    `;

    if (findings.length) {
      html += `
        <div class="report-section">
          <h3>Detected Vulnerabilities &amp; Signals</h3>
          <ul class="report-list is-warning">
            ${findings
              .map(
                (item, i) =>
                  `<li style="--r-i: ${i};"><span class="report-icon" aria-hidden="true">!</span><span>${escapeHtml(item)}</span></li>`
              )
              .join("")}
          </ul>
        </div>
      `;
    } else {
      html += `
        <div class="report-section">
          <div class="report-empty-ok">✓ No dictionary exposures, personal matches, or structural weaknesses detected across active layers.</div>
        </div>
      `;
    }

    if (recommendations.length) {
      html += `
        <div class="report-section">
          <h3>Hardening Recommendations</h3>
          <ul class="report-list">
            ${recommendations
              .map(
                (item, i) =>
                  `<li style="--r-i: ${i};"><span class="report-icon" aria-hidden="true">→</span><span>${escapeHtml(item)}</span></li>`
              )
              .join("")}
          </ul>
        </div>
      `;
    }

    resultsSection.innerHTML = html;
    resultsSection.classList.remove("hidden");
    scrollToResults();

    const fillEl = document.getElementById("result-meter-fill");
    const counterEl = document.getElementById("score-counter");
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || score === 0) {
      if (fillEl) fillEl.style.transform = `scaleX(${targetRatio})`;
      if (counterEl) counterEl.textContent = String(score);
      return;
    }

    requestAnimationFrame(() => {
      if (fillEl) fillEl.style.transform = `scaleX(${targetRatio})`;
    });

    if (counterEl) {
      const duration = 560;
      const startTime = performance.now();
      const step = (now) => {
        const elapsed = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        counterEl.textContent = String(Math.round(eased * score));
        if (elapsed < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  /* ---------------------------------------------------------
     Batch Password List Mode Controls
     --------------------------------------------------------- */
  function setMode(mode) {
    const isBatch = mode === "batch";
    if (tabSingle) {
      tabSingle.classList.toggle("is-active", !isBatch);
      tabSingle.setAttribute("aria-selected", String(!isBatch));
    }
    if (tabBatch) {
      tabBatch.classList.toggle("is-active", isBatch);
      tabBatch.setAttribute("aria-selected", String(isBatch));
    }
    if (panelSingle) panelSingle.classList.toggle("hidden", isBatch);
    if (panelBatch) panelBatch.classList.toggle("hidden", !isBatch);
    if (errorBox) errorBox.classList.add("hidden");
    if (resultsSection) resultsSection.classList.add("hidden");
  }

  if (tabSingle) tabSingle.addEventListener("click", () => setMode("single"));
  if (tabBatch) tabBatch.addEventListener("click", () => setMode("batch"));

  function parseBatchPasswords(raw) {
    const lines = raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith("#"));
    return [...new Set(lines)].slice(0, 100);
  }

  function updateBatchCounter() {
    if (!batchTextarea || !batchLineCount) return;
    const list = parseBatchPasswords(batchTextarea.value);
    batchLineCount.textContent = `${list.length} unique password${list.length === 1 ? "" : "s"} queued`;
  }

  if (batchTextarea) {
    batchTextarea.addEventListener("input", updateBatchCounter);
  }

  function loadWordlistFile(file) {
    if (!file || !batchTextarea) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || "");
      const existing = batchTextarea.value.trim();
      batchTextarea.value = existing ? `${existing}\n${content}` : content;
      updateBatchCounter();
    };
    reader.readAsText(file);
  }

  if (batchFileInput) {
    batchFileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) loadWordlistFile(file);
      batchFileInput.value = "";
    });
  }

  if (batchDropzone) {
    ["dragenter", "dragover"].forEach((evt) => {
      batchDropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        batchDropzone.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      batchDropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        batchDropzone.classList.remove("is-dragover");
      });
    });
    batchDropzone.addEventListener("drop", (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) loadWordlistFile(file);
    });
  }

  if (batchClearBtn) {
    batchClearBtn.addEventListener("click", () => {
      if (batchTextarea) batchTextarea.value = "";
      updateBatchCounter();
      if (errorBox) errorBox.classList.add("hidden");
      if (resultsSection) resultsSection.classList.add("hidden");
    });
  }

  if (batchAnalyzeBtn) {
    batchAnalyzeBtn.addEventListener("click", runBatchAnalysis);
  }

  async function runBatchAnalysis() {
    if (!batchTextarea) return;
    const passwords = parseBatchPasswords(batchTextarea.value);
    if (errorBox) errorBox.classList.add("hidden");

    if (!passwords.length) {
      showError("Upload a .txt file or enter at least one password per line.");
      batchTextarea.focus();
      return;
    }

    if (loadingBox) loadingBox.classList.remove("hidden");
    if (resultsSection) resultsSection.classList.add("hidden");
    batchAnalyzeBtn.disabled = true;

    const batchResults = [];

    try {
      for (let i = 0; i < passwords.length; i++) {
        if (loadingText) {
          loadingText.textContent = `Auditing password ${i + 1} of ${passwords.length}…`;
        }

        const pwd = passwords[i];
        const response = await fetch("api/analyze.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            password: pwd,
            methods: config.methods,
            personal: config.personal || {},
          }),
        });

        const data = await response.json();
        if (!response.ok || data.error) {
          throw new Error(data.error || `Failed on entry #${i + 1}.`);
        }

        const score = Math.min(
          100,
          Math.max(0, Math.round(Number(data.score ?? data.overall_score ?? 0)))
        );

        batchResults.push({
          index: i + 1,
          password: pwd,
          score,
          rating: data.strength || data.rating || getScoreLabel(score),
          entropy: extractEntropy(data),
          crackTime: extractCrackTime(data),
          topFinding: extractPrimarySignal(data, score),
          tier: score >= 80 ? "strong" : score >= 60 ? "good" : score >= 35 ? "fair" : "weak",
        });
      }

      renderBatchReport(batchResults);
    } catch (err) {
      showError(err.message || "Unable to complete batch audit.");
    } finally {
      if (loadingBox) loadingBox.classList.add("hidden");
      if (loadingText) loadingText.textContent = "Running multi-layer security audit…";
      batchAnalyzeBtn.disabled = false;
    }
  }

  function renderBatchReport(items) {
    if (!resultsSection || !items.length) return;

    const total = items.length;
    const avgScore = Math.round(items.reduce((acc, r) => acc + r.score, 0) / total);
    const weakCount = items.filter((r) => r.score < 35).length;
    const fairCount = items.filter((r) => r.score >= 35 && r.score < 80).length;
    const strongCount = items.filter((r) => r.score >= 80).length;

    let activeFilter = "all";
    let revealPasswords = false;

    function maskPassword(str) {
      if (str.length <= 2) return "•".repeat(str.length);
      return `${str[0]}${"•".repeat(Math.min(10, str.length - 2))}${str[str.length - 1]}`;
    }

    function draw() {
      const filtered = items.filter((item) => {
        if (activeFilter === "weak") return item.score < 35;
        if (activeFilter === "fair") return item.score >= 35 && item.score < 80;
        if (activeFilter === "strong") return item.score >= 80;
        return true;
      });

      resultsSection.innerHTML = `
        <div class="score-header">
          <div>
            <span class="verdict-kicker">BATCH AUDIT SUMMARY · ${total} CREDENTIALS</span>
            <h2 class="verdict-title">Wordlist Resilience Report</h2>
          </div>
          <span class="score-badge">Avg ${avgScore}<small>/ 100</small></span>
        </div>

        <div class="batch-summary-grid">
          <div class="batch-kpi">
            <span class="batch-kpi-label">Total Audited</span>
            <span class="batch-kpi-val">${total}</span>
          </div>
          <div class="batch-kpi is-weak">
            <span class="batch-kpi-label">Critical / Weak</span>
            <span class="batch-kpi-val">${weakCount}</span>
          </div>
          <div class="batch-kpi is-fair">
            <span class="batch-kpi-label">Moderate</span>
            <span class="batch-kpi-val">${fairCount}</span>
          </div>
          <div class="batch-kpi is-strong">
            <span class="batch-kpi-label">Strong (80+)</span>
            <span class="batch-kpi-val">${strongCount}</span>
          </div>
        </div>

        <div class="batch-toolbar">
          <div class="batch-filters" role="group" aria-label="Filter results by strength">
            <button type="button" class="filter-chip ${activeFilter === "all" ? "is-active" : ""}" data-filter="all">All (${total})</button>
            <button type="button" class="filter-chip ${activeFilter === "weak" ? "is-active" : ""}" data-filter="weak">Weak (${weakCount})</button>
            <button type="button" class="filter-chip ${activeFilter === "fair" ? "is-active" : ""}" data-filter="fair">Moderate (${fairCount})</button>
            <button type="button" class="filter-chip ${activeFilter === "strong" ? "is-active" : ""}" data-filter="strong">Strong (${strongCount})</button>
          </div>

          <div class="batch-tools-right">
            <button type="button" class="btn-reveal" id="batch-reveal-btn">${revealPasswords ? "Mask Passwords" : "Reveal All"}</button>
            <button type="button" class="btn-reveal" id="batch-export-btn">Export CSV</button>
          </div>
        </div>

        <div class="batch-list">
          ${filtered
            .map(
              (row, idx) => `
            <div class="batch-row" style="--r-i: ${idx};">
              <span class="batch-idx">#${row.index}</span>
              <span class="batch-pwd" title="${revealPasswords ? escapeHtml(row.password) : "Masked"}">${escapeHtml(
                revealPasswords ? row.password : maskPassword(row.password)
              )}</span>
              <span class="batch-score-pill level-${row.tier}">${row.score} / 100</span>
              <span class="batch-entropy">${escapeHtml(row.entropy)}</span>
              <span class="batch-note" title="${escapeHtml(row.topFinding)}">${escapeHtml(row.topFinding)}</span>
            </div>`
            )
            .join("")}
        </div>
      `;

      resultsSection.querySelectorAll(".filter-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeFilter = btn.dataset.filter || "all";
          draw();
        });
      });

      const revealBtn = document.getElementById("batch-reveal-btn");
      if (revealBtn) {
        revealBtn.addEventListener("click", () => {
          revealPasswords = !revealPasswords;
          draw();
        });
      }

      const exportBtn = document.getElementById("batch-export-btn");
      if (exportBtn) {
        exportBtn.addEventListener("click", () => {
          const csvLines = [
            "Index,Password,Score,Rating,Entropy,CrackEstimate,PrimarySignal",
            ...items.map((r) =>
              [
                r.index,
                `"${r.password.replace(/"/g, '""')}"`,
                r.score,
                `"${String(r.rating).replace(/"/g, '""')}"`,
                `"${String(r.entropy).replace(/"/g, '""')}"`,
                `"${String(r.crackTime).replace(/"/g, '""')}"`,
                `"${String(r.topFinding).replace(/"/g, '""')}"`,
              ].join(",")
            ),
          ];
          const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "passx-batch-audit.csv";
          a.click();
          URL.revokeObjectURL(url);
        });
      }
    }

    draw();
    resultsSection.classList.remove("hidden");
    scrollToResults();
  }

  /* ---------------------------------------------------------
     Python Backend Field Extractors & Shared Helpers
     --------------------------------------------------------- */
  function extractEntropy(data) {
    const candidates = [
      data.entropy,
      data.entropy_bits,
      data.bits,
      data.general?.entropy,
      data.general?.entropy_bits,
      data.general?.bits,
      data.metrics?.entropy,
    ];
    for (const val of candidates) {
      if (val !== undefined && val !== null && val !== "") {
        const num = Number(val);
        return Number.isFinite(num) ? `${num.toFixed(1)} bits` : String(val);
      }
    }
    return "—";
  }

  function extractCrackTime(data) {
    return (
      data.crack_time ||
      data.estimated_crack_time ||
      data.crack_time_display ||
      data.offline_crack_time ||
      data.general?.crack_time ||
      data.general?.estimated_crack_time ||
      data.general?.crack_time_display ||
      "—"
    );
  }

  function extractPrimarySignal(data, score) {
    const signals = collectItems(data, [
      "findings",
      "issues",
      "warnings",
      "matches",
      "reasons",
      "weaknesses",
      "feedback",
      "details",
      "penalties",
      "messages",
    ]);
    if (signals.length > 0) return signals[0];
    if (data.dictionary?.found || data.dictionary?.compromised || data.dictionary?.matched) {
      return "Found in leaked breach dictionary";
    }
    if (data.personal?.found || data.personal?.matched) {
      return "Contains personal profile information";
    }
    if (score < 35) return "High-risk structure or predictable pattern";
    if (score < 60) return "Moderate complexity — vulnerable to fast offline attacks";
    if (score < 80) return "Acceptable strength — add length for stronger margin";
    return "Strong entropy and pattern resistance";
  }

  function scrollToResults() {
    if (!resultsSection) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultsSection.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
  }

  function collectItems(obj, keys) {
    const out = [];
    if (!obj || typeof obj !== "object") return out;

    keys.forEach((k) => {
      if (Array.isArray(obj[k])) {
        obj[k].forEach((entry) => {
          if (typeof entry === "string") out.push(entry);
          else if (entry && typeof entry === "object") {
            out.push(entry.message || entry.detail || entry.title || JSON.stringify(entry));
          }
        });
      }
    });

    ["general", "dictionary", "personal"].forEach((mod) => {
      if (obj[mod] && typeof obj[mod] === "object") {
        keys.forEach((k) => {
          if (Array.isArray(obj[mod][k])) {
            obj[mod][k].forEach((entry) => {
              if (typeof entry === "string") out.push(entry);
              else if (entry && typeof entry === "object") {
                out.push(entry.message || entry.detail || entry.title || JSON.stringify(entry));
              }
            });
          }
        });
      }
    });

    return [...new Set(out)];
  }

  function getScoreLabel(score) {
    if (score >= 80) return "Strong Resilience";
    if (score >= 60) return "Moderate Resilience";
    if (score >= 35) return "Vulnerable";
    return "Critical Weakness";
  }

  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.classList.remove("hidden");
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}