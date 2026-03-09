# Contributing

Contributions are welcome! Here's how to add a new skill or improve an existing one.

---

## Adding a new skill

1. Create a folder with your skill name (use `kebab-case`)
2. Follow this structure:

```
your-skill/
├── SKILL.md          # Required — instructions for the AI
├── README.md         # Required — human-readable docs
└── references/       # Optional — supporting files
```

3. Open a PR with a short description of what the skill does and what you tested it on.

### SKILL.md requirements

- Must have a YAML frontmatter block with `name` and `description`
- `description` should explain **when to use** the skill, not just what it does
- Should be self-contained — avoid assuming tools or setup the user may not have

```yaml
---
name: your-skill-name
description: >
  What this skill does, and when to use it.
  Include trigger phrases like "convert X", "generate Y from Z".
---
```

### README.md requirements

- What the skill does (1–2 sentences)
- Prerequisites / setup
- Usage example
- Known limitations

---

## Improving an existing skill

- Bug fixes and edge case handling are always welcome
- If you're changing behaviour significantly, open an issue first to discuss

---

## Packaging

To generate a `.skill` file for distribution:

```bash
./scripts/package.sh <skill-name>
```

This creates `<skill-name>.skill` in the repo root.
