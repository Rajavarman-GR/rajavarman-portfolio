# Portfolio working notes

- Stack: Vite 8, React 19, react-router, GSAP installed, Canvas2D.
- Palette: `--bg #08090A`, `--ink #EAEAE6`, `--muted #A5A7A3`, `--sage #B7CDB0`, `--gold #C7BC8B`, `--line #454740`.
- `WorldCanvas` in `SiteLayout` is the one persistent visual system.
- Home and route wrappers and sections stay transparent over the canvas.
- Keep all existing features, routes, copy, links and backups. No new dependencies or subagents.
- Work additively on `feature/particle-distortion-v4.2`; no reset or force push. Do not merge main.
- Particle scenes follow global scroll with damping, reverse cleanly, respond to pointer and click, pause when hidden, and respect reduced motion.
- Keep cards readable with translucent surfaces; never cover the world with opaque page backgrounds.
- Verify: lint, build, desktop and mobile browser, scroll down/up, routes, pointer, click, console, overflow, reduced motion.
- Publish only after validation, using a normal push to the same branch.
