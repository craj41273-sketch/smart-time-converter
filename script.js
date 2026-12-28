/**
 * Smart Time Converter — Script
 * Pure Vanilla JS (ES6). All calculations run locally in the browser.
 * Screens: home, convert24, convert12, difference, reference + settings modal.
 */

(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const pad2 = (n) => String(n).padStart(2, '0');
  const formatNum = (n) => Number(n).toLocaleString('en-US');

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }

  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (_) { /* storage unavailable */ }
  }

  // -------------------- Theme & preferences --------------------
  const root = document.documentElement;
  const metaTheme = $('metaThemeColor');

  function applyTheme(theme, persist = true) {
    const next = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#061638' : '#071B49');

    const toggle = $('themeToggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
      toggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    const settingsToggle = $('settingsThemeToggle');
    if (settingsToggle) settingsToggle.setAttribute('aria-checked', next === 'dark' ? 'true' : 'false');

    if (persist) safeSet('stc-theme', next);
  }

  function toggleTheme() {
    const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    showToast(next === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
  }

  function applyReduceMotion(on, persist = true) {
    root.classList.toggle('reduce-motion', Boolean(on));
    const btn = $('reduceMotionToggle');
    if (btn) btn.setAttribute('aria-checked', on ? 'true' : 'false');
    if (persist) safeSet('stc-reduce-motion', on ? '1' : '0');
  }

  const initialTheme = safeGet('stc-theme') || (root.getAttribute('data-theme') || 'light');
  applyTheme(initialTheme, false);
  applyReduceMotion(safeGet('stc-reduce-motion') === '1', false);

  if ($('themeToggle')) $('themeToggle').addEventListener('click', toggleTheme);
  if ($('settingsThemeToggle')) $('settingsThemeToggle').addEventListener('click', toggleTheme);
  if ($('reduceMotionToggle')) {
    $('reduceMotionToggle').addEventListener('click', () => {
      const on = root.classList.contains('reduce-motion');
      applyReduceMotion(!on);
      showToast(!on ? 'Reduced motion on' : 'Reduced motion off');
    });
  }

  // -------------------- Toast notifications --------------------
  let toastTimer = null;

  function showToast(message, type = 'success') {
    const toast = $('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle('is-error', type === 'error');
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  // -------------------- Screen router & bottom navigation --------------------
  const SCREENS = ['home', 'convert24', 'convert12', 'difference', 'reference'];
  let currentScreen = 'home';
  let lastConverterScreen = 'convert24';
  let navStack = ['home'];

  function isValidScreen(s) {
    return SCREENS.indexOf(s) !== -1;
  }

  function navKeyFor(screen) {
    if (screen === 'convert24' || screen === 'convert12') return 'converter';
    return screen;
  }

  function renderScreen(screen) {
    SCREENS.forEach((name) => {
      const el = $('screen-' + name);
      if (!el) return;
      const active = name === screen;
      el.hidden = !active;
      el.classList.toggle('is-active', active);
    });

    currentScreen = screen;
    if (screen === 'convert24' || screen === 'convert12') lastConverterScreen = screen;

    const navKey = navKeyFor(screen);
    const navItems = document.querySelectorAll('.bottom-nav-item');
    navItems.forEach((item) => {
      const active = item.getAttribute('data-nav') === navKey;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });

    if (typeof window.scrollTo === 'function') window.scrollTo(0, 0);
  }

  function goTo(screen, options = {}) {
    if (!isValidScreen(screen)) screen = 'home';
    const replace = Boolean(options.replace);
    const fromPop = Boolean(options.fromPop);

    if (screen === currentScreen && !replace && !fromPop) {
      if (typeof window.scrollTo === 'function') window.scrollTo(0, 0);
      return;
    }

    if (fromPop) {
      const idx = navStack.lastIndexOf(screen);
      if (idx !== -1) navStack.length = idx + 1;
      else navStack.push(screen);
    } else if (replace) {
      navStack[navStack.length - 1] = screen;
    } else {
      navStack.push(screen);
    }

    renderScreen(screen);

    if (!fromPop && typeof window.history !== 'undefined' && window.history.pushState) {
      try {
        if (replace) window.history.replaceState({ screen }, '');
        else window.history.pushState({ screen }, '');
      } catch (_) { /* history API unavailable (e.g. file:// restrictions) */ }
    }
  }

  function goBack() {
    closeSettings();
    if (navStack.length > 1) {
      navStack.pop();
      const prev = navStack[navStack.length - 1];
      goTo(prev, { fromPop: true });
      if (typeof window.history !== 'undefined' && window.history.replaceState) {
        try { window.history.replaceState({ screen: prev }, ''); } catch (_) { /* ignore */ }
      }
    } else if (currentScreen !== 'home') {
      goTo('home', { replace: true });
    }
  }

  // Initial screen (supports optional #convert24 style hash links)
  const hashScreen = (window.location && window.location.hash ? window.location.hash.slice(1) : '');
  const startScreen = isValidScreen(hashScreen) ? hashScreen : 'home';
  navStack = startScreen === 'home' ? ['home'] : ['home', startScreen];
  renderScreen(startScreen);
  if (typeof window.history !== 'undefined' && window.history.replaceState) {
    try { window.history.replaceState({ screen: startScreen }, ''); } catch (_) { /* ignore */ }
  }

  // Feature cards
  const cards = document.querySelectorAll('[data-target-screen]');
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      goTo(card.getAttribute('data-target-screen'));
    });
  });

  // Back buttons
  const backBtns = document.querySelectorAll('.js-back');
  backBtns.forEach((btn) => btn.addEventListener('click', goBack));

  // Settings buttons on sub-screens
  const settingsBtns = document.querySelectorAll('.js-settings');
  settingsBtns.forEach((btn) => btn.addEventListener('click', () => openSettings()));

  // Bottom navigation
  const navBtns = document.querySelectorAll('.bottom-nav-item');
  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-nav');
      if (key === 'converter') goTo(lastConverterScreen);
      else goTo(key);
    });
  });

  // Browser back/forward gestures
  window.addEventListener('popstate', (event) => {
    const target = event && event.state && event.state.screen;
    goTo(isValidScreen(target) ? target : 'home', { fromPop: true });
  });

  // -------------------- Settings modal --------------------
  let lastFocused = null;
  const settingsModal = $('settingsModal');

  function isSettingsOpen() {
    return settingsModal && !settingsModal.hidden;
  }

  function openSettings() {
    if (!settingsModal) return;
    lastFocused = document.activeElement;
    settingsModal.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = $('btnCloseSettings');
    if (closeBtn && closeBtn.focus) closeBtn.focus();
  }

  function closeSettings() {
    if (!settingsModal || settingsModal.hidden) return;
    settingsModal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  if ($('btnCloseSettings')) $('btnCloseSettings').addEventListener('click', closeSettings);
  if (settingsModal) {
    settingsModal.addEventListener('click', (e) => {
      if (e.target === settingsModal) closeSettings();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isSettingsOpen()) closeSettings();
  });

  // -------------------- Select population & validation --------------------
  function populateSelects() {
    const selects = document.querySelectorAll('select[data-min][data-max]');
    selects.forEach((sel) => {
      const min = Number(sel.getAttribute('data-min'));
      const max = Number(sel.getAttribute('data-max'));
      const def = sel.getAttribute('data-default');
      sel.textContent = '';
      for (let n = min; n <= max; n++) {
        const opt = document.createElement('option');
        opt.value = pad2(n);
        opt.textContent = pad2(n);
        if (pad2(n) === def) opt.selected = true;
        sel.appendChild(opt);
      }
      if (def !== null && def !== undefined) sel.value = pad2(Number(def));
    });
  }

  function readSelectInt(id, min, max, label) {
    const el = $(id);
    const raw = el && el.value !== undefined ? String(el.value).trim() : '';
    if (raw === '' || !/^\d+$/.test(raw)) {
      return { error: `Please select a valid ${label}.` };
    }
    const n = Number(raw);
    if (n < min || n > max) {
      return { error: `${label.charAt(0).toUpperCase() + label.slice(1)} must be between ${min} and ${max}.` };
    }
    return { value: n };
  }

  function setInlineError(el, message) {
    if (!el) return;
    el.textContent = message || '';
    el.classList.toggle('is-visible', Boolean(message));
  }

  function setPeriod(period) {
    const p = period === 'PM' ? 'PM' : 'AM';
    const input = $('h12Period');
    if (input) input.value = p;
    const segBtns = document.querySelectorAll('#ampmSegmented .seg-btn');
    segBtns.forEach((btn) => {
      const active = btn.getAttribute('data-period') === p;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  const segBtns = document.querySelectorAll('#ampmSegmented .seg-btn');
  segBtns.forEach((btn) => {
    btn.addEventListener('click', () => setPeriod(btn.getAttribute('data-period')));
  });

  function to24Hour(h12, period) {
    return (h12 % 12) + (period === 'PM' ? 12 : 0);
  }

  function to12HourParts(h24) {
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = (h24 % 12) || 12;
    return { h12, period };
  }

  // -------------------- Clipboard helper --------------------
  function copyText(text) {
    if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text)
        .then(() => true)
        .catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function handleCopy(text, successMsg) {
    if (!text) {
      showToast('Nothing to copy yet. Convert a time first.', 'error');
      return Promise.resolve(false);
    }
    return copyText(text).then((ok) => {
      if (ok) showToast(successMsg || 'Copied to clipboard');
      else showToast('Could not copy automatically. Please copy manually.', 'error');
      return ok;
    });
  }

  // -------------------- 24H -> 12H --------------------
  function convert24(announce = false) {
    const errEl = $('error24');
    const h = readSelectInt('h24Hour', 0, 23, 'hour');
    if (h.error) { setInlineError(errEl, h.error); if (announce) showToast(h.error, 'error'); return false; }
    const m = readSelectInt('h24Minute', 0, 59, 'minute');
    if (m.error) { setInlineError(errEl, m.error); if (announce) showToast(m.error, 'error'); return false; }

    setInlineError(errEl, '');
    const { period } = to12HourParts(h.value);
    const inStr = `${pad2(h.value)}:${pad2(m.value)}`;
    const outStr = `${pad2(to12HourParts(h.value).h12)}:${pad2(m.value)} ${period}`;

    $('res24Input').textContent = inStr;
    $('result24Text').textContent = outStr;
    if (announce) showToast(`Converted ${inStr} to ${outStr}`);
    return true;
  }

  if ($('btnConvert24')) $('btnConvert24').addEventListener('click', () => convert24(true));
  if ($('btnCopy24')) {
    $('btnCopy24').addEventListener('click', () => {
      handleCopy(`${$('res24Input').textContent} → ${$('result24Text').textContent}`, 'Converted time copied');
    });
  }
  if ($('btnReset24')) {
    $('btnReset24').addEventListener('click', () => {
      $('h24Hour').value = '18';
      $('h24Minute').value = '45';
      convert24(false);
      showToast('Reset to default');
    });
  }

  // -------------------- 12H -> 24H --------------------
  function convert12(announce = false) {
    const errEl = $('error12');
    const h = readSelectInt('h12Hour', 1, 12, 'hour');
    if (h.error) { setInlineError(errEl, h.error); if (announce) showToast(h.error, 'error'); return false; }
    const m = readSelectInt('h12Minute', 0, 59, 'minute');
    if (m.error) { setInlineError(errEl, m.error); if (announce) showToast(m.error, 'error'); return false; }

    const periodEl = $('h12Period');
    const period = periodEl && periodEl.value === 'PM' ? 'PM' : 'AM';
    const h24 = to24Hour(h.value, period);
    const inStr = `${pad2(h.value)}:${pad2(m.value)} ${period}`;
    const outStr = `${pad2(h24)}:${pad2(m.value)}`;

    setInlineError(errEl, '');
    $('res12Input').textContent = inStr;
    $('result12Text').textContent = outStr;
    if (announce) showToast(`Converted ${inStr} to ${outStr}`);
    return true;
  }

  if ($('btnConvert12')) $('btnConvert12').addEventListener('click', () => convert12(true));
  if ($('btnCopy12')) {
    $('btnCopy12').addEventListener('click', () => {
      handleCopy(`${$('res12Input').textContent} → ${$('result12Text').textContent}`, 'Converted time copied');
    });
  }
  if ($('btnReset12')) {
    $('btnReset12').addEventListener('click', () => {
      $('h12Hour').value = '06';
      $('h12Minute').value = '30';
      setPeriod('PM');
      convert12(false);
      showToast('Reset to default');
    });
  }

  // -------------------- Time difference (24-hour format ONLY, no AM/PM) --------------------
  const DIFF_INPUT_IDS = ['diffStartHour', 'diffStartMinute', 'diffEndHour', 'diffEndMinute'];

  function read24Part(id, min, max, label) {
    const el = $(id);
    const raw = el && el.value !== undefined ? String(el.value).trim() : '';
    if (raw === '') return { error: `Please enter ${label} (cannot be left empty).` };
    if (/am|pm/i.test(raw)) {
      return { error: `This calculator uses 24-hour time only. Do not enter AM or PM for ${label}.` };
    }
    if (!/^\d+$/.test(raw)) {
      return { error: `Please enter a whole number for ${label} (00–${pad2(max)}, numbers only).` };
    }
    const n = Number(raw);
    if (n < min || n > max) {
      const cap = label.charAt(0).toUpperCase() + label.slice(1);
      return { error: `${cap} must be between ${pad2(min)} and ${pad2(max)}.` };
    }
    return { value: n, valid: true };
  }

  function calculateDifference(announce = false) {
    const errEl = $('errorDiff');
    const shR = read24Part('diffStartHour', 0, 23, 'start hour');
    const smR = read24Part('diffStartMinute', 0, 59, 'start minute');
    const ehR = read24Part('diffEndHour', 0, 23, 'end hour');
    const emR = read24Part('diffEndMinute', 0, 59, 'end minute');

    const results = { diffStartHour: shR, diffStartMinute: smR, diffEndHour: ehR, diffEndMinute: emR };
    DIFF_INPUT_IDS.forEach((id) => {
      const el = $(id);
      if (el) el.classList.toggle('has-error', Boolean(results[id].error));
    });

    const firstErr = [shR, smR, ehR, emR].find((r) => r.error);
    if (firstErr) {
      setInlineError(errEl, firstErr.error);
      if (announce) showToast(firstErr.error, 'error');
      return false;
    }

    const startMinutes = shR.value * 60 + smR.value;
    const endMinutes = ehR.value * 60 + emR.value;
    let diffMinutes = endMinutes - startMinutes;

    const overnightEl = $('diffOvernight');
    const overnight = Boolean(overnightEl && overnightEl.checked);

    if (overnight) {
      // Overnight adds 24h when end < start, and turns equal times into 24 hours
      if (diffMinutes <= 0) diffMinutes += 1440;
    } else if (diffMinutes < 0) {
      const msg = 'End time is earlier than start time. Check "End time is next day (Overnight)" for overnight times.';
      setInlineError(errEl, msg);
      $('diffEndHour').classList.add('has-error');
      if (announce) showToast(msg, 'error');
      return false;
    }

    diffMinutes = Math.max(0, diffMinutes);
    const hrs = Math.floor(diffMinutes / 60);
    const mins = diffMinutes % 60;
    const totalSeconds = diffMinutes * 60;

    setInlineError(errEl, '');
    $('diffStartDisplay').textContent = `${pad2(shR.value)}:${pad2(smR.value)}`;
    $('diffEndDisplay').textContent = `${pad2(ehR.value)}:${pad2(emR.value)}`;
    $('diffMain').textContent = `${pad2(hrs)} Hours ${pad2(mins)} Minutes`;
    $('diffMinutes').textContent = formatNum(diffMinutes);
    $('diffSeconds').textContent = formatNum(totalSeconds);
    return true;
  }

  if ($('btnCalcDiff')) $('btnCalcDiff').addEventListener('click', () => calculateDifference(true));

  // Instant recalculation in the browser as values change (no backend/API)
  DIFF_INPUT_IDS.forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => calculateDifference(false));
    el.addEventListener('change', () => calculateDifference(false));
    el.addEventListener('blur', () => {
      const raw = String(el.value).trim();
      if (/^\d{1,2}$/.test(raw)) el.value = pad2(Number(raw));
    });
  });
  if ($('diffOvernight')) $('diffOvernight').addEventListener('change', () => calculateDifference(false));

  if ($('btnCopyDiff')) {
    $('btnCopyDiff').addEventListener('click', () => {
      const lines = [
        `Time Difference: ${$('diffMain').textContent}`,
        `Start Time: ${$('diffStartDisplay').textContent}`,
        `End Time: ${$('diffEndDisplay').textContent}`,
        `Total Minutes: ${$('diffMinutes').textContent}`,
        `Total Seconds: ${$('diffSeconds').textContent}`
      ];
      return handleCopy(lines.join('\n'), 'Result copied to clipboard');
    });
  }

  if ($('btnResetDiff')) {
    $('btnResetDiff').addEventListener('click', () => {
      $('diffStartHour').value = '09';
      $('diffStartMinute').value = '30';
      $('diffEndHour').value = '17';
      $('diffEndMinute').value = '45';
      $('diffOvernight').checked = false;
      calculateDifference(false);
      setInlineError($('errorDiff'), '');
      showToast('Reset to default');
    });
  }

  // -------------------- Time reference table --------------------
  const ALL_ROWS = [];
  for (let h = 0; h < 24; h++) {
    const { h12, period } = to12HourParts(h);
    const c24 = `${pad2(h)}:00`;
    const c12 = `${pad2(h12)}:00`;
    ALL_ROWS.push({ c24, c12, period, search: `${c24} ${c12} ${period} ${h}:${pad2(0)} ${period}`.toLowerCase() });
  }

  let activePeriodFilter = 'all';
  let visibleRows = ALL_ROWS.slice();

  function renderTable() {
    const input = $('tableSearch');
    const q = input && input.value ? input.value.trim().toLowerCase() : '';

    visibleRows = ALL_ROWS.filter((row) => {
      if (activePeriodFilter === 'am' && row.period !== 'AM') return false;
      if (activePeriodFilter === 'pm' && row.period !== 'PM') return false;
      if (!q) return true;
      return row.search.indexOf(q) !== -1 || row.c24.slice(1) === q;
    });

    const tbody = $('refTableBody');
    if (tbody) {
      while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
      visibleRows.forEach((row) => {
        const tr = document.createElement('tr');
        [row.c24, row.c12, row.period].forEach((val) => {
          const td = document.createElement('td');
          td.textContent = val;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    }

    const empty = $('tableEmpty');
    if (empty) empty.hidden = visibleRows.length !== 0;
    const meta = $('tableMeta');
    if (meta) {
      meta.textContent = visibleRows.length === 24
        ? 'Showing all 24 hours'
        : `Showing ${visibleRows.length} of 24 hours`;
    }
  }

  if ($('tableSearch')) $('tableSearch').addEventListener('input', renderTable);
  const filterChips = document.querySelectorAll('.filter-chip');
  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activePeriodFilter = chip.getAttribute('data-filter') || 'all';
      filterChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderTable();
    });
  });

  if ($('btnCopyTable')) {
    $('btnCopyTable').addEventListener('click', () => {
      if (!visibleRows.length) {
        showToast('No rows to copy. Clear the search first.', 'error');
        return Promise.resolve(false);
      }
      const lines = ['24-Hour\t12-Hour\tAM/PM'];
      visibleRows.forEach((r) => lines.push(`${r.c24}\t${r.c12}\t${r.period}`));
      return handleCopy(lines.join('\n'), `Copied ${visibleRows.length} rows`);
    });
  }

  // -------------------- Init --------------------
  populateSelects();
  setPeriod('PM');
  convert24(false);
  convert12(false);

  // Default 24-hour difference values (09:30 to 17:45) with overnight UNCHECKED
  $('diffStartHour').value = '09';
  $('diffStartMinute').value = '30';
  $('diffEndHour').value = '17';
  $('diffEndMinute').value = '45';
  $('diffOvernight').checked = false;
  calculateDifference(false);
  setInlineError($('errorDiff'), '');

  renderTable();
})();
