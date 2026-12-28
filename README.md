# Smart Time Converter

**Convert • Calculate • Compare**

A mobile-first, fully static time utility app with five separate in-app screens, official logo artwork, and a deep-navy dark mode. Built with **HTML5, CSS3, and pure Vanilla JavaScript (ES6)** only — no backend, no database, no APIs, no frameworks, no libraries, and no build tools.

## Screens & Features

The app switches between five `<section>` screens in JavaScript (no page reloads, browser back/forward supported) with a fixed bottom navigation bar on every screen (`Home`, `Converter`, `Difference`, `Reference`).

1. **Home**
   - Navy header with the official clock mark, `Smart` / `Time Converter` title, dark/light theme toggle, and settings button
   - Hero `Time Made Simple` (golden yellow *Simple*) with subtitle and the official clock + 24H / 12 AM/PM conversion emblem
   - 2×2 feature cards that open each tool: `24H → 12H Converter`, `12H → 24H Converter`, `Time Difference Calculator`, `Time Reference`
2. **24H → 12H Converter**
   - Hour (`00–23`) and Minute (`00–59`) selectors (default `18:45`)
   - Convert button; dark navy `24-Hour Time` card and light-green `Converted Time` card (`06:45 PM` by default)
   - Copy and Reset actions, inline validation and toast notifications
3. **12H → 24H Converter**
   - Hour (`01–12`) and Minute (`00–59`) selectors
   - Visually distinct segmented **AM / PM** buttons (active AM = golden yellow, active PM = royal blue)
   - Default `06:30 PM` → `12-Hour Time` `06:30 PM`, `24-Hour Time` `18:30`
   - Convert, Copy, and Reset actions, inline validation and toast notifications
4. **Time Difference Calculator**
   - Start and End time selectors (hour, minute, AM/PM), default `09:30 AM` to `05:45 PM`
   - Checkbox `End time is next day` (**unchecked** by default; default result `8 Hours 15 Minutes`, `Total Minutes` `495`, `Total Seconds` `29,700`)
   - Calculate button showing start/end context, duration, total minutes (comma-formatted), and total seconds
5. **Time Reference**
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
├── index.html              # All 5 screens, fixed bottom nav, settings modal
├── style.css               # Layout, components, dark theme, responsive & safe-area rules
├── script.js               # Screen router, converters, difference logic, table, theme, settings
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

## Time Difference Rules

- Each time is converted to minutes after midnight (`12:00 AM` = `0`, `12:00 PM` = `720`).
- Difference = end minutes − start minutes.
- If **`End time is next day`** is checked and the difference is `<= 0` (end earlier than, or equal to, start), `1440` minutes (24 hours) are added — so overnight spans cross midnight correctly and equal times with next day checked give 24 hours.
- If **`End time is next day`** is unchecked and end is earlier than start, an inline validation message and error toast are shown and results are not updated with a negative value.
- Equal times without next day = `0 Hours 0 Minutes` (`0` minutes, `0` seconds).
- Results are never negative (`0` to `1,440` minutes, `0` to `86,400` seconds).

## Privacy & Offline Use

All conversions, filtering, and settings run locally in your browser. There are no network API calls, no tracking, no cookies, and no external fonts or libraries — only `localStorage` for your theme and motion preferences. Once the files are on your device (or loaded from a local copy), the app needs no internet connection to function.

## Browser Support

Works in modern browsers supporting ES6 JavaScript and CSS Grid (Chrome, Edge, Firefox, Safari, and current Android/iOS mobile browsers).
