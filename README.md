# iPadOS Web

A fan-made iPadOS-style experience that runs in the browser. Built with React, TypeScript, and Vite.

> **Fan-made demo. Not affiliated with, endorsed by, or connected to Apple Inc.**
> iPadOS and Apple are trademarks of Apple Inc. This project uses no Apple code, images, fonts, or other copyrighted assets. All icons, wallpapers, and photos are drawn with CSS and SVG.

## Live demo

https://damonrosshutchins-boop.github.io/ipados-web/

## Run locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5180/ in your browser.

Other scripts:

```bash
npm run build       # Type check, then build to dist/
npm run preview     # Serve the production build at http://127.0.0.1:4180/
npm run typecheck   # Type check only
```

## What is inside

- **Setup Assistant**: 8 steps (language and region, Wi-Fi with password, transfer, Apple Account sign-in, terms, appearance, 4-digit passcode, welcome summary).
- **Lock screen**: Clock, widgets, notifications, flashlight, and passcode unlock. Wrong codes show an error.
- **Home screen**: Three pages you can scroll or switch with the page dots:
  - **Today View**: Weather, Calendar, Batteries, and Photos widgets.
  - **Home Screen**: App grid.
  - **App Library**: Apps grouped by category.
- **Dock**: Six apps, recent apps (optional), and a Search button.
- **Multitasking**: Tap `•••` at the top of an app for Split View, the App Switcher, or Close. The Home bar at the bottom returns to the Home screen.
- **Control Center** (click the top-right of the status bar): Airplane mode, Wi-Fi, Bluetooth, cellular, brightness, volume, music, rotation lock, Do Not Disturb, screen mirroring, Low Power Mode, flashlight, timer, calculator, and camera shortcuts.
- **Notification Center** (click the top-left of the status bar): Notifications with Clear All and per-item dismiss. Click a notification to open its app.
- **Spotlight** (Dock Search): Finds apps, notes, settings panes, and events.
- **Dark and light mode**, 8 wallpapers, text size, bold text, reduce motion, 12/24-hour time, and more.

### Apps (9)

| App | What it does |
| --- | --- |
| Settings | 18 panes plus Apple Account: Wi-Fi, Bluetooth, Cellular, Notifications, Sounds, Focus, Screen Time, General (About, Software Update, Storage, Date & Time, Language & Region, Transfer or Reset), Display & Brightness, Home Screen & App Library, Multitasking & Gestures, Accessibility, Wallpaper, Battery, Privacy & Security, Passcode, Apple Pencil, Siri. Includes a settings search. Some switches (Siri, Apple Pencil, Slide Over, and others marked "demo") are visual only and reset when you leave the pane. |
| Safari | Mock browser with a start page, favorites, address bar, history, and built-in mock pages (apple.com, Wikipedia, GitHub, example.com). No real network requests. |
| Notes | Create, edit, pin, search, and delete notes. Three sample notes are included. |
| Photos | Generated SVG art in Library, Favorites, and Albums views, with a full-screen viewer. |
| Calculator | Working calculator with keyboard-style buttons. |
| Weather | Four cities with hourly and 7-day forecasts and a city picker. |
| Clock | World Clock (real time zones), Alarms with toggles, and a working Stopwatch with laps. |
| Music | Simulated player with play/pause, next/previous, shuffle, repeat, like, and progress. No audio plays. |
| Calendar | Month grid, event list, and add/delete events. |

## Data and privacy

- Everything is a demo. Nothing is sent to Apple or any server.
- Sign-in is a mock form. The password is never stored.
- Notes, events, account details, settings, and notifications are kept in your browser with `localStorage` under the key `ipados-web-state-v1`.
- To erase everything, open **Settings → General → Transfer or Reset iPad → Erase All Content and Settings**, or clear site data in your browser.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

1. Create a public GitHub repository named `ipados-web`.
2. Push this folder to the `main` branch.
3. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. The site goes live at `https://<user>.github.io/ipados-web/`.

The workflow builds with `VITE_BASE=/ipados-web/` so asset paths work on the project page.

## Project layout

```
src/
  App.tsx            Top-level screen switch and theme
  state.tsx          OS state, persistence, auto-lock, overlays
  types.ts           Shared types
  hooks.ts           Time, media query, and date helpers
  wallpapers.ts      CSS-gradient wallpapers
  icons.tsx          SVG icon set
  components/        Setup, Lock, Home, Dock, StatusBar, Control Center,
                     Notification Center, Spotlight, App Switcher, AppShell, UI
  apps/              The nine apps and their metadata
  styles/            base.css (system UI) and apps.css (app styles)
```
