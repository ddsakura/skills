---
name: native-to-figma
description: >
  Reverse-engineers existing iOS (SwiftUI) and Android (Jetpack Compose) native app code
  into editable Figma frames — without screenshots. Use this skill whenever the user wants
  to bring their existing native mobile app UI into a design tool for iteration, has SwiftUI
  or Compose code they want to visualize in Figma, or says things like "轉到 Figma", "sync
  my app to Figma", "generate Figma frames from my code", "code to design", or "I already
  have the code, I want to design/iterate". Works with any project structure: monorepo,
  separate repos, 1–30+ screens. Outputs a JS script the user pastes into the
  "Native to Figma Runner" Figma plugin to create fully editable frames.
---

# Native → Figma Skill

Converts existing SwiftUI and/or Jetpack Compose source code into editable Figma frames
via the **Native to Figma Runner** Figma plugin. No screenshots. No manual copy-paste.

---

## Setup (一次性，第一次使用時說明)

The user needs the **Native to Figma Runner** plugin installed in Figma (local plugin,
free plan compatible). If they don't have it yet, tell them:

> 你需要先安裝 Native to Figma Runner plugin。這是一個 local plugin，免費版 Figma 就能用。
> 請告訴我，我可以幫你產生 plugin 檔案。

Once installed, the workflow is:
1. Claude generates a script from the user's code
2. User opens Figma → Plugins → Development → Native to Figma Runner
3. User pastes the script into the plugin's textarea
4. User clicks Run → frames appear on canvas

---

## Phase 1 — Explore Project Structure

Use `bash_tool` to scan the project. If the user pastes code directly in chat (no file
system access), skip to Phase 2 and treat the pasted files as the full project.

```bash
# Detect project type and find screen files
find . -name "*.swift" -o -name "*.kt" | head -60
find . -name "*.swift" | xargs grep -l "var body: some View" 2>/dev/null | head -20
find . -name "*.kt" | xargs grep -l "@Composable" 2>/dev/null | head -20

# Detect project name
basename $(pwd)
```

**Identify:**
- **Project name** — use `basename $(pwd)`. This becomes the `PROJECT_ID` tag.
- Is it SwiftUI, Compose, or both?
- Which files are Screens vs components/helpers?
  - SwiftUI: `struct *View: View` or `struct *Screen: View`
  - Compose: `@Composable fun *Screen(` at top level
- How many screens? (up to ~30)
- Any shared design token file? (colors, fonts, spacing)

Read reference files for parsing rules:
- SwiftUI → `references/swiftui-parser.md`
- Compose → `references/compose-parser.md`

---

## Phase 2 — Parse UI Structure

For each screen file, extract a normalized UI tree. See reference files for details.

**Parsing priorities:**
1. Layout containers (VStack/Column → VERTICAL, HStack/Row → HORIZONTAL)
2. Text nodes with font/color
3. Buttons with labels and styles
4. Images/icons (placeholder rectangles)
5. Lists (render 3 placeholder rows)
6. Dividers, spacers

**Do NOT render:** animations, conditional logic (render default branch),
dynamic data (use placeholder strings).

---

## Phase 3 — Generate Script

Read `references/figma-plugin-template.md` for the exact script structure.

### Critical Rules

**1. Script format for Native to Figma Runner plugin:**

The script runs inside the plugin's sandboxed context. The plugin already provides
these helper functions — the script must NOT redefine them:
- `createFrame(name, opts)`
- `addText(container, content, opts)`
- `createRect(container, name, opts)`
- `hexToRgb(hex)`

The script receives these as function arguments and also has access to `PROJECT_ID`
and `page` (current Figma page).

The script **must end with `return [screen1, screen2, ...]`** — an array of FrameNodes.
The plugin handles positioning and appending to the page.

**2. App-specific helpers ARE allowed in the script:**

The script can define its own helper functions on top of the provided ones, e.g.:

```js
const C = { bg: "#FFFFFF", primary: "#007AFF", ... };
function row(container, name, opts = {}) { ... }
function card(container, name, w) { ... }
function divider(container, w) { ... }
```

These helpers MUST use `container` (not `parent`) as the first parameter name —
`parent` conflicts with browser's `window.parent` and will throw a ReferenceError.

**3. No `??` operator** — Figma's JS engine does not support nullish coalescing.
Always use `||` instead: `opts.gap || 0` not `opts.gap ?? 0`.

**4. No `async/await`** — The script runs synchronously inside the plugin's async
context. Do not use `await` or `async` anywhere in the script.

**5. Frame naming:**
```js
const screen = createFrame(`${PROJECT_ID} ScreenName`, { ... });
```

**6. Screen sizes:**
- iOS (SwiftUI): 390 × 844 (iPhone 14)
- Android (Compose): 393 × 851 (Pixel 6)
- If content is taller than screen (ScrollView), use height that fits content instead of fixed 844

