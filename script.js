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
  const SCREENS = ['home', 'convert24', 'convert12', 'difference', 'reference', 'schedule'];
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

  // -------------------- 3-Phase & Line Schedule Calculator (24-hour only) --------------------
  const SAMPLE_PHASE = [
    { start: '02:00', end: '05:00' },
    { start: '12:30', end: '13:53' },
    { start: '13:58', end: '16:35' }
  ];
  let phaseIntervals = SAMPLE_PHASE.map((r) => ({ ...r }));
  let manualInterruptions = []; // {start,end}

  function parseHM(raw, label, allow2400) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return { error: `${label} is required.` };
    if (/am|pm/i.test(s)) return { error: `${label} must use 24-hour format only (no AM/PM).` };
    const m = s.match(/^(\d{1,2})\s*:\s*(\d{2})$/);
    if (!m) return { error: `${label} must be in HH:MM format (for example 13:45).` };
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (min < 0 || min > 59) return { error: `${label} minutes must be between 00 and 59.` };
    if (h === 24 && min === 0) {
      if (!allow2400) return { error: `${label} cannot be 24:00. Use 00:00 for a start time; 24:00 is allowed only as an end-of-day end time.` };
      return { value: 1440 };
    }
    if (h < 0 || h > 23) return { error: `${label} hour must be between 00 and 23${allow2400 ? ' (or 24:00 as end of day)' : ''}.` };
    return { value: h * 60 + min };
  }

  function fmtHM(totalMin) {
    if (totalMin === 1440) return '24:00';
    const t = ((totalMin % 1440) + 1440) % 1440;
    return `${pad2(Math.floor(t / 60))}:${pad2(t % 60)}`;
  }
  function fmtDur(mins) {
    const m = Math.max(0, Math.round(mins));
    return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
  }

  function normalizeInterval(start, end, label) {
    // Returns {segments:[{start,end}], crossed:boolean} or {error}
    if (end === start) return { error: `${label}: start and end time are the same. Enter a valid interval.` };
    if (end > start) return { segments: [{ start, end }], crossed: false };
    // end < start => midnight crossing (supported) -> split into two day segments
    return { segments: [{ start, end: 1440 }, { start: 0, end }], crossed: true };
  }

  function mergeSegments(segments) {
    const sorted = segments.slice().sort((a, b) => a.start - b.start || a.end - b.end);
    const out = [];
    sorted.forEach((s) => {
      if (!out.length || s.start > out[out.length - 1].end) out.push({ start: s.start, end: s.end });
      else out[out.length - 1].end = Math.max(out[out.length - 1].end, s.end);
    });
    return out;
  }

  function totalMin(segments) { return segments.reduce((sum, s) => sum + (s.end - s.start), 0); }

  function subtractSegments(base, cuts) {
    // base and cuts are sorted non-overlapping segments within [0,1440]
    let out = [];
    base.forEach((b) => {
      let cursor = b.start;
      cuts.forEach((c) => {
        if (c.end <= cursor || c.start >= b.end) return;
        const cs = Math.max(c.start, b.start);
        const ce = Math.min(c.end, b.end);
        if (cs > cursor) out.push({ start: cursor, end: cs });
        cursor = Math.max(cursor, ce);
      });
      if (cursor < b.end) out.push({ start: cursor, end: b.end });
    });
    return out.filter((s) => s.end > s.start);
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function readPhaseRowsFromDom() {
    const tbody = $('phaseRows');
    if (!tbody) return;
    const starts = tbody.querySelectorAll('.phase-start');
    const ends = tbody.querySelectorAll('.phase-end');
    starts.forEach((inp) => { const i = Number(inp.getAttribute('data-idx')); if (phaseIntervals[i]) phaseIntervals[i].start = inp.value; });
    ends.forEach((inp) => { const i = Number(inp.getAttribute('data-idx')); if (phaseIntervals[i]) phaseIntervals[i].end = inp.value; });
  }

  function makeInput(value, className, dataAttr, dataVal, ariaLabel) {
    const inp = document.createElement('input');
    inp.setAttribute('type', 'text');
    inp.setAttribute('inputmode', 'numeric');
    inp.setAttribute('class', 'field-input ' + className);
    inp.className = 'field-input ' + className;
    inp.setAttribute(dataAttr, String(dataVal));
    inp.value = value;
    inp.setAttribute('placeholder', 'HH:MM');
    inp.setAttribute('maxlength', '5');
    inp.setAttribute('aria-label', ariaLabel);
    return inp;
  }

  function makeBtn(text, className, dataAttr, dataVal, ariaLabel) {
    const b = document.createElement('button');
    b.setAttribute('type', 'button');
    b.setAttribute('class', 'btn-mini ' + className);
    b.className = 'btn-mini ' + className;
    if (dataAttr) b.setAttribute(dataAttr, String(dataVal));
    b.textContent = text;
    if (ariaLabel) b.setAttribute('aria-label', ariaLabel);
    return b;
  }

  function renderPhaseRows() {
    const tbody = $('phaseRows');
    if (!tbody) return;
    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    phaseIntervals.forEach((row, idx) => {
      const tr = document.createElement('tr');
      const startInp = makeInput(row.start, 'phase-start', 'data-idx', idx, `3-phase start time ${idx + 1}`);
      const endInp = makeInput(row.end, 'phase-end', 'data-idx', idx, `3-phase end time ${idx + 1}`);
      const onPhaseInput = () => { row.start = startInp.value; row.end = endInp.value; calcSchedule(false, false); };
      startInp.addEventListener('input', onPhaseInput);
      endInp.addEventListener('input', onPhaseInput);
      const td1 = document.createElement('td'); td1.appendChild(startInp);
      const td2 = document.createElement('td'); td2.appendChild(endInp);
      const td3 = document.createElement('td');
      td3.className = 'schedule-dur';
      td3.id = `phaseDur-${idx}`;
      td3.textContent = '--:--';
      const td4 = document.createElement('td');
      const removeBtn = makeBtn('Remove', 'btn-mini-danger phase-remove', 'data-idx', idx, `Remove interval ${idx + 1}`);
      removeBtn.addEventListener('click', () => {
        readPhaseRowsFromDom();
        phaseIntervals.splice(idx, 1);
        renderPhaseRows();
        calcSchedule(false, true);
      });
      td4.appendChild(removeBtn);
      tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4);
      tbody.appendChild(tr);
    });
  }

  function readManualInterruptionsFromDom() {
    const tbody = $('manualIntRows');
    if (!tbody) return;
    const starts = tbody.querySelectorAll('.manual-int-start');
    const ends = tbody.querySelectorAll('.manual-int-end');
    const next = [];
    starts.forEach((inp) => {
      const i = Number(inp.getAttribute('data-midx'));
      if (!next[i]) next[i] = { start: '', end: '' };
      next[i].start = inp.value;
    });
    ends.forEach((inp) => {
      const i = Number(inp.getAttribute('data-midx'));
      if (!next[i]) next[i] = { start: '', end: '' };
      next[i].end = inp.value;
    });
    manualInterruptions = next.filter(Boolean);
  }

  function manualDurationText(row) {
    const s = parseHM(row.start, 's', false);
    const e = parseHM(row.end, 'e', true);
    if (s.error || e.error) return '--:--';
    let d = e.value - s.value;
    if (d < 0) d += 1440;
    return d > 0 ? fmtDur(d) : '--:--';
  }

  function renderAutoRows(autoInterrupts) {
    const tbody = $('interruptRows');
    if (!tbody) return;
    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    autoInterrupts.forEach((it) => {
      const tr = document.createElement('tr');
      const td1 = document.createElement('td'); td1.textContent = fmtHM(it.start);
      const td2 = document.createElement('td'); td2.textContent = fmtHM(it.end);
      const td3 = document.createElement('td'); td3.className = 'schedule-dur'; td3.textContent = fmtDur(it.end - it.start);
      const td4 = document.createElement('td'); td4.className = 'schedule-source auto'; td4.textContent = 'Auto (gap)';
      tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4);
      tbody.appendChild(tr);
    });
  }

  function renderManualRows() {
    const tbody = $('manualIntRows');
    if (!tbody) return;
    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    manualInterruptions.forEach((row, idx) => {
      const tr = document.createElement('tr');
      const startInp = makeInput(row.start, 'manual-int-start', 'data-midx', idx, `Manual interruption start ${idx + 1}`);
      const endInp = makeInput(row.end, 'manual-int-end', 'data-midx', idx, `Manual interruption end ${idx + 1}`);
      const onManInput = () => { row.start = startInp.value; row.end = endInp.value; calcSchedule(false, false); };
      startInp.addEventListener('input', onManInput);
      endInp.addEventListener('input', onManInput);
      const td1 = document.createElement('td'); td1.appendChild(startInp);
      const td2 = document.createElement('td'); td2.appendChild(endInp);
      const td3 = document.createElement('td');
      td3.className = 'schedule-dur';
      td3.textContent = manualDurationText(row);
      const td4 = document.createElement('td');
      const removeBtn = makeBtn('Remove', 'btn-mini-danger manual-int-remove', 'data-midx', idx, `Remove manual interruption ${idx + 1}`);
      removeBtn.addEventListener('click', () => {
        readManualInterruptionsFromDom();
        manualInterruptions.splice(idx, 1);
        renderManualRows();
        calcSchedule(false, false);
      });
      td4.appendChild(removeBtn);
      tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4);
      tbody.appendChild(tr);
    });
  }

  function updateManualDurations() {
    const tbody = $('manualIntRows');
    if (!tbody) return;
    const starts = tbody.querySelectorAll('.manual-int-start');
    starts.forEach((inp) => {
      const idx = Number(inp.getAttribute('data-midx'));
      const tr = inp.parentNode ? inp.parentNode.parentNode : null;
      if (tr && tr.querySelectorAll) {
        const cells = tr.querySelectorAll('td');
        if (cells[2]) cells[2].textContent = manualDurationText(manualInterruptions[idx] || {});
      }
    });
  }

  function failSchedule(msg, showToastOnError) {
    setInlineError($('errorSchedule'), msg);
    if (showToastOnError) {
      showToast(msg, 'error');
      const vb = $('dayValidation');
      vb.className = 'validation-banner is-error';
      vb.classList.add('is-error');
      $('dayValidationIcon').textContent = '!';
      $('dayValidationText').textContent = msg;
      ['dashPhase','dashInterrupt','dashLine','phaseTotal','interruptTotal','lineTotal'].forEach((id) => { if ($(id)) $(id).textContent = '--:--'; });
    }
    return false;
  }

  function calcSchedule(showToastOnError, refreshManual) {
    readPhaseRowsFromDom();
    readManualInterruptionsFromDom();
    const errEl = $('errorSchedule');
    setInlineError(errEl, '');
    const state = computeScheduleState();
    if (state.error) return failSchedule(state.error, showToastOnError);

    renderScheduleResults(state, refreshManual !== false);
    return true;
  }

  function renderScheduleResults(state, refreshManual) {
    const { mergedPhase = [], autoInterrupts = [], manualSegs = [], lineSegs = [], phaseTotal = 0, interruptTotal = 0, lineTotal = 0, validationOk = false } = state;

    phaseIntervals.forEach((row, idx) => {
      const durEl = $(`phaseDur-${idx}`);
      if (!durEl) return;
      const s = parseHM(row.start, 'start', false);
      const e = parseHM(row.end, 'end', true);
      if (s.error || e.error) { durEl.textContent = '--:--'; return; }
      let d = e.value - s.value;
      if (d < 0) d += 1440;
      durEl.textContent = d > 0 ? fmtDur(d) : '--:--';
    });

    $('phaseTotal').textContent = fmtDur(phaseTotal);
    $('dashPhase').textContent = fmtDur(phaseTotal);

    renderAutoRows(autoInterrupts);
    if (refreshManual !== false) renderManualRows();
    else updateManualDurations();
    if ($('manualIntWrap')) $('manualIntWrap').hidden = manualInterruptions.length === 0;
    $('interruptEmpty').hidden = (autoInterrupts.length + manualInterruptions.length) > 0;
    $('interruptTotal').textContent = fmtDur(interruptTotal);
    $('dashInterrupt').textContent = fmtDur(interruptTotal);

    const lBody = $('lineRows');
    if (lBody) {
      while (lBody.firstChild) lBody.removeChild(lBody.firstChild);
      lineSegs.forEach((seg) => {
        const tr = document.createElement('tr');
        const td1 = document.createElement('td'); td1.textContent = fmtHM(seg.start);
        const td2 = document.createElement('td'); td2.textContent = fmtHM(seg.end);
        const td3 = document.createElement('td'); td3.className = 'schedule-dur'; td3.textContent = fmtDur(seg.end - seg.start);
        tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
        lBody.appendChild(tr);
      });
    }
    $('lineTotal').textContent = fmtDur(lineTotal);
    $('dashLine').textContent = fmtDur(lineTotal);

    const v = $('dayValidation');
    if (validationOk) {
      v.className = 'validation-banner';
      v.classList.remove('is-error');
      $('dayValidationIcon').textContent = '\u2713';
      $('dayValidationText').textContent = `24-hour verification: ${fmtDur(phaseTotal)} + ${fmtDur(interruptTotal)} + ${fmtDur(lineTotal)} = 24:00. Schedule is complete.`;
    } else {
      v.className = 'validation-banner is-error';
      v.classList.add('is-error');
      $('dayValidationIcon').textContent = '!';
      $('dayValidationText').textContent = `24-hour verification failed: ${fmtDur(phaseTotal)} + ${fmtDur(interruptTotal)} + ${fmtDur(lineTotal)} does not equal 24:00.`;
    }

    const intSegs = mergeSegments(autoInterrupts.map(({start,end})=>({start,end})).concat(manualSegs));
    renderTimeline(mergedPhase, intSegs, lineSegs);
    renderReport(state);
  }

  function renderTimeline(phaseSegs, interruptSegs, lineSegs) {
    const bar = $('scheduleTimeline');
    if (!bar) return;
    while (bar.firstChild) bar.removeChild(bar.firstChild);
    const segments = [];
    phaseSegs.forEach((s) => segments.push({ ...s, label: '3-Phase', cls: 'tl-phase' }));
    interruptSegs.forEach((s) => segments.push({ ...s, label: 'Interruption', cls: 'tl-interrupt' }));
    lineSegs.forEach((s) => segments.push({ ...s, label: 'Line schedule', cls: 'tl-line' }));
    segments.sort((a,b) => a.start - b.start || a.end - b.end);

    const filled = [];
    let cursor = 0;
    segments.forEach((s) => {
      if (s.start > cursor) filled.push({ start: cursor, end: s.start, label: 'Unassigned', cls: 'tl-empty' });
      if (s.end > cursor) filled.push({ ...s, start: Math.max(s.start, cursor) });
      cursor = Math.max(cursor, s.end);
    });
    if (cursor < 1440) filled.push({ start: cursor, end: 1440, label: 'Unassigned', cls: 'tl-empty' });

    filled.forEach((s) => {
      const dur = s.end - s.start;
      if (dur <= 0) return;
      const div = document.createElement('button');
      div.type = 'button';
      div.className = `tl-seg ${s.cls}`;
      div.style.width = ((dur / 1440) * 100) + '%';
      div.textContent = dur >= 90 ? `${fmtHM(s.start)}-${fmtHM(s.end)}` : (dur >= 45 ? fmtDur(dur) : '');
      div.title = `${s.label}: ${fmtHM(s.start)}-${fmtHM(s.end)} (${fmtDur(dur)})`;
      div.setAttribute('aria-label', div.title);
      div.setAttribute('data-kind', s.cls);
      div.setAttribute('data-start', fmtHM(s.start));
      div.setAttribute('data-end', fmtHM(s.end));
      div.addEventListener('click', () => {
        bar.querySelectorAll('.tl-seg').forEach((el) => el.classList.remove('is-selected'));
        div.classList.add('is-selected');
        $('timelineDetail').textContent = `${s.label}: ${fmtHM(s.start)} to ${fmtHM(s.end)} - Duration ${fmtDur(dur)} (${dur} minutes)`;
      });
      bar.appendChild(div);
    });
  }

  function appendReportSection(container, title, pairs) {
    const h = document.createElement('h3');
    h.textContent = title;
    container.appendChild(h);
    if (!pairs.length) {
      const p = document.createElement('p');
      p.className = 'setting-desc';
      p.textContent = 'None';
      container.appendChild(p);
      return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'report-kv';
    pairs.forEach(([k, v]) => {
      const a = document.createElement('span'); a.textContent = k;
      const b = document.createElement('span'); b.textContent = v;
      wrap.appendChild(a); wrap.appendChild(b);
    });
    container.appendChild(wrap);
  }

  function renderReport(state) {
    const { parsedPhase = [], autoInterrupts = [], manualSegs = [], lineSegs = [], phaseTotal = 0, interruptTotal = 0, lineTotal = 0, validationOk = false } = state;
    const el = $('scheduleReport');
    if (!el) return;
    while (el.firstChild) el.removeChild(el.firstChild);

    const phasePairs = parsedPhase.map((p, i) => {
      let d = p.endMin - p.startMin; if (d < 0) d += 1440;
      return [`${i + 1}. ${fmtHM(p.startMin)} - ${fmtHM(p.endMin)}${p.crossed ? ' (crosses midnight)' : ''}`, fmtDur(d)];
    });
    appendReportSection(el, '3-Phase Operating Intervals', phasePairs);

    const intPairs = autoInterrupts.map((a) => [`${fmtHM(a.start)} - ${fmtHM(a.end)} (auto gap)`, fmtDur(a.end - a.start)])
      .concat(manualSegs.map((m) => [`${fmtHM(m.start)} - ${fmtHM(m.end)} (manual)`, fmtDur(m.end - m.start)]));
    appendReportSection(el, 'Interruptions', intPairs);

    const linePairs = lineSegs.map((s, i) => [`${i + 1}. ${fmtHM(s.start)} - ${fmtHM(s.end)}`, fmtDur(s.end - s.start)]);
    appendReportSection(el, 'Line Schedule (Remaining 24-Hour Time)', linePairs);

    const totalPairs = [
      ['3-Phase Operating Time', fmtDur(phaseTotal)],
      ['Total Interruption Time', fmtDur(interruptTotal)],
      ['Total Line Schedule', fmtDur(lineTotal)],
      ['24-Hour Total', fmtDur(phaseTotal + interruptTotal + lineTotal)]
    ];
    appendReportSection(el, 'Totals & 24-Hour Verification', totalPairs);
    const status = document.createElement('p');
    status.className = validationOk ? 'report-status-ok' : 'report-status-bad';
    status.textContent = validationOk ? 'PASS: 24-hour verification passed (exactly 24:00).' : 'FAIL: 24-hour verification failed (does not equal 24:00).';
    el.appendChild(status);
  }

  function computeScheduleState() {
    readPhaseRowsFromDom();
    readManualInterruptionsFromDom();
    const empty = { parsedPhase:[], mergedPhase:[], autoInterrupts:[], manualSegs:[], lineSegs:[], phaseTotal:0, interruptTotal:0, lineTotal:1440, validationOk:false, error:'' };
    if (!phaseIntervals.length) return { ...empty, error:'Please add at least one 3-phase operating interval.' };
    const parsedPhase = [];
    const seen = new Set();
    for (let i = 0; i < phaseIntervals.length; i++) {
      const row = phaseIntervals[i];
      const s = parseHM(row.start, `3-Phase interval ${i + 1} start time`, false);
      if (s.error) return { ...empty, error: s.error };
      const e = parseHM(row.end, `3-Phase interval ${i + 1} end time`, true);
      if (e.error) return { ...empty, error: e.error };
      const norm = normalizeInterval(s.value, e.value, `3-Phase interval ${i + 1}`);
      if (norm.error) return { ...empty, error: norm.error };
      const key = `${s.value}-${e.value}`;
      if (seen.has(key)) return { ...empty, error: `Duplicate 3-phase interval detected (${row.start}-${row.end}).` };
      seen.add(key);
      parsedPhase.push({ ...row, startMin: s.value, endMin: e.value, segments: norm.segments, crossed: norm.crossed, index: i });
    }
    const allPhaseSegs = [];
    parsedPhase.forEach((p) => p.segments.forEach((s) => allPhaseSegs.push({ ...s, sourceIndex: p.index })));
    const sortedPhase = allPhaseSegs.slice().sort((a,b)=>a.start-b.start||a.end-b.end);
    for (let i=1;i<sortedPhase.length;i++){
      const prev=sortedPhase[i-1], cur=sortedPhase[i];
      if (cur.start < prev.end) return { ...empty, parsedPhase, error: `Overlapping 3-phase intervals detected around ${fmtHM(cur.start)}. Please fix the times.` };
    }
    const mergedPhase = mergeSegments(allPhaseSegs);
    const phaseTotal = totalMin(mergedPhase);
    const AUTO_INTERRUPTION_MAX_MIN = 60;
    const autoInterrupts = [];
    for (let i=1;i<mergedPhase.length;i++) {
      const prev=mergedPhase[i-1], cur=mergedPhase[i];
      const gap = cur.start - prev.end;
      if (gap > 0 && gap <= AUTO_INTERRUPTION_MAX_MIN) autoInterrupts.push({ start: prev.end, end: cur.start, source:'Auto (gap)' });
    }
    const manualSegs = [];
    for (let i=0;i<manualInterruptions.length;i++){
      const row=manualInterruptions[i];
      if (!String(row.start||'').trim() && !String(row.end||'').trim()) continue;
      const s=parseHM(row.start, `Manual interruption ${i+1} start time`, false);
      if (s.error) return { ...empty, parsedPhase, mergedPhase, autoInterrupts, error: s.error };
      const e=parseHM(row.end, `Manual interruption ${i+1} end time`, true);
      if (e.error) return { ...empty, parsedPhase, mergedPhase, autoInterrupts, error: e.error };
      const norm=normalizeInterval(s.value,e.value,`Manual interruption ${i+1}`);
      if (norm.error) return { ...empty, parsedPhase, mergedPhase, autoInterrupts, error: norm.error };
      norm.segments.forEach((seg)=>manualSegs.push({...seg, source:'Manual'}));
    }
    for (const m of manualSegs) {
      for (const p of mergedPhase) {
        if (m.start < p.end && m.end > p.start) return { ...empty, parsedPhase, mergedPhase, autoInterrupts, manualSegs: mergeSegments(manualSegs), error: `Manual interruption ${fmtHM(m.start)}-${fmtHM(m.end)} overlaps 3-phase operating time.` };
      }
    }
    const sortedManual = manualSegs.slice().sort((a,b)=>a.start-b.start||a.end-b.end);
    for (let i=1;i<sortedManual.length;i++){
      if (sortedManual[i].start < sortedManual[i-1].end) return { ...empty, parsedPhase, mergedPhase, autoInterrupts, manualSegs: mergeSegments(manualSegs), error: `Manual interruptions overlap each other.` };
    }
    const mergedManual = mergeSegments(manualSegs);
    const allInterruptSegs = mergeSegments(autoInterrupts.map(({start,end})=>({start,end})).concat(mergedManual));
    const unionPI = mergeSegments(mergedPhase.concat(allInterruptSegs));
    const interruptTotal = totalMin(unionPI) - phaseTotal;
    const lineSegs = subtractSegments([{start:0,end:1440}], unionPI);
    const lineTotal = totalMin(lineSegs);
    const validationOk = (phaseTotal + interruptTotal + lineTotal) === 1440;
    return { parsedPhase, mergedPhase, autoInterrupts, manualSegs: mergedManual, lineSegs, phaseTotal, interruptTotal, lineTotal, validationOk, error:'' };
  }

  function buildScheduleText() {
    const s = computeScheduleState();
    const out = ['3-PHASE & LINE SCHEDULE REPORT', '================================', '', '3-PHASE OPERATING SCHEDULE'];
    (s.parsedPhase || []).forEach((p, i) => {
      let d = p.endMin - p.startMin; if (d < 0) d += 1440;
      out.push(`${i + 1}. ${fmtHM(p.startMin)} - ${fmtHM(p.endMin)} = ${fmtDur(d)}`);
    });
    out.push(`Total 3-Phase Operating Time: ${fmtDur(s.phaseTotal || 0)}`, '', 'INTERRUPTIONS');
    const ints = (s.autoInterrupts || []).map(a => `${fmtHM(a.start)} - ${fmtHM(a.end)} = ${fmtDur(a.end-a.start)} (auto)`)
      .concat((s.manualSegs || []).map(m => `${fmtHM(m.start)} - ${fmtHM(m.end)} = ${fmtDur(m.end-m.start)} (manual)`));
    if (ints.length) ints.forEach((l) => out.push(l)); else out.push('None');
    out.push(`Total Interruption Time: ${fmtDur(s.interruptTotal || 0)}`, '', 'LINE SCHEDULE');
    (s.lineSegs || []).forEach((seg, i) => out.push(`${i + 1}. ${fmtHM(seg.start)} - ${fmtHM(seg.end)} = ${fmtDur(seg.end-seg.start)}`));
    out.push(`Total Line Schedule: ${fmtDur(s.lineTotal || 0)}`, '', '24-HOUR VERIFICATION');
    out.push(`${fmtDur(s.phaseTotal||0)} + ${fmtDur(s.interruptTotal||0)} + ${fmtDur(s.lineTotal||0)} = ${fmtDur((s.phaseTotal||0)+(s.interruptTotal||0)+(s.lineTotal||0))}`);
    out.push(s.validationOk ? 'Status: PASS (exactly 24:00)' : 'Status: FAIL (does not equal 24:00)');
    return out.join('\n');
  }

  function wireScheduleEvents() {
    if ($('btnAddPhase')) $('btnAddPhase').addEventListener('click', () => {
      readPhaseRowsFromDom();
      phaseIntervals.push({ start: '', end: '' });
      renderPhaseRows();
      calcSchedule(false, true);
    });
    if ($('btnAddInterrupt')) $('btnAddInterrupt').addEventListener('click', () => {
      readManualInterruptionsFromDom();
      manualInterruptions.push({ start: '', end: '' });
      renderManualRows();
      calcSchedule(false, false);
    });

    if ($('btnCalcSchedule')) $('btnCalcSchedule').addEventListener('click', () => {
      if (calcSchedule(true, true)) showToast('Schedule calculated');
    });
    if ($('btnResetSchedule')) $('btnResetSchedule').addEventListener('click', () => {
      phaseIntervals = SAMPLE_PHASE.map((r) => ({ ...r }));
      manualInterruptions = [];
      renderPhaseRows();
      setInlineError($('errorSchedule'), '');
      calcSchedule(false, true);
      showToast('Schedule reset to sample');
    });
    if ($('btnCopySchedule')) $('btnCopySchedule').addEventListener('click', () => {
      const state = computeScheduleState();
      if (state.error) { showToast(state.error, 'error'); setInlineError($('errorSchedule'), state.error); }
      return handleCopy(buildScheduleText(), 'Schedule results copied');
    });
    if ($('btnDownloadSchedule')) $('btnDownloadSchedule').addEventListener('click', () => {
      const s = computeScheduleState();
      if (s.error) { showToast(s.error, 'error'); setInlineError($('errorSchedule'), s.error); }
      const rows = [['Section','Start','End','Duration','Notes']];
      (s.parsedPhase || []).forEach((p) => { let d=p.endMin-p.startMin; if(d<0)d+=1440; rows.push(['3-Phase Operating', fmtHM(p.startMin), fmtHM(p.endMin), fmtDur(d), p.crossed?'Crosses midnight':'']); });
      (s.autoInterrupts || []).forEach((a) => rows.push(['Interruption (Auto)', fmtHM(a.start), fmtHM(a.end), fmtDur(a.end-a.start), 'Auto-detected gap']));
      (s.manualSegs || []).forEach((m) => rows.push(['Interruption (Manual)', fmtHM(m.start), fmtHM(m.end), fmtDur(m.end-m.start), 'Manual']));
      (s.lineSegs || []).forEach((l) => rows.push(['Line Schedule', fmtHM(l.start), fmtHM(l.end), fmtDur(l.end-l.start), '']));
      rows.push(['TOTAL','3-Phase Operating Time','',fmtDur(s.phaseTotal||0),'']);
      rows.push(['TOTAL','Total Interruption Time','',fmtDur(s.interruptTotal||0),'']);
      rows.push(['TOTAL','Total Line Schedule','',fmtDur(s.lineTotal||0),'']);
      rows.push(['TOTAL','24-Hour Verification','',fmtDur((s.phaseTotal||0)+(s.interruptTotal||0)+(s.lineTotal||0)), s.validationOk ? 'PASS (24:00)' : 'FAIL']);
      const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = '3-phase-line-schedule.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('CSV report downloaded');
    });
    if ($('btnPrintSchedule')) $('btnPrintSchedule').addEventListener('click', () => {
      calcSchedule(false, true);
      if (typeof window.print === 'function') window.print();
    });
  }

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

  renderPhaseRows();
  wireScheduleEvents();
  calcSchedule(false);

  renderTable();
})();
