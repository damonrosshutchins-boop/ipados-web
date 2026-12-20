# iPadOS Web

A fan-made iPadOS-style experience that runs in the browser. Built with React, TypeScript, and Vite.

> **Fan-made demo. Not affiliated with, endorsed by, or connected to Apple Inc.**
> iPadOS and Apple are trademarks of Apple Inc. This project uses no Apple code, images, fonts, or other copyrighted assets. All Apple-style icons, wallpapers, and photos are drawn with CSS and SVG. The Music app uses sample cover images from the fan-made SpotifyClone project (see Credits).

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
npm run build        # Type check, then build to dist/
npm run preview      # Serve the production build at http://127.0.0.1:4180/
npm run typecheck    # Type check only
npm run i18n:check   # Check language files and find UI text with no translation
npm run i18n:rebuild # Add machine translations for new UI text to every language
```

UI text is translated at run time from the English source text. Each file in `src/i18n/locales/` maps that text to one language. When you add or change UI text, run `npm run i18n:check`. It lists text with no translation and checks every `#` placeholder. Then run `npm run i18n:rebuild` to add machine translations for the new text. Rebuild needs a network connection. It never changes existing entries, so edited values stay as they are. After a rebuild, edit the new values to make them sound natural. Run `node scripts/i18n.mjs rebuild --dry-run` to preview the changes first.

## What is inside

- **Setup Assistant**: 8 steps (language and region, Wi-Fi with password, transfer, Apple Account sign-in, terms, appearance, 4-digit passcode, welcome summary).
- **Lock screen**: Clock, widgets, notifications, flashlight, and passcode unlock. Wrong codes show an error.
- **Home screen**: Three pages you can drag, swipe, or switch with the page dots:
  - **Today View**: Weather, Calendar, Batteries, and Photos widgets.
  - **Home Screen**: App grid with widgets you can add, move, and remove in edit mode. Widgets: Clock, Weather, Calendar, Batteries, Photos, and Notes, each in Small and Medium sizes. Apps that do not fit stay in the App Library, and removed apps show an **Add** button in the App Library.
  - **App Library**: Apps grouped by category.
- **Dock**: Eight apps, recent apps (optional), and a Search button.
- **Multitasking**: Drag up on the Home bar at the bottom to see all open apps in the App Switcher. Swipe a card up or click its `×` to close an app. Tap the Home bar to go Home. Tap `•••` at the top of an app for Split View, Slide Over, or Close. Slide Over keeps one app in a small floating card over another app. Drag the card's top bar (or focus it and use the arrow keys) to move it, or use its buttons to open it full screen or close it.
- **Home Screen widgets**: Tap **Edit** (or press and hold the Home Screen) to make items wiggle. Tap **Add Widget** to open the gallery and add Clock, Weather, Calendar, Batteries, Photos, or Notes in Small or Medium size. The gallery warns you when the new widget will push items off the page. Drag items to move them, tap `−` to remove an item (apps can be added back from the App Library), and tap **Done** or press Esc to finish. Widgets show sample data from the apps. Tap a widget to open its app.
- **Control Center** (click the top-right of the status bar): Airplane mode, Wi-Fi, Bluetooth, cellular, brightness, volume, music, rotation lock, Do Not Disturb, screen mirroring, Low Power Mode, flashlight, timer, calculator, and camera shortcuts.
- **Notification Center** (click the top-left of the status bar): Notifications with Clear All and per-item dismiss. Click a notification to open its app.
- **Spotlight** (Dock Search): Finds apps, notes, settings panes, and events.
- **Touch keyboard**: Tap or click any text field to open an iPad-style on-screen keyboard. It has a prediction bar, Shift and Caps Lock, 123 and #+= symbol pages, an emoji page, a contextual Return key (return, search, send, or go), hold-to-delete, and a hide key. Apps, modals, Spotlight, Split View, and Slide Over fit above the keyboard. Dictation is not included. A physical keyboard also works. Prediction words and key labels follow the selected language.
- **Languages**: Choose English, Spanish, French, German, Italian, Simplified Chinese, Japanese, Korean, or Portuguese in the Setup Assistant or in **Settings → General → Language & Region**. The interface changes right away, and the choice is saved with your settings. Dates, times, and numbers use the selected language. Demo text such as sample mail, weather, Stocks labels, Settings panes, app controls, touch keyboard labels, and sample reminders, events, and demo chat messages is translated. App names in the language picker use native labels. Your own notes, reminders, events, chat messages, names, and other text you type stay exactly as entered. Live chat messages from other people, live market news, and real websites in Safari are not translated.
- **Dark and light mode**, 8 CSS-gradient wallpapers, text size, bold text, reduce motion, 12/24-hour time, and more.

