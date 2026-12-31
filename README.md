# qxbao.github.io

Personal site: ten questions philosophy never closed, seen through one pair of ageing eyes from 1849 to 1900, with my work inside them. Plain HTML, CSS and JavaScript: no build step, no dependencies.

Run it locally (the scripts are modules, so open it through a server, not by double-clicking the file):

```sh
npx serve .
```

| Path | What it holds |
|---|---|
| `index.html` | The page and its English text |
| `js/vi.js` | Vietnamese text |
| `js/main.js` | Scroll, scene changes, language, choices, start-up |
| `js/scenes/` | One file per world: its camera, its shader, its dust. `absurd.js` holds the six arguments, whose worlds change with the answer given (`S.picks`); `night.js`, `dusk.js` and `depths.js` the sixteen that are played (`S.game`); `relics.js` puts a heart or a skull into one of them |
| `js/gl/engine.js` | Draws the worlds and adjusts quality to the machine |
| `js/gl/dust.js` | Up to a million particles, moved on the graphics card |
| `js/gl/face.js`, `js/faces.js`, `img/f/` | Whoever speaks, and the horse and hand of Turin: carved heads redrawn in grains, with where their eyes and mouths are |
| `js/gl/body.js`, `img/b/` | People who walk, push and run: baked anatomy, unpacked for the graphics card |
| `js/gl/relic.js` | The skull, the heart and the ribs: scanned meshes drawn as grains, and the line where a face gives way to the bone under it |
| `js/film.js`, `img/v/` | For machines without a graphics card: the same worlds as films wound by the scroll (VP9 with an alpha channel, so that browsers decode them in software: some cards fail when wound back and forth), and the same heads on a plain canvas |
| `js/gl/cuts.js`, `js/cutouts.js` | The way from one world to the next, a cut of its own for each: broken glass, a shutter, a curtain, burning paper, a door. The first file is for the graphics card, the second cuts the same shapes out of the films |
| `js/gl/post.js` | The plain scene change, brush strokes, lens, echo, cracks, wet paint |
| `js/choices.js` | The visitor's answers (kept in their browser only) and the left/right predictor |
| `js/audio.js` | Generated sound, and a theme by Nietzsche |
| `js/demos.js`, `js/toss.js` | The project demos, and what each one does to the world behind it |
| `js/talk.js`, `js/lines.js` | The eight arguments that branch: 34 roads, sixteen speakers, what they say (written for this page from their ideas, not quoted), and the contradictions read back at the end |
| `js/plays.js` | Small running drawings: the seven thought experiments, the 120 accounts, the build times |
| `js/glass.js` | The speech panes, cut glass the renderer bends the world through, and the wrapper every button gets |
| `js/acts.js`, `js/gl/idol.js` | The two acts: a god of sixteen faces that breaks under a held finger and becomes the visitor's own sun, and an eye that looks back for as long as nobody moves |
| `js/games.js`, `js/lines-play.js` | Six of the sixteen that are played: a shadow that follows the lamp in your hand, a snake to bite in time, a trial by sixteen thinkers over your own answers, a letter to hold together with two hands, the closing question dug at through four layers, and a demon who asks for everything again and winds the page back |
| `js/games-more.js` | Four more: a room that lies about everything while you look elsewhere, three people who each know who you are, a butterfly that takes over the steering, and a stone that always rolls back (the page's own slider goes with it). `ECHO` is what the scenes remember of one another: a line on the way in, and sometimes a mark on the picture |
| `js/games-deep.js`, `js/lines-deep.js`, `js/vi-deep.js` | The last six: a god that broke into everything, a sum that wants to be large, four veils over the sky, a village that needs somebody to blame, a night at a desk, and somebody who was never asked |
| `js/forget.js`, `js/scenes/lethe.js` | “Forget everything about me”, on the last screen: a tunnel, then the river Lethe, where a memory gets clearer each time you touch it and only goes when you leave it alone. Tearing the last note deletes the four keys this page keeps in the browser, and nothing else at this address. Loaded only when asked for. |

## The second page

At the end of the first page the visitor is asked whether they want to understand life more deeply. Whoever says yes goes to `life/`, a way down that starts above an open hand and goes in through the skin of one fingertip: a scratch, the dead cells, a nerve, a white cell on the hunt, a mitochondrion, the size at which things stop having a colour, the copying of DNA, a protein folding, water, one atom of hydrogen. Then back up, where the visitor marks on the ruler the size at which life begins: a membrane that assembles itself, bacteria, a drug, a pattern, and the scratch closing.

| Path | What it holds |
|---|---|
| `life/index.html`, `css/life.css` | The page, its English text, what it changes in the style of the first |
| `js/life/main.js`, `js/life/vi.js` | Scroll, the ruler at the edge, the scratch, whoever speaks; Vietnamese text |
| `js/life/world.js`, `js/life/scenes/`, `js/life/grains.js`, `js/life/cuts.js` | Its worlds, its grains and its cuts, handed to the same renderer (`js/gl/engine.js`). A scene may keep a `sheet`, a small simulation on the graphics card: the skin that remembers a scratch, the smell that spreads through blood |
| `js/life/hand.js` | The open hand: a field of distances round a real model, and the folds of its skin, laid on from straight above |
| `js/life/chase.js` | The hunt: a soft body of 48 points that pours itself forward, dents, and closes round what it eats |
| `js/life/membrane.js` | What holds the words of whoever speaks: a cell membrane in SVG |
| `js/life/climb.js`, `js/life/herd.js`, `js/life/breed.js` | What can be played on the way up: feeding bacteria, pouring a drug over them, closing the wound |
| `js/life/egg.js` | One cell that becomes thirty-two inside its shell, and which of them end up on the outside |
| `js/life/net.js`, `js/life/wires.js`, `js/life/beat.js` | Nerve cells that add up what they are told, who can hear whom, and heart cells that find a common time |
| `js/life/maker.js`, `js/life/landing.js` | The workshop that reads the letters the visitor copied, and the virus that does nothing until it touches the right wall |
| `js/life/film.js`, `js/life/film-run.js`, `js/life/film-start.js` | A film of fat in water (210 molecules, Cooke's model in two dimensions), worked out in a worker while one watches, and where it had got to by itself after 313,000 steps |
| `js/life/reel.js`, `img/v/life-*.webm` | For machines without a graphics card: the same worlds as films wound by the scroll |
| `js/life/going.js`, `js/life/print.js` | The way there: the last light of the first page runs along the ridges of a fingertip |

`?film` shows the filmed version of this page too, `?stats` puts `__life` in the console.

## The third page

At the end of the second page the visitor can go on to `after/`: what is left of us. Time runs first, from the first evening without people in Hanoi to three thousand years later. Then the visitor turns out to be somebody else, passing by, who digs up what we left, gives it numbers, guesses what it was for, and gets it wrong in ways that are nearly right. The last find is a reel of film with this website on it. That a copy of code on film could last so long is a story: archives of that kind are made for five hundred to a thousand years, and nobody has promised this site a place in one.

| Path | What it holds |
|---|---|
| `after/index.html`, `css/after.css` | The page, its English text, what it changes in the style of the second |
| `js/after/main.js`, `js/after/vi.js` | Scroll, the ruler of years, who speaks, what the visitor decides each find was; Vietnamese text |
| `js/after/world.js`, `js/after/scenes/`, `js/after/kit.js`, `js/after/grains.js` | Its twenty-one worlds, one file each (the first evening and the arrival share `city.js`), what they have in common, and their grains |
| `js/after/cuts.js` | The way into each find, taken from the find: a flood, a keyhole, a tear in paper, thorns, one frame of film |
| `js/after/digs.js`, `js/after/hand.js` | What the hand does: seeds in a wall, years wound on, bones, a spring; and the finds that share one kind of game (tapping, turning, rubbing, holding, playing) |
| `js/after/hanoi.js`, `img/a/`, `js/after/film.js` | The town from the air; the pictures of this site on the film |
| `js/after/letter.js`, `fonts/hand.woff2` | A love letter written for this page, and the school hand it is written in |
| `js/after/sounds.js`, `js/after/husk.js` | Its sounds, and the ring of dust that holds the words of whoever is left |
| `img/v/after-*.webm` | For machines without a graphics card: the same worlds as films wound by the scroll |

`?film` and `?stats` work here too (`__after` in the console).

## Adding a world

1. Copy a file in `js/scenes/`, give it an `id`, a `cam`, a `look` and a `scene()` shader.
2. Add it to the list in `js/scenes/index.js`.
3. Add `<section class="scene" data-scene="the id" data-year="…" data-age="…">` to `index.html`, where it belongs in the walk.

Mark any element that holds words with `data-calm` (optionally a strength, `data-calm=".7"`) and the world goes quiet behind it.

Useful while working: `?q=-2` to `?q=6` fixes the quality level, `?film` shows the filmed version, `?stats` exposes `__world()` in the console.

## Credits

Fonts are under the SIL Open Font License, see `fonts/OFL.txt`. The two faces of the statue, the sixteen heads, the horse and hand, the donkey and the chicken were generated with Gemini. The heads are imagined portraits, and what they say is written by this site after their ideas, not quoted. The grown people are the male figure of Blender Studio's Human Base Meshes (CC0), moved by the skeleton and weights of [MakeHuman](https://static.makehumancommunity.org/) (CC0), and the child is made from MakeHuman; they walk and run with data from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu/), created with funding from NSF EIA-0196217. The skull (`img/b/skull.body`, `img/f/skull.webp`) is adapted from [High quality skull](https://commons.wikimedia.org/wiki/File:High_quality_skull.stl) by Mariano Coretti and stays under CC BY-SA 4.0. The heart and the ribs are adapted from BodyParts3D, © The Database Center for Life Science, licensed under [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html); the muscle of the ventricles was added here. The open hand (`img/b/hand.body`) is that of the male figure in Blender Studio's [Human Base Meshes](https://www.blender.org/download/demo-files/) (CC0), and its skin (`img/b/palm.webp`) was painted over a render of it with Gemini. The red blood cells (`img/b/red.webp`) are real ones, projected from 3D confocal images: [Waibel et al. 2022](https://zenodo.org/records/7031924), first published by Simionato et al. 2021 (CC BY 4.0; reoriented and turned into thickness maps here). The nerve endings (`img/b/nerve.body`) are traced from human skin: archive Tan_Ng, neuron NMO_149565 at [NeuroMorpho.Org](https://neuromorpho.org/), [doi:10.1111/bjd.18924](https://doi.org/10.1111/bjd.18924) (CC BY 4.0; stray jumps cut and the fibres resampled here). The carrier and its track (`img/b/kinesin.body`) are PDB [3J8Y](https://www.rcsb.org/structure/3J8Y): one foot of kinesin on one brick of the track, repeated the way a microtubule of thirteen strands repeats it; the leash and the bag are drawn. The nerve cells of the network (`img/b/cortex.body`) are seven human neurons from [NeuroMorpho.Org](https://neuromorpho.org/): Tu2cell3, Epi3cell2, Epi10cell1, Epi16cell1 and Epi30cell1, archive Wittner, [doi:10.1113/JP275413](https://doi.org/10.1113/JP275413) and [doi:10.1117/1.NPh.1.1.011013](https://doi.org/10.1117/1.NPh.1.1.011013), and the pair Fig1b_140312-1rm6, archive Tamas, [doi:10.7554/eLife.18167](https://doi.org/10.7554/eLife.18167) (CC BY 4.0; two of them stand twice, and how they are set out, turned and flattened is ours). The mitochondrion (`img/b/mito.webp`) is cut from the FIB-SEM volume jrc_hela-2, Janelia / [OpenOrganelle](https://openorganelle.janelia.org/), described in [Xu et al. 2021](https://doi.org/10.1038/s41586-021-03992-4) and [Heinrich et al. 2021](https://doi.org/10.1038/s41586-021-03977-3) (CC BY 4.0; levelled, its membranes brought out, and coloured here). The nuclear pore, the DNA, the copying enzyme and ubiquitin are from the [Protein Data Bank](https://www.rcsb.org/) (CC0): 7R5K, 1BNA, 1T7P and 1UBQ. The workshop (`img/b/ribosome.body`) is a human ribosome caught at work, PDB 6Y0G; the way out for the chain was searched for in it, and the motion is ours. The phage (`img/b/phage.body`) is put together from PDB 7VS5 (head), 3J2M and 3J2N (sheath, before and after), 5IV5 and 5IV7 (base plate, before and after); its long legs and the thread inside are drawn, since nobody has measured them whole. The way the protein folds (`img/b/fold.body`) and the motion of the water (`img/b/water.body`) were computed for this site with simple models, not measured. The theme is the opening of *Hymnus an das Leben* by Friedrich Nietzsche, read from the first printed score. Screenshots of C'est la vie are CC BY-NC-SA 4.0.

The butterfly of the dream (`img/b/xuthus.webp`) is a specimen of *Papilio xuthus* photographed by the Smithsonian's education collection ([record](http://n2t.net/ark:/65665/33446acdf-f0fd-44f0-8e6a-d789385acdcc), CC0).

The room of the doubt (`img/b/meditation.webp`) is Rembrandt's *Philosopher in Meditation*, 1632, in the public domain, from a [reproduction on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rembrandt_Harmensz._van_Rijn_038.jpg); the moon and the candles were added here, and its colours are changed.

The head of the snake (`img/b/snake.webp`) is taken from [Snake Model](https://sketchfab.com/3d-models/ce642db7a44b4cbb9bbae22b977df0ae) by dercruz926 ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), straightened and turned into maps here; its body is drawn. The teeth and gums round it (`img/b/jaws.webp`) are adapted from BodyParts3D, © The Database Center for Life Science, licensed under [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html): 28 teeth, each turned and shifted a little here and turned into distances.

For the third page: the town is drawn from [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors, ODbL) and heights from Google's [Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/) (CC BY 4.0; contains modified Copernicus Sentinel data). The fish are the [Barramundi Fish](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/BarramundiFish) of the Khronos glTF sample assets (CC0), thinned. These models from Sketchfab are under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), sampled into grains here and in part cut, scaled or posed: [Chinese Tombstone](https://sketchfab.com/3d-models/a5a50ddc52ae4848b46a1436a4f686da) by Santa Cruz Museum of Art and History (thinned, its inscription smoothed away; the names shown are invented, or are those of friends, with years drawn by lot), [Hen Skeleton Test Scan](https://sketchfab.com/3d-models/c9cab477dd854171a67d68add99e6168) by makercommons, [Swiss lever escapement mechanism](https://sketchfab.com/3d-models/96cf82a6bdcd4ddda7635fbd33d0e016) by C. Yamahata, [Pocket Watch](https://sketchfab.com/3d-models/5cc6af098e754d94b49ca610def3f3d6) by Arte Hexe, [iPhone 12 Teardown](https://sketchfab.com/3d-models/708eaa5d195544918e5f70b69eedcdfa) by Peter_D, [HONDA Super Cub](https://sketchfab.com/3d-models/8eec38e887ed42c58dd659dc1343ac8d) by Jingbari, [Chinese Banyan](https://sketchfab.com/3d-models/2a0dbcdf8f5d48f5ad79987c7a8170ce) by Valery.Li, [Key](https://sketchfab.com/3d-models/bedeea90f698425f93ee7d15c284d24b) by eucocker, [Film Reel](https://sketchfab.com/3d-models/ed2f560e03394c61acac3f097db6e8a6) by fisherfx.pro and [Vintage Gramophone](https://sketchfab.com/3d-models/a7508a4233a344008029d21a2f0024bd) by Maxim Mavrichev. The bridge is [Cau Long Bien](https://sketchfab.com/3d-models/7e77bc555a944bd28d37b27289166fa0) by SEAP VR and the birds are [Raven](https://sketchfab.com/3d-models/60155d61e6904e87b899a96c4c106792) by David Clowes, both CC BY 4.0, thinned and posed. The duck, the marble bust, the plastic chair, bottle and crate and the tin are from [Poly Haven](https://polyhaven.com/) (CC0). Voyager is from [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources); its use here implies no endorsement by NASA. The years in which things fall are estimates.

The previous version of this site is at the Git tag `samurai`.
