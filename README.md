<div align="center">

<img src="logo-icon.png" alt="Smart Time Converter logo" width="120" />

# ⏱️ Smart Time Converter

### **Convert • Calculate • Compare • Schedule**

*A fast, mobile-first time utility that runs 100% in your browser — no backend, no tracking, no install required.*

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-GitHub_Pages-0878F9?style=for-the-badge)](https://craj41273-sketch.github.io/smart-time-converter/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#-tech-stack)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#-tech-stack)
[![JavaScript](https://img.shields.io/badge/Vanilla_JS_(ES6)-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111)](#-tech-stack)
[![No Dependencies](https://img.shields.io/badge/Dependencies-0-16A36A?style=for-the-badge)](#-privacy--offline-use)
[![Offline Ready](https://img.shields.io/badge/Works-Offline-071B49?style=for-the-badge)](#-privacy--offline-use)

<br/>

> 🌙 **Dark mode** · 📱 **Mobile-first** · 🧭 **6 in-app screens** · ⚡ **Instant calculations** · 🔒 **Private by design**

</div>

---

## ✨ What It Does

**Smart Time Converter** is a fully static, six-screen time toolkit built with pure HTML, CSS, and Vanilla JavaScript. It handles everyday time conversions, time-difference math, a full 24-hour reference table, and a real-world **3-Phase & Line Schedule Calculator** — all without a server, API, or library.

<table>
  <tr>
    <td align="center">🔁<br/><b>Convert</b><br/><sub>24H ↔ 12H instantly</sub></td>
    <td align="center">🧮<br/><b>Calculate</b><br/><sub>Exact time differences</sub></td>
    <td align="center">📅<br/><b>Schedule</b><br/><sub>3-Phase / line planning</sub></td>
    <td align="center">📖<br/><b>Reference</b><br/><sub>Full 24-hour table</sub></td>
    <td align="center">🌗<br/><b>Theme</b><br/><sub>Dark mode + motion control</sub></td>
  </tr>
</table>

---

## 🧭 Screens & Features

The app switches between six `<section>` screens in JavaScript (no page reloads, browser back/forward supported) with a **fixed bottom navigation bar** on every screen: `Home` · `Converter` · `Difference` · `Reference` · `Schedule`.

### 🏠 1. Home
- Navy header with the official clock mark, **Smart / Time Converter** title, dark/light theme toggle, and settings button.
- Hero **Time Made *Simple*** (golden-yellow accent) with the official clock + 24H / 12 AM/PM conversion emblem.
- Feature cards that open each tool: `24H → 12H Converter`, `12H → 24H Converter`, `Time Difference Calculator`, `Time Reference`, and `3-Phase & Line Schedule`.

### 🔵 2. 24H → 12H Converter
- Hour (`00–23`) and Minute (`00–59`) selectors (default `18:45`).
- **Convert** button with a dark-navy `24-Hour Time` card and a light-green `Converted Time` card (`06:45 PM` by default).
- **Copy** and **Reset** actions, inline validation, and toast notifications.

### 🟡 3. 12H → 24H Converter
- Hour (`01–12`) and Minute (`00–59`) selectors.
- Visually distinct segmented **AM / PM** buttons (active AM = golden yellow, active PM = royal blue).
- Default `06:30 PM` → `12-Hour Time` `06:30 PM`, `24-Hour Time` `18:30`.
- **Convert**, **Copy**, and **Reset** actions with inline validation and toasts.

### 🟢 4. Time Difference Calculator
> **24-hour format only** — no AM/PM controls, no 12-hour inputs.

- Start and End time numeric inputs: Hour (`00–23`) and Minute (`00–59`), displayed as `HH:MM` (default `09:30` to `17:45`).
- Checkbox: **`End time is next day (Overnight)`** (unchecked by default).
- Green result card: `Time Difference` **`08 Hours 15 Minutes`**, plus `Start Time` `09:30`, `End Time` `17:45`, `Total Minutes` `495`, `Total Seconds` `29,700`.
- `Calculate Difference` primary button (plus instant live recalculation as you type), **Copy Result**, and **Reset**.
- Friendly inline validation for empty inputs, out-of-range hours/minutes, invalid formats, and any `AM`/`PM` entry.

### 🏭 5. 3-Phase & Line Schedule Calculator
> **Dedicated module, 24-hour `HH:MM` only** — no AM/PM. Built for real operating/line schedules.

| Module | What it does |
|---|---|
| **A. 3-Phase Operating Schedule** | Add, remove, and edit intervals (`Start`, `End`, auto-calculated `Duration`) + `+ Add interval` and `Calculate Schedule`. |
| **📱 Mobile numeric keypad auto-format** | `inputmode="numeric"` fields auto-insert the colon as you type (`0830` → `08:30`, `2400` → `24:00`) with usable cursor/backspace handling and `HH:MM` normalization on blur. |
| **⚡ Instant durations & totals** | Per-row duration and **Total 3-Phase Operating Time** recalculate immediately in integer minutes on start/end edit, add, or remove (no Calculate click required). Totals never fall back to `--:--` while other valid intervals exist. |
| **B. Interruption Calculator** | Auto-detects short gaps (≤ 60 minutes) between consecutive operating intervals as interruptions, plus manual interruption add/remove. No double-counting (union of intervals). |
| **C. Line Schedule Calculator** | Remaining 24-hour intervals not in 3-phase operation or interruptions (long off-shift gaps and day-edge periods belong to Line Schedule). Treats `24:00` as end of day and rejects `24:00` as a start time. |

**Dashboard & outputs:**
- 📊 **Three dashboard cards:** `3-Phase Operating Time` (`07:00`), `Total Interruptions` (`00:05`), `Line Schedule` (`16:55`)
- ✅ **24-hour verification banner:** `07:00 + 00:25 + 16:35 = 24:00` (PASS when the full day is accounted for)
- 📈 **Visual timeline:** horizontally scrollable 24-hour bar — <img src="https://img.shields.io/badge/■-3--Phase-0878F9?style=flat-square" alt="blue"/> 3-Phase · <img src="https://img.shields.io/badge/■-Interruptions-F59E0B?style=flat-square" alt="orange"/> Interruptions · <img src="https://img.shields.io/badge/■-Line_Schedule-16A36A?style=flat-square" alt="green"/> Line Schedule — with tap-to-inspect interval details
- 🌙 **Midnight crossing:** end earlier than start splits into two day segments (e.g. `23:00`–`02:00` → `23:00`–`24:00` and `00:00`–`02:00`)
- 🧾 **Reports & export:** **Copy Results**, **Download Report as CSV**, **Print Schedule** (print stylesheet prints only the schedule screen), plus a detailed on-screen report

**Validation (friendly, inline):** invalid time format, missing input, AM/PM text, overlapping intervals (including midnight-crossing segments), duplicate intervals, equal start/end times, and manual interruptions overlapping operating time.

<details>
<summary><b>🔬 Reusable schedule time helpers (integer minutes only)</b></summary>

<br/>

The schedule module computes everything in **integer minutes** (no string subtraction, no direct math on unformatted digits). Reusable helpers (also exported on `window`):

- `formatTimeInput(value)` — auto-formats raw numeric input to `HH:MM`
- `parseTimeToMinutes(raw, allow2400)` — parses/validates `HH:MM` → integer minutes (`24:00` allowed only when `allow2400` is `true`)
- `calculateIntervalDuration(start, end)` — integer-minute duration (`end - start`, supports midnight crossing)
- `calculateTotalOperatingTime(intervals)` — sums valid operating interval durations
- `formatDuration(minutes)` — formats integer minutes as `HH:MM` (e.g. `420` → `07:00`, `1440` → `24:00`)

</details>

### 📖 6. Time Reference
- Search bar plus `All` / `AM` / `PM` filter chips.
- All 24 hourly rows (`00:00`–`23:00`) in `24-Hour`, `12-Hour`, and `AM/PM` columns (blue header, white text).
- **Copy Table** copies the currently visible rows; fits 320px-wide screens without horizontal scrolling.

---

## ⚙️ Settings & Appearance

- ⚙️ Settings modal reachable from the gear icon on every screen (close via **×**, `Escape`, or tapping outside).
- 🖼️ Shows the full official **Smart Time Converter** lockup logo on a navy brand card.
- 🌙 **Dark Mode** toggle (also on the Home header) — persisted in `localStorage` (`stc-theme`).
- 🌀 **Reduce Motion** switch — persisted in `localStorage` (`stc-reduce-motion`).
- 📐 Mobile safe-area spacing, touch-friendly controls, and a centered framed layout on desktop.

---

## 🎨 Brand & Palette

Official logo artwork is scaled uniformly (aspect ratio preserved) and never redrawn or stretched.

| Swatch | Name | Hex | Role |
|:---:|---|---|---|
| ![#071B49](https://img.shields.io/badge/-%20-071B49?style=for-the-badge) | Deep Navy | `#071B49` | Primary brand / headers |
| ![#061638](https://img.shields.io/badge/-%20-061638?style=for-the-badge) | Dark Navy | `#061638` | Dark surfaces |
| ![#0878F9](https://img.shields.io/badge/-%20-0878F9?style=for-the-badge) | Royal Blue | `#0878F9` | Actions / 3-Phase |
| ![#00A5FF](https://img.shields.io/badge/-%20-00A5FF?style=for-the-badge) | Bright Blue | `#00A5FF` | Accents / highlights |
| ![#FFC400](https://img.shields.io/badge/-%20-FFC400?style=for-the-badge) | Golden Yellow | `#FFC400` | Hero accent / AM active |
| ![#16A36A](https://img.shields.io/badge/-%20-16A36A?style=for-the-badge) | Success Green | `#16A36A` | Results / Line Schedule |
| ![#F3F7FD](https://img.shields.io/badge/-%20-F3F7FD?style=for-the-badge) | Light Background | `#F3F7FD` | App background |
| ![#FFFFFF](https://img.shields.io/badge/-%20-FFFFFF?style=for-the-badge) | White | `#FFFFFF` | Cards / text on dark |

---

## 🗂️ Project Structure

All asset paths are **relative** (no leading `/`), so the app works from a GitHub Pages project URL, a subfolder, or directly from `file://`.

```text
smart-time-converter/
├── index.html              # All 6 screens, fixed bottom nav, settings modal
├── style.css               # Layout, components, dark theme, responsive & safe-area rules
├── script.js               # Router, converters, difference, 3-phase schedule, table, theme, settings
├── manifest.webmanifest    # Web app manifest (PWA metadata + icons)
├── logo.png                # Full official lockup (Settings brand card on navy)
├── logo-icon.png           # Clock + conversion arrows emblem (Home hero)
├── logo-mark.png           # Circular clock mark (Home header badge)
├── icon-192.png            # 192×192 app / Apple touch icon
├── icon-512.png            # 512×512 manifest icon
├── favicon.png             # Browser favicon
└── README.md               # You are here ✨
```

---

## 🚀 Run Locally

1. Download or clone this repository.
2. Keep `index.html`, `style.css`, `script.js`, `manifest.webmanifest`, and the six `.png` files together in the same folder.
3. Open `index.html` directly in a modern browser.

> ✅ **No server. No build step. No `npm install`.** Just open and go.

```bash
# optional: clone and open
git clone https://github.com/craj41273-sketch/smart-time-converter.git
cd smart-time-converter
# then open index.html in your browser
```

---

## 🌐 Deploy on GitHub Pages

1. Push/upload **all** of these files to the repository root (keep them together so relative paths resolve):
   - `index.html`, `style.css`, `script.js`, `README.md`, `manifest.webmanifest`
   - `logo.png`, `logo-icon.png`, `logo-mark.png`, `icon-192.png`, `icon-512.png`, `favicon.png`
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main`, folder `/ (root)`
4. Save and wait for deployment. **No GitHub Actions workflow or build command is required.**

---

## 🧠 Time Difference Rules (24-Hour Only)

- Uses 24-hour `HH:MM` times only (`00:00`–`23:59`). No AM/PM selectors, dropdowns, 12-hour fields, or AM/PM conversion.
- `Start Minutes = (Start Hour × 60) + Start Minute`, `End Minutes = (End Hour × 60) + End Minute`, `Difference = End Minutes − Start Minutes`.
- If **`End time is next day (Overnight)`** is checked and end is earlier than start (`Difference < 0`), `1440` is added. Equal times with overnight checked also return 24 hours (`1440` minutes).
- If **`End time is next day (Overnight)`** is unchecked and end is earlier than start, a friendly validation message is shown and the last valid result stays on screen.
- Equal times without overnight return zero (`00 Hours 00 Minutes`, `0` minutes, `0` seconds).
- `Hours = Math.floor(Difference / 60)`, `Minutes = Difference % 60`, `Total Seconds = Difference × 60`.
- Validation rejects empty fields, hours outside `00–23`, minutes outside `00–59`, non-numeric/decimal inputs, and any `AM` or `PM` text.

---

## 🔒 Privacy & Offline Use

All conversions, filtering, and settings run **locally in your browser**.

- 🚫 No network API calls
- 🚫 No tracking
- 🚫 No cookies
- 🚫 No external fonts or libraries
- ✅ Only `localStorage` for your theme and motion preferences

Once the files are on your device (or loaded once), the app needs **no internet connection** to function.

---

## 🌍 Browser Support

Works in modern browsers supporting ES6 JavaScript and CSS Grid:

| ![Chrome](https://img.shields.io/badge/Chrome-4285F4?style=flat-square&logo=googlechrome&logoColor=white) | ![Edge](https://img.shields.io/badge/Edge-0078D7?style=flat-square&logo=microsoftedge&logoColor=white) | ![Firefox](https://img.shields.io/badge/Firefox-FF7139?style=flat-square&logo=firefoxbrowser&logoColor=white) | ![Safari](https://img.shields.io/badge/Safari-0B7BDA?style=flat-square&logo=safari&logoColor=white) | ![Mobile](https://img.shields.io/badge/Android%20%2F%20iOS-16A36A?style=flat-square&logo=android&logoColor=white) |
|:---:|:---:|:---:|:---:|:---:|
| ✅ | ✅ | ✅ | ✅ | ✅ |

---

<div align="center">

**Made with 💙 & 💛 for simple, accurate time.**

<sub>Smart Time Converter · Static · Fast · Private · Offline-ready</sub>

</div>
