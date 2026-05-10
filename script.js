/* ============================================================
   KILLSWITCH.GG — script.js
   Handles: theme toggle, FAQ accordion, install tabs, copy
   ============================================================ */

(function () {
  'use strict';

  /* ── THEME TOGGLE ─────────────────────────────────────── */

  const STORAGE_KEY = 'ks-theme';
  const html        = document.documentElement;
  const toggleBtn   = document.getElementById('themeToggle');

  // Resolve initial theme: stored preference → system preference → dark
  function getInitialTheme() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    // Update aria-label for accessibility
    if (toggleBtn) {
      toggleBtn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
  }

  function toggleTheme() {
    const current = html.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  // Apply on load (before paint, no flash)
  applyTheme(getInitialTheme());

  if (toggleBtn) {
    toggleBtn.addEventListener('click', toggleTheme);
  }

  // Also respond to OS-level theme changes if no manual preference stored
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });


  /* ── FAQ ACCORDION ────────────────────────────────────── */

  document.querySelectorAll('.faq-row').forEach((row) => {
    row.addEventListener('click', () => {
      const isOpen   = row.classList.contains('open');
      const marker   = row.querySelector('.faq-marker');

      // Close all first
      document.querySelectorAll('.faq-row').forEach((r) => {
        r.classList.remove('open');
        const m = r.querySelector('.faq-marker');
        if (m) m.textContent = '+';
      });

      // Toggle clicked
      if (!isOpen) {
        row.classList.add('open');
        if (marker) marker.textContent = '−';
      }
    });
  });


  /* ── INSTALL TABS ─────────────────────────────────────── */

  const tabs        = document.querySelectorAll('.install-tab');
  const snippetText = document.getElementById('snippetText');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      // Remove active from all
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      // Update snippet text from data-url attribute
      const url = tab.getAttribute('data-url');
      if (snippetText && url) {
        snippetText.textContent = url;
      }

      // Reset copy button state on tab switch
      const copyBtn = document.getElementById('copyBtn');
      if (copyBtn) {
        copyBtn.classList.remove('copied');
        copyBtn.innerHTML = svgCopyIcon();
      }
    });
  });


  /* ── COPY BUTTON ──────────────────────────────────────── */

  function svgCopyIcon() {
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>`;
  }

  function svgCheckIcon() {
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>`;
  }

  const copyBtn = document.getElementById('copyBtn');
  if (copyBtn && snippetText) {
    copyBtn.addEventListener('click', () => {
      const text = snippetText.textContent.trim();
      navigator.clipboard.writeText(text).then(() => {
        copyBtn.classList.add('copied');
        copyBtn.innerHTML = svgCheckIcon();

        setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyBtn.innerHTML = svgCopyIcon();
        }, 2000);
      }).catch(() => {
        // Fallback for older browsers
        const el = document.createElement('textarea');
        el.value = text;
        el.style.position = 'fixed';
        el.style.opacity  = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        copyBtn.classList.add('copied');
        copyBtn.innerHTML = svgCheckIcon();
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          copyBtn.innerHTML = svgCopyIcon();
        }, 2000);
      });
    });
  }


  /* ── VOTE CHIPS (single-select) ───────────────────────── */

  document.querySelectorAll('.vote-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const group = chip.closest('.vote-chips');
      if (!group) return;
      group.querySelectorAll('.vote-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });


  /* ── TIMER ANIMATION (cosmetic) ───────────────────────── */

  // The displayed timer ticks down live for visual interest
  const timerEl = document.querySelector('.tui-bar .timer');
  if (timerEl) {
    let totalSeconds = parseTimerString(timerEl.textContent.trim());

    function parseTimerString(str) {
      const parts = str.split(':');
      if (parts.length === 2) {
        return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
      }
      return 0;
    }

    function formatTimer(s) {
      const m = Math.floor(s / 60);
      const sec = s % 60;
      return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    }

    // Only tick when tab is visible
    let timerInterval = null;

    function startTimer() {
      if (timerInterval) return;
      timerInterval = setInterval(() => {
        if (totalSeconds > 0) {
          totalSeconds--;
          timerEl.textContent = formatTimer(totalSeconds);
        } else {
          clearInterval(timerInterval);
          timerInterval = null;
          timerEl.textContent = '00:00';
        }
      }, 1000);
    }

    function stopTimer() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopTimer();
      } else {
        startTimer();
      }
    });

    startTimer();
  }

})();
