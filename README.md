# skills

A collection of AI skills for developers — compatible with Claude Code, Cursor, Copilot, and other LLM-powered tools.

Each skill is a structured prompt + reference bundle that gives an AI assistant a specific, repeatable capability.

---

## Skills

| Skill | Description | Category |
|-------|-------------|----------|
| [native-to-figma](./native-to-figma) | Convert SwiftUI / Jetpack Compose screens into editable Figma frames — no screenshots | Dev Tools |

---

## Installation

### Claude Code

```bash
# Install a single skill
unzip <skill-name>.skill -d ~/.claude/skills/

# Or clone the repo and symlink
git clone https://github.com/YOUR_USERNAME/skills.git
ln -s $(pwd)/skills/native-to-figma ~/.claude/skills/native-to-figma
```

### Other tools (Cursor, Copilot, etc.)

Each skill folder contains a `SKILL.md` with the full instructions. You can paste the contents into your tool's system prompt or custom instructions.

---

## Structure

```
skills/
├── <skill-name>/
│   ├── SKILL.md          # Instructions for the AI (the skill itself)
│   ├── README.md         # Human-readable docs (setup, usage, examples)
│   ├── references/       # Supporting reference files loaded as needed
│   └── extras/           # Companion tools (plugins, scripts, configs)
└── scripts/
    └── package.sh        # Package a skill folder into a .skill file
```

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## License

MIT
