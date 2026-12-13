# Tiny Call Sheet

A local-first call sheet builder for film shoots. Cast and crew open one link on a phone at 5:00 AM and see where to be and when. No backend, no sign-in, no API keys.

Built from the *Tiny Call Sheet App — Product & System Architecture Blueprint*.

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest unit tests
npm run build      # type-check + production build into dist/
```

Deploy `dist/` to Vercel (framework preset: Vite). No environment variables needed.

## What it does

- **Shoot day header**: title, date, location (Google Maps link in Crew View), general call time.
- **Scenes**: add, inline edit, delete. Scene number, time, description, set note, cast tags. INT/EXT and DAWN/DAY/DUSK/NIGHT pills are read from the slugline.
- **Paste scene list**: paste raw lines such as `8:30 AM | 14 | Confrontation on the dock`, see a live preview (invalid lines are flagged), then import.
- **Cast**: add, edit, delete. Anyone whose call differs from general call is highlighted with a variance pill (`+1h 30m`).
- **Crew View**: chronological scenes and cast on a paper-style card. Split screen on desktop, `Edit sheet / Crew view` tabs on mobile.
- **Share link**: state is compressed with `lz-string` into `?s=`. Opening a link loads Crew View directly.
- **Print / Save PDF**: `window.print()` with an `@media print` stylesheet that outputs only the sheet.
- **Load sample / Clear** in the top bar.

## Architecture

```
src/
├── types/callsheet.ts        ShootMeta, Scene, CastMember, CallSheetState
├── utils/
│   ├── timeUtils.ts          24h "HH:MM" storage, 12h display, sortByTime, variance
│   ├── sceneParser.ts        plain-text scene parser + slugline tag extraction
│   ├── shareCodec.ts         localStorage + LZ-String ?s= codec, state validation
│   ├── sampleData.ts         realistic sample shoot (4 scenes, 3 cast)
│   └── id.ts                 crypto.randomUUID with fallback
├── utils/__tests__/          Vitest: sorting, time conversion, parser, codec
├── components/               TopBar, ShootMetaForm, SceneManager, PasteScenesModal,
│                             CastManager, CallSheetView, ui (shared primitives)
└── App.tsx                   hydration, state, memoised sorting, responsive layout
```

**Data flow** is one-way: form input → `useState` → `useEffect` persists to `localStorage` (`callsheet_v1_data`) → `useMemo` selectors produce `sortedScenes` / `sortedCast` → editors and Crew View render those arrays.

**Hydration order**: `?s=` (decoded, validated, opened in Crew View) → `localStorage` → sample shoot.

## Design decisions

- **24h strings as the source of truth.** `"HH:MM"` from `<input type="time">` sorts reliably, with no timezone handling. Only the display layer converts to 12h.
- **Non-destructive sorting.** Stored order is entry order; `sortByTime` always returns a new array.
- **Validated share links.** Decoded URLs go through `sanitizeState`, which drops malformed rows instead of crashing.
- **Shared links don't overwrite your draft.** While you only read a shared sheet, autosave is paused. Editing (or "Edit a copy") resumes it.
- **Motion with purpose.** Rows glide to their chronological slot (`layout="position"`), the mobile tab indicator uses a shared `layoutId`, and the modal and toast use springs. `prefers-reduced-motion` is respected, and motion wrappers carry `print:!transform-none print:!opacity-100`, so printed output is static.
- **Design system.** Slate workspace canvas on the editing side; warm paper card with an obsidian header and amber GENERAL CALL badge on the crew side. Inter for UI, JetBrains Mono with tabular numerals for times and scene numbers.
- **Trade-offs.** Very large sheets make long share URLs (messaging apps may truncate past a few thousand characters). The parser is heuristic: it expects a time and a scene number in each line.

## How AI tools were used

I used Claude to turn my architecture blueprint into a first implementation: project scaffolding, TypeScript types, the parser/codec utilities, components and Vitest cases. I wrote the blueprint, chose the stack and design direction, and set the requirements. I reviewed the generated code, ran the type-checker, tests and production build, and checked the parser against the blueprint's example inputs. Edits after generation were mine. I'd recommend reading `sceneParser.ts` and `shareCodec.ts` first when reviewing, since they hold the most logic.