### Apps (19)

| App | What it does |
| --- | --- |
| Settings | 18 panes plus Apple Account: Wi-Fi, Bluetooth, Cellular, Notifications, Sounds, Focus, Screen Time, General (About, Software Update, Storage, Date & Time, Language & Region, Transfer or Reset), Display & Brightness, Home Screen & App Library, Multitasking & Gestures, Accessibility, Wallpaper, Battery, Privacy & Security, Passcode, Apple Pencil, Siri. Notifications lists all 19 apps. Includes a settings search. Some switches (Siri, Apple Pencil, the Multitasking switches, and others marked "demo") are visual only and reset when you leave the pane; use the ••• menu to start Split View and Slide Over. |
| Safari | Real web browser. Type an address or a search, or tap a favorite. Websites load inside Safari in a sandboxed frame that cannot navigate the main ipados-web page. Has Back, Forward, Reload, Copy link, and Open in New Tab. Favorites: Wikipedia, Bing, Example, OpenStreetMap, Weather.gov. Text that is not a web address runs a Bing search. A bar above the page offers Open in New Tab in case the page stays blank. Needs a network connection. |
| Messages | Live public chat with other people on this site. Pick a name, then send messages that appear for everyone in real time. Uses the free public HiveMQ MQTT test broker and shows up to 12 hours of recent messages. New messages arrive while the app is open. Also has three demo chats (Maya Chen, Dad, Design Team) that stay in your browser, with search and thread switching. |
| Mail | Three-pane demo mailbox with Inbox, Sent, Drafts, and Trash. Read, mark unread, move to Trash, and compose new mail. Sample mail loads again when you reopen the app. |
| Maps | OpenStreetMap embed with seven places and a place search (uses OpenStreetMap search). Needs a network connection. |
| Notes | Create, edit, pin, search, and delete notes. Three sample notes are included. |
| Reminders | Add, complete, and delete reminders. Saved in your browser. |
| Files | Browse Recents, iCloud Drive, and On My iPad folders. Open text, PDF-style, and image sample files in a preview panel. Sample data only. |
| Stocks | Real market data from Yahoo Finance through the free cors.dev proxy, with a watchlist saved in your browser, search for stocks, ETFs, indexes, and more, live sparklines, five chart ranges with a hover price, key stats, the last market time, and clickable news links. Refresh prices with the refresh button, or let them update every minute. Needs a network connection. Prices may be delayed. For information only. |
| Freeform | Draw on a canvas with 7 colors and 3 line sizes. Includes Undo and Clear. The drawing is saved in your browser. |
| App Store | Demo storefront with Today and Top Apps tabs. **GET** changes to **OPEN** and shows a toast. No real downloads or payments. |
| Tips | Ten tip cards that open Control Center, Split View, Slide Over, Search, Camera, Safari, Freeform, and settings panes. |
| Photos | Generated SVG art plus real photos taken with Camera, in Library, Favorites, and Albums views, with a full-screen viewer. Camera photos can be deleted. |
| Camera | Uses your device camera (asks for permission) with a live preview, shutter, camera flip, and a file picker fallback when no camera is found. Photos are scaled down and saved in Photos. The last 8 camera photos are kept, and older ones are removed when storage is low. |
| Calculator | Working calculator with keyboard-style buttons. |
| Weather | Four cities with hourly and 7-day forecasts and a city picker. |
| Clock | World Clock (real time zones), Alarms with toggles, and a working Stopwatch with laps. |
| Music | Spotify-style demo ported from the fan-made [SpotifyClone](https://github.com/shubhamsinghshubham777/SpotifyClone) project: top bar with search, a collapsible library with filters, quick links, 10 playlist rows with show-all grids, and a simulated player with play/pause, next/previous, shuffle, repeat, save, progress, and volume. Works in full screen, Split View, and Slide Over. No audio plays. |
| Calendar | Month grid, event list, and add/delete events. |

### Credits

The Music app layout and sample content are adapted from [SpotifyClone](https://github.com/shubhamsinghshubham777/SpotifyClone) by shubhamsinghshubham777. Its sample cover images are resized and stored in `public/music/`. This is a fan-made demo with no audio, and it is not affiliated with or endorsed by Spotify. All sample names and cover images belong to their respective owners. Spotify is a trademark of Spotify AB.

Stocks uses public market data from Yahoo Finance, fetched through the [cors.dev](https://cors.dev/) proxy. Yahoo Finance is a service of Yahoo, Inc. This project is not affiliated with or endorsed by Yahoo.

### Not included

This demo does not have real Apple services or most device hardware. It has no App Store installs, Siri, Apple Account or iCloud sync, Microphone, video recording, FaceTime, Phone, real push notifications, Face ID or Touch ID, Stage Manager, or audio playback. Home Screen widgets show sample data and cannot be resized after you add them. Some features look like iOS but only show sample data. Stocks shows market data for information only: it cannot buy or sell stocks, has no portfolio, and prices may be delayed or unavailable. The touch keyboard is simulated: dictation does not work, and on a tablet the device's own on-screen keyboard can also open when you tap a field.

## Data and privacy

- Everything is a demo. It does not send data to Apple. Safari loads real third-party websites in a sandboxed frame inside the app, and Maps loads real maps in a frame, when you open them. Camera uses your device camera only after you allow it. The Messages live chat sends your chat name and messages to a free public MQTT test broker (HiveMQ) so other visitors can read them in real time.
- Messages live chat is public. Anyone who finds the chat topic can read it, and names are not verified, so anyone can post with any name. The broker keeps recent messages for up to 12 hours. Do not share private information in the live chat.
- Sign-in is a mock form. The password is never stored.
- Notes, events, demo Messages chats, Reminders, the Freeform sketch, camera photos (up to 8, scaled down to 1024 px), your chat name and random chat ID, account details, settings, the Home Screen layout (apps and widgets), and notifications are kept in your browser with `localStorage` under the key `ipados-web-state-v1`. Live chat messages are not stored in your browser.
- Stocks loads live quotes, charts, search results, and news from Yahoo Finance through the public cors.dev proxy. Yahoo Finance and cors.dev receive network request details, such as your IP address, like any other website. Your Stocks watchlist is saved in your browser under the key `ipados-web-stocks-watchlist-v1`. Market data is for information only and is not for trading.
- Mail, Files, App Store, and Music use sample data that is not saved. Music plays no audio.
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
  components/        Setup, Lock, Home, Home widgets, Widget gallery, Dock,
                     StatusBar, Control Center, Notification Center, Spotlight,
                     Touch keyboard, App Switcher, AppShell, UI
  i18n/              Language list, runtime translation layer, and one lazy-loaded
                     dictionary per language (English is the source text)
  apps/              The 19 apps and their metadata
  styles/            base.css (system UI), apps.css, and more-apps.css (app styles)
public/music/        Sample cover images for the Music app (adapted from SpotifyClone)
scripts/i18n.mjs     Checks and rebuilds the language dictionaries
```
