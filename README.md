# qxbao.github.io

Personal site. Plain HTML, CSS and JavaScript: no build step, no dependencies.

Run it locally (the scripts are modules, so open it through a server, not by double-clicking the file):

```sh
npx serve .
```

| Path | What it holds |
|---|---|
| `index.html` | The page and its English text |
| `js/vi.js` | Vietnamese text |
| `js/scene.js` | Clock for sky and petals; lowers the sky's sharpness if a screen can't keep up |
| `js/worker.js` | Runs that scene off the page's own thread on touch screens |
| `js/sky.js` | The night sky, moon, mountains and dawn (WebGL, two passes) |
| `js/petals.js` | Petals and wind (WebGL, one draw call; 2D canvas as fallback) |
| `js/glide.js` | Turns mouse-wheel jumps into one continuous glide |
| `js/demos.js` | The interactive demos and the stack map |
| `js/toss.js` | qxprob's coin toss and the scarves in the wind |
| `js/slash.js` | bgraph's sword stroke through the tests a change cannot reach |
| `js/clones.js` | bint's shadow clones, from hand seal to stamp |
| `js/duel.js` | What happens when you poke the samurai |
| `js/main.js` | Loading screen, scroll, language, motion switch |

Fonts are under the SIL Open Font License, see `fonts/OFL.txt`. The tree, samurai and phoenix were generated with Gemini. Screenshots of C'est la vie are CC BY-NC-SA 4.0.
