#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# Generate Dollop flavor-card images with the gpt-image-2 skill (RunComfy).
#
# Prereqs (one-time):
#   npm i -g @runcomfy/cli
#   runcomfy login            # browser device-code flow, or set RUNCOMFY_TOKEN
#
# Run from the project root:
#   bash scripts/generate-flavor-images.sh
#
# Each image is square (1024_1024) so the card's `object-fit: cover` crops it
# cleanly. Prompts follow the gpt-image-2 guidance: concrete subject + setting +
# mood, compositional cues, a single style anchor, no conflicting instructions.
# ---------------------------------------------------------------------------
set -euo pipefail

OUT="$(cd "$(dirname "$0")/.." && pwd)/public/flavors"
mkdir -p "$OUT"

STYLE="soft studio product photograph, pastel cream background, gentle window light, shallow depth of field, centered subject, appetising, high detail, no text"

gen () {
  local name="$1"; shift
  local prompt="$1"; shift
  echo "▶ $name"
  local tmp
  tmp="$(mktemp -d)"
  runcomfy run openai/gpt-image-2/text-to-image \
    --input "{\"prompt\": \"${prompt}, ${STYLE}\", \"size\": \"1024_1024\"}" \
    --output-dir "$tmp"
  # the CLI downloads with a request-id filename; grab the newest png
  local file
  file="$(ls -t "$tmp"/*.png 2>/dev/null | head -1 || true)"
  if [[ -n "$file" ]]; then
    mv "$file" "$OUT/$name.png"
    echo "  ✓ $OUT/$name.png"
  else
    echo "  ✗ no image returned for $name" >&2
  fi
  rm -rf "$tmp"
}

gen "strawberry-basil" \
  "a single rounded scoop of pale pink strawberry ice cream on a waffle cone, fresh basil leaf and a halved strawberry beside it"

gen "pistachio" \
  "a single rounded scoop of soft green pistachio gelato on a waffle cone, scattered crushed pistachios"

gen "mango-sticky-rice" \
  "a single golden-yellow mango ice cream scoop on a waffle cone, a few grains of coconut sticky rice and a mango slice"

gen "dark-choc-sorbet" \
  "a single glossy dark chocolate sorbet scoop on a waffle cone, a shard of dark chocolate, rich and intense"

gen "lychee-rose" \
  "a single pale lavender lychee-rose ice cream scoop on a waffle cone, a fresh lychee and a single rose petal"

echo "Done. Refresh the dev server — images appear on the flavor cards."
