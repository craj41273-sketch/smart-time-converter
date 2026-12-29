# Smart Time Converter

**Convert • Calculate • Compare**

A mobile-first, fully static time utility app with six separate in-app screens, official logo artwork, and a deep-navy dark mode. Built with **HTML5, CSS3, and pure Vanilla JavaScript (ES6)** only — no backend, no database, no APIs, no frameworks, no libraries, and no build tools.

## Screens & Features

The app switches between six `<section>` screens in JavaScript (no page reloads, browser back/forward supported) with a fixed bottom navigation bar on every screen (`Home`, `Converter`, `Difference`, `Reference`, `Schedule`).

1. **Home**
   - Navy header with the official clock mark, `Smart` / `Time Converter` title, dark/light theme toggle, and settings button
   - Hero `Time Made Simple` (golden yellow *Simple*) with subtitle and the official clock + 24H / 12 AM/PM conversion emblem
   - Feature cards that open each tool: `24H → 12H Converter`, `12H → 24H Converter`, `Time Difference Calculator`, `Time Reference`, plus `3-Phase & Line Schedule`
2. **24H → 12H Converter**
   - Hour (`00–23`) and Minute (`00–59`) selectors (default `18:45`)
   - Convert button; dark navy `24-Hour Time` card and light-green `Converted Time` card (`06:45 PM` by default)
   - Copy and Reset actions, inline validation and toast notifications
3. **12H → 24H Converter**
   - Hour (`01–12`) and Minute (`00–59`) selectors
   - Visually distinct segmented **AM / PM** buttons (active AM = golden yellow, active PM = royal blue)
   - Default `06:30 PM` → `12-Hour Time` `06:30 PM`, `24-Hour Time` `18:30`
   - Convert, Copy, and Reset actions, inline validation and toast notifications
4. **Time Difference Calculator** (24-hour format **only** — no AM/PM controls or 12-hour inputs)
   - Start and End time numeric input fields: Hour (`00–23`) and Minute (`00–59`), displayed as `HH:MM` (default `09:30` to `17:45`)
   - Checkbox `End time is next day (Overnight)` (**unchecked** by default)
   - Green result card: `Time Difference` `08 Hours 15 Minutes`, plus `Start Time` `09:30`, `End Time` `17:45`, `Total Minutes` `495`, `Total Seconds` `29,700`
   - `Calculate Difference` primary button (plus instant live recalculation in the browser as you type), `Copy Result`, and `Reset`
   - Friendly inline validation for empty inputs, out-of-range hours/minutes, invalid formats, and any `AM`/`PM` entry
5. **3-Phase & Line Schedule Calculator** (dedicated module, 24-hour `HH:MM` only — no AM/PM)
   - **A. 3-Phase Operating Schedule**: add, remove, and edit intervals (`Start`, `End`, auto-calculated `Duration`) plus `+ Add interval` and `Calculate Schedule`
   - **Mobile numeric keypad auto-format**: `inputmode="numeric"` fields insert the colon automatically (`0830` → `08:30`, `2400` → `24:00`) with usable cursor/backspace handling and normalize to `HH:MM` on blur (no AM/PM)
   - **Instant durations & totals**: per-row duration and `Total 3-Phase Operating Time` recalculate immediately in integer minutes on start/end edit, add, or remove (no Calculate click required), and never fall back to `--:--` while other valid intervals exist. Computed via reusable helpers `formatTimeInput()`, `parseTimeToMinutes()`, `calculateIntervalDuration()`, `calculateTotalOperatingTime()`, and `formatDuration()`
   - **B. Interruption Calculator**: auto-detects short gaps (up to 60 minutes) between consecutive operating intervals as interruptions, plus manual interruption add/remove; avoids double-counting (union of intervals)
   - **C. Line Schedule Calculator**: remaining 24-hour intervals not in 3-phase operation or interruptions (long off-shift gaps and day-edge periods belong to Line Schedule). Treats `24:00` as end of day and rejects `24:00` as a start time
   - **Three dashboard cards**: `3-Phase Operating Time` (`07:00`), `Total Interruptions` (`00:05`), `Line Schedule` (`16:55`), plus a 24-hour verification banner (`07:00 + 00:05 + 16:55 = 24:00`)
   - **Visual timeline**: horizontally scrollable 24-hour bar (Blue = 3-phase, Orange = interruptions, Green = line schedule) with duration labels and tap-to-inspect interval details
   - **Validation**: invalid time format, missing input, AM/PM text, overlapping intervals (including midnight-crossing segments), duplicate intervals, equal start/end times, manual interruption overlapping operating time
   - **Midnight crossing**: end earlier than start splits into two day segments (e.g. `23:00`–`02:00` → `23:00`–`24:00` and `00:00`–`02:00`)
   - **Reports & export**: Copy Results, Download Report as CSV, Print Schedule (print stylesheet prints only the schedule screen), plus a detailed on-screen schedule report

