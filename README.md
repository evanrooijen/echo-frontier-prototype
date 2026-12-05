# Echo Frontier — Prototype

Standalone browser-based third-person sci-fi action adventure. Build with `npm install` and `npm run build`, then serve `dist` with `python -m http.server 8000 --directory dist`. GitHub Actions compiles TypeScript and deploys `dist` to Pages. Set Settings → Pages → Source to GitHub Actions. The initial migration preserves the JavaScript logic in a TypeScript file with `@ts-nocheck`; strict typing remains future work.

Recover three energy cores and reach the extraction gate. ECHO-01 follows automatically and fires kinetic bullets at nearby enemies (10 damage, two rounds per second, unlimited ammunition).

| Xbox | Keyboard | Action |
|---|---|---|
| Left stick | WASD | Move |
| Right stick | Left/right arrows or drag | Camera |
| A | Space | Jump |
| B | Shift | Dodge |
| RB | J | Light attack |
| RT | K | Heavy attack |
| LT | Q | Block |
| L3 | Ctrl | Sprint |
| R3 | R | Lock on |
| Menu | Escape | Pause |

Canvas perspective rendering, simple collision and local drone steering. Controller hardware and browser runtime have not been independently tested. This standalone adaptation retains core gameplay but simplifies the original inline HUD, touch controls and visual effects.
