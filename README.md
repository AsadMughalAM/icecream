# Dollop — Handmade Ice Cream 🍦

An awwwards-leaning landing page for a fictional small-batch ice-cream parlour.
Built with **React + Vite**, a live **Three.js** centerpiece, **GSAP** ScrollTrigger
+ MotionPath, **Lenis** smooth scroll, and handcrafted SVG.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
```

## What's inside

| Section | Effect |
|---|---|
| **Hero** | Live procedural 3D ice-cream cone (pastel studio lighting, mouse parallax) + SplitType char-reveal headline |
| **Marquee** | Tilted infinite flavor ticker |
| **Build your scoop** | **Signature:** pinned section where the 3D scoops *stack onto the cone as you scroll* (scroll → `IceCreamScene.setStackTarget`) |
| **Drizzle** | SVG path that draws on scroll while a cherry rides it via GSAP **MotionPathPlugin** |
| **How we churn** | GSAP pinned **horizontal scroll** panels with snap |
| **Menu** | Sticky **stacking cards** that scale + dim as the next docks; bespoke SVG scoop art per flavor |
| **Find us** | Animated location list + notify form |

The whole page shares **one persistent WebGL canvas** (`SceneContext.jsx`) so the
ice cream is continuous across sections. Smooth scroll (Lenis) is bound to GSAP's
ticker so every ScrollTrigger stays in sync.

## Architecture

```
src/
  lib/gsap.js            registers ScrollTrigger + MotionPathPlugin once
  lib/useSmoothScroll.js Lenis ↔ GSAP ticker (respects reduced-motion)
  three/IceCreamScene.js procedural cone/scoops/cherry/sprinkles + lighting rig
  three/SceneContext.jsx owns the fixed canvas, exposes the scene via context
  components/FlavorArt   parametric SVG scoop illustration (per-flavor palette)
  components/*           one component + CSS Module each
```

## Flavor card imagery

Each card renders a **hand-built SVG scoop illustration** (in `FlavorArt.jsx`) —
on-palette, vector-crisp, and self-contained, so nothing depends on a network
fetch or an API key.

Want real photos instead? Drop a file into `public/flavors/` with the matching
name (see `public/flavors/README.md`) and it layers on top of the SVG art
automatically — works with an Unsplash download or the **gpt-image-2** skill:

```bash
npm i -g @runcomfy/cli && runcomfy login
bash scripts/generate-flavor-images.sh
```

## Accessibility / quality floor

- `prefers-reduced-motion` honoured everywhere (no smooth scroll, no idle 3D
  motion, horizontal panels fall back to a vertical stack, scoops show assembled).
- Visible keyboard focus, semantic landmarks, labelled controls, alt text.
- Responsive down to small phones (3D shifts to centre, copy gets a scrim).

## Notes

- Three.js makes the bundle ~900 KB. For production you could lazy-load the scene
  (`React.lazy` + dynamic import) so first paint isn't blocked by WebGL.
- Built using the installed skills: `frontend-design`, `ui-ux-pro-max`,
  `gsap-framer-scroll-animation`, `threejs-animation`, `svg-animations`, `gpt-image-2`.