6. **Time Reference**
   - Search bar plus `All` / `AM` / `PM` filter chips
   - All 24 hourly rows (`00:00`–`23:00`) in `24-Hour`, `12-Hour`, and `AM/PM` columns (blue header, white text)
   - `Copy Table` copies the currently visible rows; fits 320px-wide screens without horizontal scrolling

### Settings & Appearance

- Settings modal reachable from the gear icon on every screen (close via ×, `Escape`, or tapping outside)
- Shows the full official `Smart Time Converter` lockup logo on a navy brand card
- **Dark Mode** toggle (also on the Home header) persisted in `localStorage` (`stc-theme`)
- **Reduce Motion** switch persisted in `localStorage` (`stc-reduce-motion`)
- Mobile safe-area spacing, touch-friendly controls, centered framed layout on desktop

## Brand & Palette

- Deep Navy `#071B49`, Dark Navy `#061638`, Royal Blue `#0878F9`, Bright Blue `#00A5FF`, Golden Yellow `#FFC400`, White `#FFFFFF`, Light Background `#F3F7FD`, Success Green `#16A36A`
- Official logo artwork is scaled uniformly (aspect ratio preserved) and never redrawn or stretched.

## Project Structure

All asset paths are **relative** (no leading `/`), so the app works from any subfolder such as a GitHub Pages project URL or from `file://`.

```text
.
├── index.html              # All 6 screens, fixed bottom nav, settings modal
├── style.css               # Layout, components, dark theme, responsive & safe-area rules
├── script.js               # Screen router, converters, difference logic, 3-phase schedule, table, theme, settings
├── manifest.webmanifest    # Web app manifest (PWA metadata + icons)
├── logo.png                # Full official lockup (used in Settings brand card on navy)
├── logo-icon.png           # Clock + conversion arrows emblem (Home hero)
├── logo-mark.png           # Circular clock mark (Home header badge)
├── icon-192.png            # 192×192 app / Apple touch icon
├── icon-512.png            # 512×512 manifest icon
├── favicon.png             # Browser favicon
└── README.md               # This file
```

## Run Locally

1. Download or clone this repository.
2. Keep `index.html`, `style.css`, `script.js`, `manifest.webmanifest`, and the six `.png` files together in the same folder.
3. Open `index.html` directly in a modern browser (no server or build step needed).

## Deploy on GitHub Pages

1. Push or upload **all** of these files to the repository root (keep them together so relative paths resolve):
   - `index.html`, `style.css`, `script.js`, `README.md`, `manifest.webmanifest`
   - `logo.png`, `logo-icon.png`, `logo-mark.png`, `icon-192.png`, `icon-512.png`, `favicon.png`
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose:
   - **Source:** Deploy from a branch
   - **Branch:** `main`, folder `/ (root)`
4. Save and wait for the Pages deployment to finish. No GitHub Actions workflow or build command is required.

## Time Difference Rules (24-Hour Only)

- Uses 24-hour `HH:MM` times only (`00:00`–`23:59`). No AM/PM selectors, dropdowns, 12-hour fields, or AM/PM conversion.
- `Start Minutes = (Start Hour × 60) + Start Minute`, `End Minutes = (End Hour × 60) + End Minute`, `Difference = End Minutes − Start Minutes`.
- If **`End time is next day (Overnight)`** is checked and end is earlier than start (`Difference < 0`), `1440` is added. Equal times with overnight checked also return 24 hours (`1440` minutes).
- If **`End time is next day (Overnight)`** is unchecked and end is earlier than start, a friendly validation message is shown and the last valid result stays on screen.
- Equal times without overnight return zero (`00 Hours 00 Minutes`, `0` minutes, `0` seconds).
- `Hours = Math.floor(Difference / 60)`, `Minutes = Difference % 60`, `Total Seconds = Difference × 60`.
- Validation rejects empty fields, hours outside `00–23`, minutes outside `00–59`, non-numeric/decimal inputs, and any `AM` or `PM` text.

## Privacy & Offline Use

All conversions, filtering, and settings run locally in your browser. There are no network API calls, no tracking, no cookies, and no external fonts or libraries — only `localStorage` for your theme and motion preferences. Once the files are on your device (or loaded from a local copy), the app needs no internet connection to function.

## Browser Support

Works in modern browsers supporting ES6 JavaScript and CSS Grid (Chrome, Edge, Firefox, Safari, and current Android/iOS mobile browsers).
