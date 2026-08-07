# Haptics Demo — Mini Apps Implementation Plan

Teaching app demonstrating how haptics change UX. This plan covers **screens and
interactions only**. No haptics are implemented in any chunk — but every chunk
identifies its **haptic seams** so the later layer drops in without refactoring.

---

## 1. Key decisions

| Decision            | Choice                                                          | Rationale                                                                                                            |
| ------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Navigation          | Replace `NativeTabs` with `Stack`                               | Home → 3 mini apps is a drill-down, not peers. Gives free back buttons.                                              |
| Template content    | Delete freely                                                   | Confirmed: the scaffold is all `create-expo-app` boilerplate and can be tossed.                                      |
| Global toggle state | React Context in `src/state/haptics.tsx`                        | "Effect should be global"; no dependency needed.                                                                     |
| Toggle placement    | Shared `<Screen>` wrapper renders it                            | Guarantees identical placement on all 4 screens; one file to change later.                                           |
| Persistence         | **In-memory, defaults to `false`**                              | Confirmed: starts off on every app load.                                                                             |
| Platforms           | **iOS + Android only**                                          | Confirmed. Write no web-specific code and do not spend effort verifying web.                                         |
| Pong engine         | Reanimated `useFrameCallback` + shared values, on the UI thread | Already installed. 60fps without JS-thread jank — critical, since laggy animation would confound the haptics lesson. |
| Headers             | Home: custom in-content title. Mini apps: native stack header   | User asked for a "Haptics Demo" header on home specifically.                                                         |

**Verified against installed versions:** expo-router 57.0.11 (`Stack` still exported
from `expo-router`), reanimated 4.5.1 (`useFrameCallback` exported),
gesture-handler 2.32.0 (`Gesture`, `GestureDetector`), worklets 0.10.1
(`runOnJS` **and** newer `scheduleOnRN` both exported).

---

## 2. Target file tree

```
src/
  app/
    _layout.tsx        (chunk 1 — rewrite: Stack + providers)
    index.tsx          (chunk 2 — home)
    counter.tsx        (chunk 3)
    todos.tsx          (chunk 4)
    pong.tsx           (chunk 5)
    explore.tsx        DELETED (chunk 1)
  state/
    haptics.tsx        (chunk 1 — new)
  components/
    screen.tsx         (chunk 1 — new)
    haptics-toggle.tsx (chunk 1 — new)
    menu-button.tsx    (chunk 2 — new)
    todo-row.tsx       (chunk 4 — new)
    app-tabs.tsx       DELETED (chunk 1)
    app-tabs.web.tsx   DELETED (chunk 1)
```

Untouched: `themed-text.tsx`, `themed-view.tsx`, `animated-icon.tsx`,
`constants/theme.ts`, `hooks/*`.

---

## 3. Shared contracts

**Chunk 1 must implement these exactly.** Chunks 2–5 code against them and may
assume they exist. Do not change these signatures without updating this file.

```ts
// src/state/haptics.tsx
export type HapticsContextValue = {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
};
// `enabled` initialises to false on every app load (no persistence).
export function HapticsProvider(props: { children: React.ReactNode }): React.ReactElement;
export function useHaptics(): HapticsContextValue; // throws if used outside provider
```

```ts
// src/components/haptics-toggle.tsx
// Row: ThemedText "Enable Haptics" + RN core <Switch> bound to useHaptics().
export function HapticsToggle(): React.ReactElement;
```

```ts
// src/components/screen.tsx
export type ScreenProps = {
  /** Large in-content title. Omit on screens using the native stack header. */
  title?: string;
  children: React.ReactNode;
};
// Renders: SafeAreaView -> [optional title] -> <HapticsToggle /> -> children (flex: 1)
export function Screen(props: ScreenProps): React.ReactElement;
```

Routes (typed routes are on, so these are checked at compile time):
`/` · `/counter` · `/todos` · `/pong`

**Conventions all chunks follow** (match existing code):

