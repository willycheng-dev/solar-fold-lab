# Solar Fold · From a planet to a plane

**[Try it in your browser](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=en&utm_source=github&utm_content=readme)　·　[Watch the 4K short](https://solar-fold.ywcheng.chatgpt.site/?lang=en&utm_source=github&utm_content=readme)　·　[Download the offline lab](https://github.com/willycheng-dev/solar-fold-lab/releases/latest/download/Solar-Fold-Lab.html)　·　[繁體中文](README.zh-TW.md)**

What would you see if Earth lost a dimension? Drag a plane through a planet. Turn it edge-on. Turn on the wireframe and follow a single ring of vertices from the sphere into the disk.

[![An interactive, procedurally shaded planet spreads into a disk. As wireframe mode comes on, the joined mesh becomes visible.](docs/fold.webp)](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=en&utm_source=github&utm_content=hero)

The disk ends up **24 times the diameter of the original planet**. Try **Lock camera** before moving the slider. Once you see the rim race off screen, unlock the camera and notice how much scale the pullback hides.

This repository contains the interactive geometry study for *Solar Fold · Echo*. The film is an unofficial interpretation of Liu Cixin’s *Death’s End* and contains spoilers. The lab creates its own planet in a fragment shader. No film assets, API keys, sign-in or network calls are needed to use the downloaded demo.

## Send someone your view

[See the seam at 24%](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=en&utm_source=github&utm_content=tech#p=0.24&grid=1) · [View the edge at 82%](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=en&utm_source=github&utm_content=tech#p=0.82&edge=1) · [Lock the camera at first contact](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=en&utm_source=github&utm_content=tech#p=0.12&lock=0&le=0.465)

Press **Share** to pause on a frame. The link keeps the volume, angle, wireframe, side view and camera lock in its [URL fragment](lab/view.js). Even the offline file shares a public web link, so your local file path stays private. No account is required to open it.

## Three ways in

| Goal | Start here |
| --- | --- |
| Explore on a phone | [Start at first contact](https://solar-fold.ywcheng.chatgpt.site/lab/?p=0&lang=en&utm_source=github&utm_content=lab), press **Play**, then drag the planet. |
| Understand the math | [The spherical cap, the seam and the camera](docs/geometry.md). Includes the inverse volume formula and what the film deliberately exaggerates. |
| Build a small scene | [Minimal example](examples/main.js) · [Mesh](lab/mesh.js) · [Meridian](lab/model.js) · [GLSL](lab/surface.js) |

## Run locally

Use a WebGL 2 browser and Node.js 22.12 or later. For an offline screening, download the [single HTML file](https://github.com/willycheng-dev/solar-fold-lab/releases/latest/download/Solar-Fold-Lab.html) and open it in a browser. It embeds Three.js and both languages.

```sh
git clone https://github.com/willycheng-dev/solar-fold-lab.git
cd solar-fold-lab
npm ci
npm run dev
```

Open [the lab](http://127.0.0.1:5280/) or [the minimal example](http://127.0.0.1:5280/examples/). Press the arrow keys with the canvas focused to orbit. Focus the slider to step through the collapse. Share a specific state using [`?p=0.62&lang=en`](https://solar-fold.ywcheng.chatgpt.site/lab/?p=0.62&lang=en&utm_source=github&utm_content=tech).

```js
import { createFold } from './lab/mesh.js';

const fold = createFold();
scene.add(fold.mesh);           // One indexed Three.js mesh
const state = fold.update(.24); // 24% of the original volume
fold.setGrid(true);
console.log(state.radius);      // ≈ 3.06 original radii
// On teardown, remove fold.mesh from your scene and call fold.dispose().
```

The mesh keeps the same position buffer throughout. The default grid has 42,657 vertices and 84,480 triangles. Shading, clouds and the interior bands are procedural. The camera and the star field live separately in [lab/main.js](lab/main.js).

- `npm test` checks 20,001 volume fractions, the contact seam, initial sphere, final plane, longitude closure, buffer reuse and language selection.
- `npm run build` writes the static site and the self-contained `dist/Solar-Fold-Lab.html`.
- `npm run preview` serves the production build at [localhost](http://127.0.0.1:4280/).

## The film

[Bilingual press sheet](https://solar-fold.ywcheng.chatgpt.site/press/Solar-Fold-Press.pdf) · [4K stills and credits](https://solar-fold.ywcheng.chatgpt.site/press/Solar-Fold-Stills.zip)

[Orbit Earth during the fold](https://solar-fold.ywcheng.chatgpt.site/?cut=full&t=172&wide=1&lang=en&utm_source=github&utm_content=earth) · [72-second cut](https://solar-fold.ywcheng.chatgpt.site/?edit=short&lang=en&utm_source=github&utm_content=film) · [Final tableau](https://solar-fold.ywcheng.chatgpt.site/?night=1&still=1&lang=en&utm_source=github&utm_content=night)

The hosted cinema has English and Traditional Chinese intertitles, landscape and portrait masters, and 1080p / 4K playback. The camera you control runs in real time. The film masters, production renderer, score and models are separate from this public lab. The [film credits](https://solar-fold.ywcheng.chatgpt.site/licenses/credits.txt) describe the sources and adaptations.

If the demo helped you understand the geometry, **star the repository** to find it again. If a seam appears, [report it](https://github.com/willycheng-dev/solar-fold-lab/issues/new) with the slider value, browser, device and a screenshot.

**Willy Cheng with GPT 6.3** · [Third-party notices and scope](NOTICE.md)
