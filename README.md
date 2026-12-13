# 🎬 Tiny Call Sheet

**A simple call sheet builder for film shoots.** Cast and crew open one link on their phone at 5:00 AM and instantly see **where to be and when**.

No sign-in. No backend. Everything runs in your browser.

🔗 **Live demo:** [https://your-app.vercel.app](https://movie-call-sheet.vercel.app/)

---

## ✨ Features

| | |
|---|---|
| 📅 **Shoot day header** | Title, date, location (tap to open Google Maps) and a bold **GENERAL CALL** time |
| 🎞️ **Scenes** | Add, edit and delete scenes. They always sort by time, even if you enter them out of order |
| 📋 **Paste scene list** | Paste lines from an email or chat and import them in one click, with a live preview |
| 🎭 **Cast call times** | Add each actor's call time. Anyone different from General Call is highlighted (e.g. `+1h 30m`) |
| 📱 **Crew view** | A clean, phone-friendly sheet. Split screen on desktop, tabs on mobile |
| 🔗 **Share link** | One tap copies a link you can send on WhatsApp or SMS. It opens straight to the crew view |
| 🖨️ **Print / Save PDF** | A print-ready layout of the sheet only |
| 💾 **Auto-save** | Your work is saved in your browser, so you won't lose it |

---

## 🚀 Run it locally

You need [Node.js](https://nodejs.org) (LTS version).

```bash
# 1. Install the packages
npm install

# 2. Start the app
npm run dev
```

Then open **http://localhost:5173**.

### Other commands

```bash
npm test         # run the unit tests
npm run build    # create the production build
```

---

## 🧭 How to use it

1. **Fill in the shoot day:** title, date, location and General Call time.
2. **Add scenes:** scene number, time and a short description. You can also tag the cast in each scene.
3. **Add cast:** actor, character and call time.
4. **Check the crew view:** this is what everyone will see on their phone.
5. **Share it:** click **Copy link** and send it, or click **Print / PDF**.

💡 **Tip:** use **Paste scene list** to add many scenes at once. For example:

```
07:00 - Sc 12A - EXT. FERRY TERMINAL - DAWN
8:30 AM | 14 | Confrontation on the dock
10:15 - Scene 15B - Chase through spice market
```

---

## 🛠️ Built with

- **React + Vite + TypeScript**
- **Tailwind CSS**, for styling
- **Framer Motion**, for smooth animations
- **LZ-String**, to shrink the sheet into a shareable link
- **Lucide**, for icons
- **Vitest**, for unit tests

---

## 🧱 How it works

```
src/
├── components/   Top bar, forms, scene and cast managers, crew sheet
├── utils/        Time helpers, scene parser, share-link codec, sample data
├── types/        TypeScript types
└── App.tsx       App state, saving, layout
```

- **Times are stored as 24-hour `HH:MM`** (e.g. `14:30`) so sorting is always correct, and shown as 12-hour (`02:30 PM`).
- **Data flows one way:** forms → state → auto-save to the browser → sorted lists → the crew sheet.
- **On startup** the app loads, in this order: a shared link, then your saved draft, then a built-in sample shoot.
- **Share links** compress the whole sheet into the URL (`?s=...`), so no server is needed.

---

## 🎨 Design

- **Colours:** Pauly Jr. Pictures yellow (`#FED30C`) and ink black on a warm paper background
- **Fonts:** Inter for text, JetBrains Mono for times and scene numbers so they line up neatly
- **Motion:** items glide into their correct time slot, with scroll-in cards and a scroll progress bar
- **Print:** animations are switched off, so printed pages are crisp and static

---

## 🌐 Deploy

1. Push this project to GitHub.
2. Import the repo on [Vercel](https://vercel.com). The Vite settings are detected automatically.
3. Click **Deploy**.

---

## ✅ Tests

Unit tests cover time sorting (including midnight), time conversion, the plain-text scene parser and the share-link encoding.

```bash
npm test
```

---

Made by **Abhinav Rajesh** 🎥