- Import via `@/` alias. `StyleSheet.create` at file bottom.
- Use `ThemedText` / `ThemedView` and `Spacing` / `useTheme()` — no hardcoded colors.
- Do **not** apply `BottomTabInset` padding; there is no tab bar anymore.
- Screens are default exports.
- **iOS/Android only.** No `.web.tsx` files, no `Platform.OS === 'web'` branches.

---

## 4. Chunks

### Chunk 1 — Foundation & navigation shell ⚠️ blocks everything

**Owns:** `src/state/haptics.tsx`, `src/components/screen.tsx`,
`src/components/haptics-toggle.tsx`, `src/app/_layout.tsx`, `src/app/index.tsx`,
`src/app/counter.tsx`, `src/app/todos.tsx`, `src/app/pong.tsx`; deletes
`src/app/explore.tsx`, `src/components/app-tabs.{tsx,web.tsx}`

**Tasks**

1. Implement the three contracts in §3.
2. Rewrite `_layout.tsx`, preserving `ThemeProvider` + `AnimatedSplashOverlay`:
   `GestureHandlerRootView (flex:1)` → `ThemeProvider` → `HapticsProvider` → `Stack`.
   - `index` → `headerShown: false`; `counter`/`todos`/`pong` → titles
     "Counter" / "Todo List" / "Pong".
   - `GestureHandlerRootView` is required for chunk 5's pan gesture (Android
     especially) and is currently absent.
3. Create **placeholder** screens for all 4 routes — each just `<Screen>` + a
   text label. This unblocks chunks 2–5 to run in parallel.

**Acceptance**

- All 4 routes reachable; back nav works.
- Toggle renders identically at the top of all 4 screens.
- **State is global:** flip it on `/counter`, navigate to `/todos`, still on.
- `pnpm lint && pnpm typecheck` clean.

---

### Chunk 2 — Home screen

**Owns:** `src/app/index.tsx`, `src/components/menu-button.tsx`

Header "Haptics Demo" (`ThemedText type="title"`), the toggle (via `Screen`), and
three `MenuButton`s linking to `/counter`, `/todos`, `/pong`. Give each a short
subtitle (e.g. "Counter — button presses"). `MenuButton` = `Pressable` +
`ThemedView type="backgroundElement"`, rounded, with a pressed opacity state
matching `explore.tsx`'s existing `pressed` style.

**Acceptance:** all three navigate correctly; layout holds on small screens and
in both color schemes.

**Haptic seams:** button press (selection); toggle flip (confirmation pulse).

---

### Chunk 3 — Counter

**Owns:** `src/app/counter.tsx`

Large count display, `−` / `+` buttons, `Reset`. `useState<number>`. Allow
negatives. Buttons large enough for comfortable repeated tapping (min 44pt).

**Acceptance:** increments/decrements/resets; display legible at 3+ digits.

**Haptic seams:** increment, decrement (lighter), reset (heavier), and an
optional milestone pulse every 10 — the milestone is the most interesting
teaching case, so keep the increment handler a single named function.

---

### Chunk 4 — Todo list

**Owns:** `src/app/todos.tsx`, `src/components/todo-row.tsx`

`TextInput` + Add button; list of `{ id: string; text: string; done: boolean }`.
Tap row to toggle done (strikethrough + dimmed); delete button per row. Local
`useState` array, no persistence. Empty-state message. Ignore blank/whitespace
submissions. Use `FlatList`, and keep the input visible above the keyboard
(`KeyboardAvoidingView`, iOS `behavior="padding"`).

**Acceptance:** add / toggle / delete all work; keyboard doesn't cover input;
empty state shows.

**Haptic seams:** add (light), toggle-complete (success — the marquee case),
toggle-incomplete (light), delete (warning).

---

### Chunk 5 — Pong 🔺 highest risk, assign to a strong agent

**Owns:** `src/app/pong.tsx` (+ `src/components/pong/` if it grows)

Paddle at the bottom, draggable horizontally; ball bounces off left, right, and
top walls; missing the paddle respawns a new ball from center. **No scoring.**

