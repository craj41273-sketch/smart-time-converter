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

  // -------------------- Time difference --------------------
  function readTwelveHour(prefix, label) {
    const h = readSelectInt(`${prefix}Hour`, 1, 12, `${label} hour`);
    if (h.error) return h;
    const m = readSelectInt(`${prefix}Minute`, 0, 59, `${label} minute`);
    if (m.error) return m;
    const periodEl = $(`${prefix}Period`);
    const period = periodEl && periodEl.value === 'PM' ? 'PM' : periodEl && periodEl.value === 'AM' ? 'AM' : null;
    if (!period) return { error: `Please select AM or PM for ${label} time.` };
    const h24 = to24Hour(h.value, period);
    return {
      h24,
      m: m.value,
      minutes: h24 * 60 + m.value,
      label: `${pad2(h.value)}:${pad2(m.value)} ${period}`
    };
  }

  function plural(n, word) {
    return `${n} ${word}${n === 1 ? '' : 's'}`;
  }

  function calculateDifference() {
    const errEl = $('errorDiff');
    const start = readTwelveHour('diffStart', 'start');
    if (start.error) { setInlineError(errEl, start.error); showToast(start.error, 'error'); return false; }
    const end = readTwelveHour('diffEnd', 'end');
    if (end.error) { setInlineError(errEl, end.error); showToast(end.error, 'error'); return false; }

    const overnightEl = $('diffOvernight');
    const overnight = Boolean(overnightEl && overnightEl.checked);
    let diffMinutes = end.minutes - start.minutes;
    let nextDayApplied = false;

    if (overnight) {
      if (diffMinutes <= 0) {
        diffMinutes += 1440;
        nextDayApplied = true;
      }
    } else if (diffMinutes < 0) {
      const msg = 'End time is earlier than start time. Check "End time is next day" for overnight times.';
      setInlineError(errEl, msg);
      showToast('End time is before start time. Enable next day for overnight.', 'error');
      return false;
    }

    diffMinutes = Math.max(0, diffMinutes);
    const totalSeconds = diffMinutes * 60;
    const hrs = Math.floor(diffMinutes / 60);
    const mins = diffMinutes % 60;

    setInlineError(errEl, '');
    $('diffContext').textContent = `${start.label} → ${end.label}${nextDayApplied ? ' (next day)' : ''}`;
    $('diffMain').textContent = `${plural(hrs, 'Hour')} ${plural(mins, 'Minute')}`;
    $('diffMinutes').textContent = formatNum(diffMinutes);
    $('diffSeconds').textContent = formatNum(totalSeconds);
    return true;
  }

  if ($('btnCalcDiff')) $('btnCalcDiff').addEventListener('click', calculateDifference);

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

  // Default difference values with overnight explicitly UNCHECKED
  $('diffStartHour').value = '09';
  $('diffStartMinute').value = '30';
  $('diffStartPeriod').value = 'AM';
  $('diffEndHour').value = '05';
  $('diffEndMinute').value = '45';
  $('diffEndPeriod').value = 'PM';
  $('diffOvernight').checked = false;
  calculateDifference();
  setInlineError($('errorDiff'), '');

  renderTable();
})();
