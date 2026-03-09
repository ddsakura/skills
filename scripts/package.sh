#!/bin/bash
# Package a skill folder into a .skill file
# Usage: ./scripts/package.sh <skill-name>

set -e

SKILL=$1

if [ -z "$SKILL" ]; then
  echo "Usage: ./scripts/package.sh <skill-name>"
  exit 1
fi

if [ ! -d "$SKILL" ]; then
  echo "Error: folder '$SKILL' not found"
  exit 1
fi

OUTPUT="${SKILL}.skill"
zip -r "$OUTPUT" "$SKILL/"
echo "✅ $OUTPUT"