**Architecture — all state in Reanimated shared values, mutated inside a
worklet. Never `useState` for ball position.**

```
Shared values: ballX, ballY, velX, velY, paddleX
Play area:     onLayout -> useSharedValue width/height (do NOT assume Dimensions)
Paddle:        Gesture.Pan() -> paddleX = clamp(startX + translationX, 0, width - PADDLE_W)
Loop:          useFrameCallback(frame => { 'worklet'; ... })
Render:        useAnimatedStyle -> transform: [{ translateX }, { translateY }]
```

Frame step (worklet):

1. `dt = frame.timeSincePreviousFrame ?? 16` — clamp to ~32ms to survive stalls.
2. Integrate: `ballX += velX * dt`, `ballY += velY * dt`. **Velocity is px/ms**,
   so motion is frame-rate independent (do not use per-frame deltas).
3. Walls: `ballX <= 0 || ballX >= width - BALL` → `velX = -velX` (clamp position
   back inside so it can't tunnel/stick). Same for `ballY <= 0` on top.
4. Paddle: if ball's bottom crosses paddle top, was above it last frame, and
   `ballX` overlaps the paddle span → `velY = -|velY|` and nudge the ball above
   the paddle. Optionally vary `velX` by hit offset from paddle center.
5. Miss: `ballY > height` → respawn at center with randomized `velX` and
   downward `velY`.

Suggested constants: `BALL 16`, `PADDLE_W 96`, `PADDLE_H 14`, speed ~`0.35 px/ms`.

**Pitfalls**

- Guard the loop until `width`/`height` are non-zero (first frame is 0×0).
- React Compiler is **enabled** — don't read/write shared values during render;
  keep all mutation inside the worklet or gesture callbacks.

**Acceptance:** paddle tracks the finger and clamps at both edges; ball bounces
off exactly 3 sides; paddle hits reflect; misses respawn; runs smoothly and
doesn't tunnel through walls at speed.

**Haptic seams — the technical crux of this app:** wall bounce (light), paddle
hit (medium), miss (error). All three fire **inside a UI-thread worklet**, so
they must cross back to JS via `scheduleOnRN` (worklets 0.10, preferred) or
`runOnJS`. Structure the frame callback so each event is a distinct, clearly
marked branch — that's where the haptic call will go.

---

### Chunk 6 — Cleanup (last, optional)

Remove template components left unused (`hint-row`, `web-badge`,
`external-link`, `collapsible` — **verify** with a grep before deleting), plus
the now-pointless web variants (`web-badge.tsx`, `animated-icon.web.tsx`,
`use-color-scheme.web.ts`). Drop `BottomTabInset` from `theme.ts` if fully
unreferenced, update README to describe the app. Run `pnpm format`.

---

## 5. Dependency graph

```
Chunk 1 (foundation)  ── serial, must land first
        │
        ├── Chunk 2 (home)     ┐
        ├── Chunk 3 (counter)  │ fully parallel — no shared files
        ├── Chunk 4 (todos)    │
        └── Chunk 5 (pong)     ┘
                │
            Chunk 6 (cleanup)
```

File ownership is disjoint across chunks 2–5, so four subagents can run
concurrently with no merge conflicts.

---

## 6. Verification (every chunk)

```bash
pnpm lint && pnpm typecheck
```

Bundle check without a simulator — start `pnpm expo start --port 8099`, then:

```bash
curl -s -o /dev/null -w "%{http_code}\n" \
  "http://localhost:8099/.expo/.virtual-metro-entry.bundle?platform=ios&dev=true"
```

Expect `200`. Chunks 2–5 should also be exercised on a simulator; chunk 5
**requires** it — bundling proves nothing about physics or gesture feel.

---

## 7. Resolved decisions

1. **Boilerplate** — the scaffold is all `create-expo-app` output and may be
   deleted freely. Navigation gets redone.
2. **Toggle** — in-memory, defaults to **off** on every app load. No persistence
   library.
3. **Platforms** — iOS and Android only. No web-specific work or verification.
