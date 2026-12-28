/**
 * Smart Time Converter - Script
 * All calculations run locally in the browser.
 * Features: 24h<->12h conversion, time difference, reference table, theme toggle, copy.
 */

(() => {
  'use strict';

  // -------------------- Utilities --------------------
  const pad2 = (n) => String(n).padStart(2, '0');

  const $ = (id) => document.getElementById(id);

  function showError(el, message) {
    el.textContent = message;
    el.classList.toggle('is-visible', Boolean(message));
  }

  function setResultText(id, value) {
    const el = $(id);
    el.textContent = value;
  }

  function setNote(id, value) {
    $(id).textContent = value;
  }

  /**
   * Read and validate an integer input within [min, max].
   * Returns { value: number } or { error: string }.
   */
  function readInt(inputEl, min, max, label) {
    const raw = inputEl.value.trim();
    if (raw === '') {
      return { error: `Please enter a value for ${label.toLowerCase()}.` };
    }
    if (!/^-?\d+$/.test(raw)) {
      return { error: `${label} must be a whole number.` };
    }
    const value = Number(raw);
    if (value < min || value > max) {
      return { error: `${label} must be between ${min} and ${max}.` };
    }
    return { value };
  }

  function toMinutesSinceMidnight(hour24, minute) {
    return hour24 * 60 + minute;
  }

  function to24Hour(hour12, minute, period) {
    // hour12: 1-12, period: 'AM'|'PM'
    let hour24;
    if (period === 'AM') {
      hour24 = hour12 === 12 ? 0 : hour12;
    } else {
      hour24 = hour12 === 12 ? 12 : hour12 + 12;
    }
    return { hour24, minute };
  }

  function to12Hour(hour24, minute) {
    const period = hour24 >= 12 ? 'PM' : 'AM';
    let hour12 = hour24 % 12;
    if (hour12 === 0) hour12 = 12;
    return { hour12, minute, period };
  }

  function format24(hour24, minute) {
    return `${pad2(hour24)}:${pad2(minute)}`;
  }

  function format12(hour12, minute, period) {
    return `${pad2(hour12)}:${pad2(minute)} ${period}`;
  }

  // -------------------- Theme --------------------
  function initTheme() {
    const toggle = $('themeToggle');
    const stored = localStorage.getItem('stc-theme');
    const preferredDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = stored === 'dark' || stored === 'light' ? stored : (preferredDark ? 'dark' : 'light');
    applyTheme(theme, false);

    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    const toggle = $('themeToggle');
    const isDark = theme === 'dark';
    toggle.setAttribute('aria-pressed', String(isDark));
    toggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    // Keep Android status bar color in sync with the theme.
    const meta = document.getElementById('metaThemeColor');
    if (meta) meta.setAttribute('content', isDark ? '#0b1522' : '#f5f8fc');
    if (persist) {
      try { localStorage.setItem('stc-theme', theme); } catch (_) { /* ignore */ }
    }
  }

  // -------------------- Mobile nav --------------------
  function initNav() {
    const toggle = $('navToggle');
    const nav = $('mainNav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');
      toggle.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    // Close menu when a nav link is clicked (mobile)
    nav.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      });
    });

    // Close menu when tapping outside (mobile).
    document.addEventListener('click', (e) => {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      nav.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    });
  }

  // -------------------- Copy to clipboard --------------------
  async function copyText(text, button) {
    if (!text || text.includes('--')) return false;

    let ok = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (_) {
        ok = false;
      }
    }
    if (!ok) {
      // Fallback for older browsers / restricted contexts
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(ta);
    }

    if (button) showCopyFeedback(button, ok);
    showToast(ok ? 'Copied to clipboard.' : 'Could not copy. Please copy manually.');
    return ok;
  }

  function showCopyFeedback(button, ok) {
    const label = button.querySelector('.btn-copy-text');
    const original = label ? label.textContent : 'Copy';
    button.classList.add('is-copied');
    if (label) label.textContent = ok ? 'Copied!' : 'Failed';
    setTimeout(() => {
      button.classList.remove('is-copied');
      if (label) label.textContent = original;
    }, 1400);
  }

  // Small toast notification
  let toastTimer = null;
  function showToast(message) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 1800);
  }

  // -------------------- 24-hour to 12-hour --------------------
  function initConverter24() {
    const hourEl = $('h24Hour');
    const minEl = $('h24Minute');
    const errorEl = $('error24');
    const resultEl = $('result24Text');
    const noteEl = $('result24Note');

    function clearErrors() {
      showError(errorEl, '');
      hourEl.classList.remove('has-error');
      minEl.classList.remove('has-error');
    }

    function resetResult() {
      resultEl.textContent = '--:-- --';
      noteEl.textContent = 'Enter a time to see the conversion.';
    }

    function convert(showErrors) {
      clearErrors();
      const rawH = hourEl.value.trim();
      const rawM = minEl.value.trim();

      if (rawH === '' && rawM === '') {
        if (showErrors) {
          showError(errorEl, 'Please enter both hour and minute.');
          hourEl.classList.add('has-error');
          minEl.classList.add('has-error');
        }
        resetResult();
        return null;
      }

      const hour = readInt(hourEl, 0, 23, 'Hour');
      if (hour.error) {
        if (showErrors) {
          showError(errorEl, hour.error);
          hourEl.classList.add('has-error');
        }
        // In live mode, show a soft note but don't shout unless user pressed convert
        if (!showErrors) {
          noteEl.textContent = 'Enter a valid hour (00–23) and minute (00–59).';
          resultEl.textContent = '--:-- --';
        }
        return null;
      }

      const minute = readInt(minEl, 0, 59, 'Minute');
      if (minute.error) {
        if (showErrors) {
          showError(errorEl, minute.error);
          minEl.classList.add('has-error');
        }
        if (!showErrors) {
          noteEl.textContent = 'Enter a valid hour (00–23) and minute (00–59).';
          resultEl.textContent = '--:-- --';
        }
        return null;
      }

      const out = to12Hour(hour.value, minute.value);
      const formatted = format12(out.hour12, out.minute, out.period);
      resultEl.textContent = formatted;
      noteEl.textContent = `${format24(hour.value, minute.value)} in 24-hour format is ${formatted} in 12-hour format.`;
      return formatted;
    }

    // Manual convert button
    $('btnConvert24').addEventListener('click', () => convert(true));

    // Automatic conversion on input
    [hourEl, minEl].forEach((el) => {
      el.addEventListener('input', () => convert(false));
    });

    // Clear
    $('btnClear24').addEventListener('click', () => {
      hourEl.value = '';
      minEl.value = '';
      clearErrors();
      resetResult();
      hourEl.focus();
    });

    // Copy
    $('btnCopy24').addEventListener('click', function () {
      const value = resultEl.textContent.trim();
      copyText(value.includes('--') ? '' : value, this);
    });
  }

  // -------------------- 12-hour to 24-hour --------------------
  function initConverter12() {
    const hourEl = $('h12Hour');
    const minEl = $('h12Minute');
    const periodEl = $('h12Period');
    const errorEl = $('error12');
    const resultEl = $('result12Text');
    const noteEl = $('result12Note');

    function clearErrors() {
      showError(errorEl, '');
      hourEl.classList.remove('has-error');
      minEl.classList.remove('has-error');
    }

    function resetResult() {
      resultEl.textContent = '--:--';
      noteEl.textContent = 'Enter a time to see the conversion.';
    }

    function convert(showErrors) {
      clearErrors();
      const rawH = hourEl.value.trim();
      const rawM = minEl.value.trim();

      if (rawH === '' && rawM === '') {
        if (showErrors) {
          showError(errorEl, 'Please enter both hour and minute.');
          hourEl.classList.add('has-error');
          minEl.classList.add('has-error');
        }
        resetResult();
        return null;
      }

      const hour = readInt(hourEl, 1, 12, 'Hour');
      if (hour.error) {
        if (showErrors) {
          showError(errorEl, hour.error);
          hourEl.classList.add('has-error');
        }
        if (!showErrors) {
          noteEl.textContent = 'Enter a valid hour (01–12) and minute (00–59).';
          resultEl.textContent = '--:--';
        }
        return null;
      }

      const minute = readInt(minEl, 0, 59, 'Minute');
      if (minute.error) {
        if (showErrors) {
          showError(errorEl, minute.error);
          minEl.classList.add('has-error');
        }
        if (!showErrors) {
          noteEl.textContent = 'Enter a valid hour (01–12) and minute (00–59).';
          resultEl.textContent = '--:--';
        }
        return null;
      }

      const period = periodEl.value;
      const out = to24Hour(hour.value, minute.value, period);
      const formatted = format24(out.hour24, out.minute);
      resultEl.textContent = formatted;
      noteEl.textContent = `${format12(hour.value, minute.value, period)} in 12-hour format is ${formatted} in 24-hour format.`;
      return formatted;
    }

    $('btnConvert12').addEventListener('click', () => convert(true));

    [hourEl, minEl].forEach((el) => {
      el.addEventListener('input', () => convert(false));
    });
    periodEl.addEventListener('change', () => convert(false));

    $('btnClear12').addEventListener('click', () => {
      hourEl.value = '';
      minEl.value = '';
      periodEl.value = 'AM';
      clearErrors();
      resetResult();
      hourEl.focus();
    });

    $('btnCopy12').addEventListener('click', function () {
      const value = resultEl.textContent.trim();
      copyText(value.includes('--') ? '' : value, this);
    });
  }

  // -------------------- Time difference --------------------
  function initDifference() {
    const startHour = $('diffStartHour');
    const startMin = $('diffStartMinute');
    const startPeriod = $('diffStartPeriod');
    const endHour = $('diffEndHour');
    const endMin = $('diffEndMinute');
    const endPeriod = $('diffEndPeriod');
    const overnight = $('diffOvernight');
    const errorEl = $('errorDiff');
    const noteEl = $('diffNote');
    const mainEl = $('diffMain');
    const minutesEl = $('diffMinutes');
    const secondsEl = $('diffSeconds');
    const copyPayload = $('diffCopyPayload');

    const allInputs = [startHour, startMin, startPeriod, endHour, endMin, endPeriod, overnight];

    function clearErrors() {
      showError(errorEl, '');
      [startHour, startMin, endHour, endMin].forEach((el) => el.classList.remove('has-error'));
    }

    function resetResult() {
      mainEl.textContent = '--';
      minutesEl.textContent = '--';
      secondsEl.textContent = '--';
      copyPayload.textContent = '';
      noteEl.textContent = 'Enter a start and end time, then press Calculate.';
    }

    function plural(n, word) {
      return `${n} ${word}${n === 1 ? '' : 's'}`;
    }

    function formatDuration(totalMinutes) {
      const hrs = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      return `${plural(hrs, 'Hour')} ${pad2(mins)} ${mins === 1 ? 'Minute' : 'Minutes'}`;
    }

    function readTime(hourEl, minEl, periodEl, labelPrefix) {
      const h = readInt(hourEl, 1, 12, `${labelPrefix} hour`);
      if (h.error) return { error: h.error, el: hourEl };
      const m = readInt(minEl, 0, 59, `${labelPrefix} minute`);
      if (m.error) return { error: m.error, el: minEl };
      const period = periodEl.value;
      const t24 = to24Hour(h.value, m.value, period);
      return {
        hour12: h.value,
        minute: m.value,
        period,
        minutesSinceMidnight: toMinutesSinceMidnight(t24.hour24, t24.minute),
        label: format12(h.value, m.value, period)
      };
    }

    function calculate(showErrors) {
      clearErrors();

      const anyValue = [startHour, startMin, endHour, endMin].some((el) => el.value.trim() !== '');
      if (!anyValue) {
        resetResult();
        return null;
      }

      const start = readTime(startHour, startMin, startPeriod, 'Start');
      if (start.error) {
        if (showErrors) {
          showError(errorEl, start.error);
          if (start.el) start.el.classList.add('has-error');
        } else {
          noteEl.textContent = 'Fill in both times to see the difference.';
        }
        return null;
      }

      const end = readTime(endHour, endMin, endPeriod, 'End');
      if (end.error) {
        if (showErrors) {
          showError(errorEl, end.error);
          if (end.el) end.el.classList.add('has-error');
        } else {
          noteEl.textContent = 'Fill in both times to see the difference.';
        }
        return null;
      }

      let diff = end.minutesSinceMidnight - start.minutesSinceMidnight;
      const isOvernight = overnight.checked;

      if (diff < 0) {
        if (isOvernight) {
          diff += 1440;
        } else {
          const msg = 'The end time is earlier than the start time. Turn on "Next Day / Overnight" if the end time is on the next day.';
          if (showErrors) showError(errorEl, msg);
          mainEl.textContent = '--';
          minutesEl.textContent = '--';
          secondsEl.textContent = '--';
          copyPayload.textContent = '';
          noteEl.textContent = msg;
          return null;
        }
      } else if (diff === 0 && isOvernight) {
        // Explicit next-day same-time selection means a full 24-hour span.
        diff = 1440;
      }

      const totalMinutes = diff;
      const totalSeconds = diff * 60;
      const durationText = formatDuration(totalMinutes);

      mainEl.textContent = durationText;
      minutesEl.textContent = String(totalMinutes);
      secondsEl.textContent = String(totalSeconds);

      const summary = `Start: ${start.label}\nEnd: ${end.label}\nDifference: ${durationText}\nTotal minutes: ${totalMinutes}\nTotal seconds: ${totalSeconds}${isOvernight ? '\n(Next Day / Overnight)' : ''}`;
      copyPayload.textContent = summary;

      if (totalMinutes === 0) {
        noteEl.textContent = `Start and end are the same (${start.label}). The difference is zero.`;
      } else if (isOvernight && end.minutesSinceMidnight <= start.minutesSinceMidnight) {
        noteEl.textContent = `From ${start.label} to ${end.label} the next day is ${durationText}.`;
      } else {
        noteEl.textContent = `From ${start.label} to ${end.label} is ${durationText}.`;
      }

      return summary;
    }

    $('btnCalcDiff').addEventListener('click', () => calculate(true));

    allInputs.forEach((el) => {
      const evt = (el.type === 'checkbox' || el.tagName === 'SELECT') ? 'change' : 'input';
      el.addEventListener(evt, () => calculate(false));
    });

    $('btnClearDiff').addEventListener('click', () => {
      startHour.value = '';
      startMin.value = '';
      startPeriod.value = 'AM';
      endHour.value = '';
      endMin.value = '';
      endPeriod.value = 'PM';
      overnight.checked = false;
      clearErrors();
      resetResult();
      startHour.focus();
    });

    $('btnCopyDiff').addEventListener('click', function () {
      const payload = copyPayload.textContent.trim();
      const fallback = mainEl.textContent.trim();
      const text = payload || (fallback && fallback !== '--' ? fallback : '');
      copyText(text, this);
    });
  }

  // -------------------- Reference table --------------------
  function buildReferenceData() {
    const rows = [];
    for (let h = 0; h < 24; h++) {
      const h12 = to12Hour(h, 0);
      rows.push({
        hour24: h,
        label24: format24(h, 0),
        label12: format12(h12.hour12, 0, h12.period),
        period: h12.period
      });
    }
    return rows;
  }

  function initReferenceTable() {
    const tbody = $('refTableBody');
    const searchEl = $('tableSearch');
    const metaEl = $('tableMeta');
    const emptyEl = $('tableEmpty');
    const data = buildReferenceData();

    function render(filterText) {
      const q = (filterText || '').trim().toLowerCase();
      const filtered = data.filter((row) => {
        if (!q) return true;
        const haystack = [
          row.label24,
          row.label12,
          row.period,
          row.period.toLowerCase(),
          String(row.hour24),
          pad2(row.hour24),
          String(to12Hour(row.hour24, 0).hour12)
        ].join(' ').toLowerCase();
        return haystack.indexOf(q) !== -1;
      });

      tbody.innerHTML = '';

      filtered.forEach((row, index) => {
        const tr = document.createElement('tr');

        const tdNum = document.createElement('td');
        tdNum.className = 'col-num';
        tdNum.textContent = String(index + 1);

        const td24 = document.createElement('td');
        td24.className = 'col-time';
        td24.textContent = row.label24;

        const td12 = document.createElement('td');
        td12.className = 'col-time';
        td12.textContent = row.label12;

        const tdPeriod = document.createElement('td');
        tdPeriod.className = 'col-period';
        const pill = document.createElement('span');
        pill.className = 'period-pill ' + (row.period === 'AM' ? 'period-am' : 'period-pm');
        pill.textContent = row.period;
        tdPeriod.appendChild(pill);

        const tdAction = document.createElement('td');
        tdAction.className = 'col-action';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-copy-row';
        btn.setAttribute('aria-label', `Copy ${row.label24} conversion`);
        btn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copy</span>';
        btn.addEventListener('click', function () {
          copyText(`${row.label24} = ${row.label12}`, this);
        });
        tdAction.appendChild(btn);

        tr.appendChild(tdNum);
        tr.appendChild(td24);
        tr.appendChild(td12);
        tr.appendChild(tdPeriod);
        tr.appendChild(tdAction);
        tbody.appendChild(tr);
      });

      const total = data.length;
      const shown = filtered.length;
      metaEl.textContent = shown === total
        ? `Showing all ${total} hours (00:00 to 23:00).`
        : `Showing ${shown} of ${total} hours.`;
      emptyEl.hidden = shown !== 0;
    }

    searchEl.addEventListener('input', () => render(searchEl.value));
    render('');
  }

  // -------------------- Footer year --------------------
  function initFooterYear() {
    const el = $('footerYear');
    if (el) el.textContent = String(new Date().getFullYear());
  }

  // -------------------- Init --------------------
  function init() {
    initTheme();
    initNav();
    initConverter24();
    initConverter12();
    initDifference();
    initReferenceTable();
    initFooterYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();