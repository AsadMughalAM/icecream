# Flavor images

These are the image slots for the stacking flavor cards (`src/components/FlavorStack.jsx`).

Until a file exists here, the card shows its pastel gradient fallback — the site
looks finished either way. Drop the generated PNGs in this folder with these exact
names and they appear automatically:

- `strawberry-basil.png`
- `pistachio.png`
- `mango-sticky-rice.png`
- `dark-choc-sorbet.png`
- `lychee-rose.png`

Generate them with the **gpt-image-2** skill once you've authenticated RunComfy:

```bash
npm i -g @runcomfy/cli
runcomfy login           # browser device-code flow
bash scripts/generate-flavor-images.sh
```

See `scripts/generate-flavor-images.sh` for the exact prompts (tuned to the
gpt-image-2 prompting guidance: subject + setting + mood, one style anchor).
