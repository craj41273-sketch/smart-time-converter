# Smart Time Converter – 12-Hour & 24-Hour Time Calculator

A professional, fully static web application for converting time between 24-hour and 12-hour (AM/PM) formats and calculating the exact difference between two times.

Built with **HTML5, CSS3, and pure Vanilla JavaScript (ES6)** only. No backend, no frameworks, no libraries, no build tools.

## Features

- **24-hour to 12-hour converter** (00:00–23:59 → AM/PM)
  - Automatic conversion on input
  - Manual Convert button
  - Clear and Copy result actions
  - Input validation with clear error messages
- **12-hour to 24-hour converter** (01:00–12:59 AM/PM → 00:00–23:59)
  - AM/PM selector
  - Automatic conversion on input
  - Manual Convert button
  - Reset and Copy result actions
  - Input validation with clear error messages
- **Time difference calculator**
  - Start and end time inputs in 12-hour format
  - "Next Day / Overnight" option for spans that cross midnight
  - Results shown as hours/minutes, total minutes, and total seconds
  - Clear human-readable summary and copyable result
  - Validation for invalid/empty inputs and negative spans (when overnight is off)
- **Quick 24-hour reference table**
  - Complete table covering all 24 hours (00:00 to 23:00)
  - Search/filter by time or AM/PM
  - Per-row copy button
  - Responsive table layout
- **Polished UI/UX**
  - Modern, clean dashboard layout
  - Light/dark theme toggle (saved in your browser)
  - Responsive design for desktop, tablet, and mobile
  - Smooth hover effects and clear result cards
- **Private and lightweight**
  - 100% client-side calculations
  - No login, no backend, no API calls, no tracking
  - No external fonts or icon libraries
  - Works offline once the files are available locally

## Project Structure

```text
.
├── index.html   # App structure and content
├── style.css    # Styles, layout, responsive rules, theme
├── script.js    # Conversion logic, validation, interactions
└── README.md    # Project info and deployment instructions
```

## How to Run Locally

1. Download or clone this repository.
2. Make sure these four files are in the same folder:
   - `index.html`
   - `style.css`
   - `script.js`
   - `README.md`
3. Open `index.html` directly in any modern web browser (double-click it).

No installation, no build step, and no server is required.

## GitHub Pages Deployment

This project is ready for direct deployment on GitHub Pages.

1. Create a new GitHub repository (or use an existing one).
2. Upload all four files to the **root** of the repository:
   - `index.html`
   - `style.css`
   - `script.js`
   - `README.md`
3. In your repository, go to **Settings → Pages**.
4. Under **Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` (or your default branch)
   - **Folder:** `/ (root)`
5. Click **Save**.
6. Wait for GitHub Pages to publish the site. Your app will be available at the URL shown on the Pages settings screen.

Notes:
- `index.html` is the main entry point.
- The app uses relative file paths, so it works from the repository root on GitHub Pages.
- No GitHub Actions workflow and no build command are required.

## Calculation Rules (Time Difference)

- Both times are converted to minutes after midnight.
- Difference = end time − start time.
- If **Next Day / Overnight** is enabled and the end time is earlier than the start time, 1440 minutes (24 hours) are added.
- If **Next Day / Overnight** is disabled and the end time is earlier than the start time, a validation message is shown.
- If both times are equal, the duration is zero unless **Next Day / Overnight** is explicitly selected (in which case a full 24-hour day is shown).
- AM/PM, noon (12:00 PM), and midnight (12:00 AM) are handled correctly.
- Negative results are never produced.

## Browser Support

Works in modern browsers that support ES6 JavaScript (Chrome, Edge, Firefox, Safari, and modern mobile browsers).

## Privacy

- No backend requests
- No API calls
- No tracking
- No cookies required
- No user registration
- No external database

All calculations happen locally in your browser.

## License

Free to use and modify. You may add your preferred license file to the repository if needed.