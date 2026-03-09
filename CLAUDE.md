# CLAUDE.md

This is a `skills` repo — a collection of structured AI skill bundles for Claude Code and other LLM tools.

---

## Repo conventions

- Each skill lives in its own folder: `<skill-name>/`
- Folder names: `kebab-case`
- Every skill folder must have:
  - `SKILL.md` — instructions for the AI (YAML frontmatter + markdown)
  - `README.md` — human-readable docs (setup, usage, limitations)
- Optional: `references/` for supporting docs, `extras/` for companion tools
- Package a skill: `./scripts/package.sh <skill-name>` → produces `<skill-name>.skill`
- When adding a new skill, update the table in root `README.md`

---

## Skills in this repo

### native-to-figma

Converts SwiftUI / Jetpack Compose screen code into editable Figma frames via a companion local plugin.

**How it works:**
1. Claude scans the project for screen files (`.swift` / `.kt`)
2. Parses UI structure into a normalized tree
3. Generates a JS script
4. User pastes script into the **Native to Figma Runner** Figma plugin → frames appear on canvas

**Companion plugin:** `native-to-figma/extras/ntf-runner-plugin/`
Install: Figma desktop → Plugins → Development → Import plugin from manifest → select `manifest.json`

**Screen detection:**
- SwiftUI: `struct *View: View` or `struct *Screen: View`, >30 lines
- Compose: `@Composable fun *Screen(` at top level, >20 lines
- Skip: ButtonStyle, ViewModifier, ViewModel, files <20 lines
- Limit: ~30 screens per run

**Screen sizes:** iOS 390×844, Android 393×851

**Known JS constraints for generated scripts** (Figma's engine is older):
- No `??` operator → use `||` instead
- No `async/await` → scripts run synchronously
- No `parent` as parameter name → use `container` (conflicts with `window.parent`)
- Do NOT redefine plugin helpers: `createFrame`, `addText`, `createRect`, `hexToRgb`
- Scripts must end with `return [screen1, screen2, ...]`
- Frame names must include `${PROJECT_ID}` prefix (used for safe re-run cleanup)

**Tested on:** SwiftUI iOS app, Jetpack Compose Android app

**Known limitations:**
- Fonts approximated (Inter ≈ SF Pro, Roboto for Android)
- Colors approximated from semantic names (`.blue` → `#007AFF`)
- ScrollView content taller than screen height gets clipped
- Dark mode not rendered (light mode only)

---

## Adding a new skill

1. Create `<skill-name>/` folder
2. Add `SKILL.md` with YAML frontmatter (`name`, `description`)
3. Add `README.md` with setup + usage docs
4. Add to the table in root `README.md`
5. Run `./scripts/package.sh <skill-name>` to verify packaging works
