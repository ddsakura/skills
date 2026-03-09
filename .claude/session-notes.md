# Session Notes — native-to-figma

Development session notes for context handoff. Load this when continuing work on native-to-figma.

---

## What was built

A two-part system:
1. **`native-to-figma` skill** — tells Claude how to read SwiftUI/Compose code and generate a Figma script
2. **Native to Figma Runner** — a Figma local plugin that provides helpers and executes the generated script

The key design choice: Claude generates a JS script, user pastes it into the plugin. The plugin handles the Figma API context. This avoids the limitations of the Figma Console.

---

## Why not Figma Console

The Console works for a first run but breaks on the second:

```
Error: Attempted access to object created in plugin,
but the plugin has already been closed
```

Root cause: `async/await` in Console runs the continuation after the plugin context closes. A proper local plugin with `figma.on("run", async () => { ... })` has a stable async context. This is why we use a plugin runner instead of Console.

---

## Bugs fixed and why

| Error | Root cause | Fix |
|-------|-----------|-----|
| `fills: NaN` | `hexToRgb("transparent")` returned NaN | Return `null` for transparent; caller sets `fills = []` |
| `Unexpected token ?` | Figma JS engine doesn't support `??` | Replace all `??` with `\|\|` |
| `parent is not defined` | `parent` conflicts with `window.parent` in plugin UI context | Renamed all helper params to `container` |
| `containsWidget` manifest error | Field is Widget-only, not valid for Plugins | Removed the field |
| `editorType` missing | Required field in manifest | Added `"editorType": ["figma"]` |
| Frame height = hug instead of 844 | `primaryAxisSizingMode` was overridden by children auto-sizing | Force `resize(390, 844)` after all children appended |
| Stale frames stacking on re-run | No cleanup before re-generating | Clear frames matching `${PROJECT_ID}` prefix before running |

---

## Plugin architecture

```
ui.html      → textarea (script input) + Run button + status display
code.js      → figma.on("run", async () => {
                 1. Load fonts (Inter + Roboto)
                 2. Clear stale frames (matching PROJECT_ID prefix)
                 3. Define helpers: createFrame, addText, createRect, hexToRgb
                 4. Execute user script via new Function(...)
                 5. Position screens left-to-right, 80px gap
                 6. figma.closePlugin()
               })
```

Script receives helpers as function arguments — it must NOT redefine them.

---

## Skill phases

1. **Explore** — `find . -name "*.swift" -o -name "*.kt"`, detect screens vs helpers, get project name
2. **Parse** — extract UI tree (layout containers, text, buttons, lists×3 rows, dividers)
3. **Generate** — output JS script using skeleton in `references/figma-plugin-template.md`
4. **Deliver** — output script + paste instructions

---

## Repo structure decided

```
skills/                          ← repo name (neutral, not claude-skills)
├── CLAUDE.md                    ← auto-loaded by Claude Code
├── README.md
├── CONTRIBUTING.md
├── LICENSE (MIT)
├── scripts/package.sh
└── native-to-figma/
    ├── SKILL.md                 ← for AI
    ├── README.md                ← for humans
    ├── references/
    │   ├── swiftui-parser.md
    │   ├── compose-parser.md
    │   └── figma-plugin-template.md
    └── extras/
        └── ntf-runner-plugin/
            ├── manifest.json
            ├── code.js
            └── ui.html
```

---

## Tested successfully on

- **LearnJapanese iOS app** (SwiftUI): 3 screens generated — main practice screen, result screen, settings sheet. Colors, segmented controls, choice buttons with state colors all rendered correctly.
- **Side project Android app** (Compose): 1 screen with NavigationBar, search bar, filter chips, list rows.
