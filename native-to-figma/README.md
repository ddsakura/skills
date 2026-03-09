# native-to-figma

Convert SwiftUI and Jetpack Compose screens into editable Figma frames — directly from source code, no screenshots needed.

Works with Claude Code. The generated script runs via a companion Figma local plugin.

---

## How it works

```
Your SwiftUI / Compose code
    ↓ Claude reads the code and generates a JS script
Open Figma → Native to Figma Runner → paste script → Run
    ↓
Editable Figma frames appear on canvas ✅
```

---

## Prerequisites

- **Claude Code** with this skill installed
- **Figma desktop app** (free plan works)
- **Native to Figma Runner** — a local Figma plugin included in [`extras/ntf-runner-plugin/`](./extras/ntf-runner-plugin/)

---

## Setup (one-time)

### 1. Install the skill

```bash
# Option A — via .skill file
unzip native-to-figma.skill -d ~/.claude/skills/

# Option B — symlink from this repo
ln -s $(pwd)/native-to-figma ~/.claude/skills/native-to-figma
```

### 2. Install the Figma plugin

1. Open Figma desktop
2. Plugins → Development → **Import plugin from manifest**
3. Select `extras/ntf-runner-plugin/manifest.json`

---

## Usage

In any project with SwiftUI or Compose files, tell Claude Code:

```
sync to Figma
```

or

```
把畫面轉到 Figma
```

Claude will:
1. Scan your project for screen files
2. Parse the UI structure
3. Generate a JS script

Then:
1. Open Figma → Plugins → Development → **Native to Figma Runner** → Run
2. Paste the script
3. Click ▶ Run

---

## Without Claude Code

You can also paste your SwiftUI / Compose file contents directly into any Claude chat and ask it to generate a Figma script. Install the plugin the same way, then paste the output.

---

## What gets converted

| SwiftUI | Compose |
|---------|---------|
| `VStack` / `HStack` / `ZStack` | `Column` / `Row` / `Box` |
| `Text` | `Text` |
| `Button` | `Button` |
| `List` (3 placeholder rows) | `LazyColumn` (3 rows) |
| `NavigationView` / `TabView` | `Scaffold` / `BottomNavigation` |
| `Image` / `AsyncImage` | `Image` (placeholder rect) |

**Not converted:** animations, conditional logic (default branch rendered), dynamic data (placeholder strings used).

---

## Known limitations

- Fonts approximated: Inter for iOS (SF Pro), Roboto for Android
- Colors approximated from SwiftUI/Compose semantic names (`.blue` → `#007AFF`)
- ScrollView content taller than the screen height gets clipped
- Up to ~30 screens per run

---

## Companion plugin

Source code for the **Native to Figma Runner** Figma plugin is in [`extras/ntf-runner-plugin/`](./extras/ntf-runner-plugin/).