### Script Skeleton

```js
// ─── APP COLORS ──────────────────────────────────────────────────────────────
const C = {
  bg: "#FFFFFF",
  secondaryBg: "#F2F2F7",
  primary: "#007AFF",
  label: "#000000",
  secondary: "#8E8E93",
  separator: "#C6C6C8",
};

// ─── APP-SPECIFIC HELPERS (optional) ─────────────────────────────────────────
function row(container, name, opts) {
  opts = opts || {};
  const f = createFrame(name, {
    w: opts.w || 358, dir: "HORIZONTAL",
    gap: opts.gap || 8,
    pad: opts.pad || { top: 10, bottom: 10, left: 14, right: 14 },
    bg: opts.bg || C.bg, radius: opts.radius || 0,
    primarySize: "FIXED", counterSize: "AUTO",
    crossAlign: "CENTER",
  });
  container.appendChild(f);
  return f;
}

function card(container, name, w) {
  w = w || 358;
  const f = createFrame(name, {
    w: w, dir: "VERTICAL", gap: 0,
    bg: C.bg, radius: 16,
    stroke: C.separator, strokeW: 1,
    primarySize: "AUTO", counterSize: "FIXED",
  });
  container.appendChild(f);
  return f;
}

function divider(container, w) {
  createRect(container, "Divider", { w: w || 358, h: 1, bg: C.separator });
}

// ─── SCREEN BUILDERS ─────────────────────────────────────────────────────────
function buildHomeScreen() {
  const screen = createFrame(`${PROJECT_ID} HomeScreen`, {
    w: 390, h: 844, dir: "VERTICAL", gap: 0,
    bg: C.bg, primarySize: "FIXED", counterSize: "FIXED",
  });

  // StatusBar
  const statusBar = createFrame("StatusBar", {
    w: 390, h: 44, dir: "HORIZONTAL",
    bg: C.bg, primarySize: "FIXED", counterSize: "FIXED",
    pad: { top: 0, bottom: 0, left: 16, right: 16 }, crossAlign: "CENTER",
  });
  addText(statusBar, "9:41", { size: 15, style: "Semi Bold", color: C.label });
  screen.appendChild(statusBar);

  // NavigationBar
  const navBar = createFrame("NavigationBar", {
    w: 390, h: 52, dir: "HORIZONTAL",
    bg: C.bg, pad: { top: 8, bottom: 8, left: 16, right: 16 },
    primarySize: "FIXED", counterSize: "FIXED", crossAlign: "CENTER",
  });
  addText(navBar, "Screen Title", { size: 17, style: "Semi Bold", color: C.label });
  screen.appendChild(navBar);

  // Content
  const content = createFrame("Content", {
    w: 390, dir: "VERTICAL", gap: 16,
    bg: C.bg, pad: 16,
    primarySize: "AUTO", counterSize: "FIXED",
  });
  addText(content, "Hello", { size: 28, style: "Bold", color: C.label, width: 358 });
  screen.appendChild(content);

  return screen;
}

// ─── RETURN ALL SCREENS ──────────────────────────────────────────────────────
return [
  buildHomeScreen(),
];
```

---

## Phase 4 — Deliver to User

Present the script as a code block, then give instructions:

```
## 使用方式

1. 打開 Figma，開啟任意 Design 檔案
2. Plugins → Development → Native to Figma Runner → Run
3. Project ID 填入：{projectName}
4. 把下面的 script 全選貼入 Script 欄
5. 按 ▶ Run
6. {N} 個畫面會出現在目前的 Page 上
```

Also mention:
- Fonts assumed (Inter for iOS, Roboto for Android)
- Colors approximated (list key mappings used)
- Screens skipped and why

---

## Edge Cases

| Situation | Handling |
|-----------|----------|
| User pastes code in chat (no file system) | Skip Phase 1, treat pasted files as full project |
| File has no View/Composable | Skip it |
| Screen > 300 lines | Parse top-level only, collapse deep nesting into placeholder rect |
| Custom component (e.g. `MyButton`) | Render as styled rectangle with label |
| Dark mode variants | Light mode only, note dark mode exists |
| Same screen name on multiple platforms | Suffix `_iOS` / `_Android` |
| TabView / BottomNavBar | Render as horizontal frame at bottom |
| ScrollView with tall content | Use content height instead of fixed 844 |

---

## Quality Bar

Before delivering the script, verify:
- [ ] Runs without errors in the plugin
- [ ] Ends with `return [...]` array of frames
- [ ] One frame per screen
- [ ] No `??` operators (use `||`)
- [ ] No `async/await`
- [ ] Does NOT redefine `createFrame`, `addText`, `createRect`, `hexToRgb`
- [ ] All helper functions use `container` not `parent` as first parameter
- [ ] Frame names include `${PROJECT_ID}` prefix
- [ ] Correct layout direction per container type
