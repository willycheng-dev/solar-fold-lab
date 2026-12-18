# Solar Fold Lab · 太陽系成畫

**[繁體中文完整說明](README.zh-TW.md)　·　[中文互動版](https://willycheng-dev.github.io/solar-fold-lab/zh-TW.html#p=.24&grid=1)　·　[看 4K 短片](https://solar-fold.ywcheng.chatgpt.site/?lang=zh-TW&utm_source=github&utm_content=readme)**

**Where does the equator go when a planet loses a dimension?** Drag one Three.js mesh from a sphere to a disk **24 times as wide**. Follow the gold line past 50%.

**[Try it live](https://willycheng-dev.github.io/solar-fold-lab/en.html#p=.24&grid=1)　·　[How it works](docs/geometry.md)　·　[Offline HTML](https://github.com/willycheng-dev/solar-fold-lab/releases/latest/download/Solar-Fold-Lab.html)　·　[Watch in 4K](https://solar-fold.ywcheng.chatgpt.site/?lang=en&utm_source=github&utm_content=readme)**

地球少了一個維度，赤道會去哪裡？把滑桿從 24% 拉過一半，看金線沿著球面落下，再向圓盤外緣展開。

[![A planet opens into a disk. The gold equator meets the join, then moves out along the surface.](docs/fold.webp)](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=en&utm_source=github&utm_content=hero#p=.24&grid=1)

## Three things to try · 三個觀察角度

| Open a view | What to watch | 中文操作 |
| --- | --- | --- |
| [Equator at 50%](https://willycheng-dev.github.io/solar-fold-lab/en.html#p=.50&grid=1) | Move the slider in either direction. Gold marks the original equator. White marks the moving contact ring. | [赤道與接縫重合](https://willycheng-dev.github.io/solar-fold-lab/zh-TW.html#p=.5&grid=1)，左右微調看兩條線分開。 |
| [Lock the lens](https://willycheng-dev.github.io/solar-fold-lab/en.html#p=.08&lock=0&le=.465) | Press Play. The rim races out of frame. Unlock to reveal how far the camera has to retreat. | [固定鏡頭](https://willycheng-dev.github.io/solar-fold-lab/zh-TW.html#p=.08&lock=0&le=.465)，按播放。等圓盤超出畫面，再解除固定。 |
| [Edge-on at 82%](https://willycheng-dev.github.io/solar-fold-lab/en.html#p=.82&edge=1) | Finish the fold, then tap Edge-on again. The hairline becomes a vast disk. | [從側面看](https://willycheng-dev.github.io/solar-fold-lab/zh-TW.html#p=.82&edge=1)，拉到 100%，再按一次「側視」。 |

Choose **Postcard** to save a 1080 × 1350 PNG. Its QR code reopens your camera angle, progress and guides on another device. The image is rendered locally. **Copy link** in the preview lets a friend open it on the same phone. On supported devices, **Share** sends the image with a link when the receiving app accepts both.

按「明信片」存圖或複製連結。朋友點連結或掃描 QR Code，就能接著轉動行星。[繁中幾何圖解](docs/geometry.zh-TW.md) · [極簡範例](https://willycheng-dev.github.io/solar-fold-lab/examples/?lang=zh-TW)

## One mesh, two coordinates

The contact ring is a **shared row of vertices**. The equator is a **material latitude** that moves across those rows. The shader draws guides so you can see the difference. [Derive the geometry](docs/geometry.md) or [view the minimal example](https://willycheng-dev.github.io/solar-fold-lab/examples/?lang=en).

[![Details at 24%, 50% and 76%. Gold starts above the seam and ends on the disk. The last two views are enlarged.](docs/equator.webp)](docs/geometry.md)

Read this example alongside the [minimal scene](examples/main.js). See the [scope of use](NOTICE.md) before reusing the code.

```js
import { createFold } from './lab/mesh.js';
import { materialRing } from './lab/model.js';

const fold = createFold();
scene.add(fold.mesh);
fold.setGrid(true);
const state = fold.update(.5);     // 50% of the original volume
const gold = materialRing(state);  // original latitude height = 0
console.log(gold.y, gold.radius === state.lip); // 0, true
// On teardown, remove fold.mesh from your scene and call fold.dispose().
```

[Mesh construction](lab/mesh.js) · [Volume and meridian](lab/model.js) · [GLSL](lab/surface.js) · [Minimal scene](examples/main.js) · [Tests](qa/fold.test.js)

## Run locally

For a single file, [download the lab](https://github.com/willycheng-dev/solar-fold-lab/releases/latest/download/Solar-Fold-Lab.html) and open it in a WebGL 2 browser. Both languages, procedural textures, QR generation and Three.js work offline. The public Pages build and the offline file send no analytics events. Opening a shared view or a film link uses the [hosted site](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=en&utm_source=github&utm_content=readme).

For development use **Node.js 22.12+**.

```sh
git clone https://github.com/willycheng-dev/solar-fold-lab.git
cd solar-fold-lab
npm ci
npm run dev
```

- [Lab](http://127.0.0.1:5280/) · [Minimal scene](http://127.0.0.1:5280/examples/). Use arrow keys on the canvas to orbit, or on the slider to step. A WebGL 2 browser with hardware acceleration is recommended.
- `npm test` checks 20,001 volume fractions, the shared seam, latitude tracking, buffer reuse and view links.
- `npm run build` creates the static site and `dist/Solar-Fold-Lab.html`. `npm run preview` serves it [locally](http://127.0.0.1:4280/).

## The film · 回聲

**Spoilers for *Death’s End* · 非官方《三體》創作，含結局劇透。** The accompanying film follows a probe, a foil and a solar system losing a dimension. Choose English or Traditional Chinese, portrait or landscape, 1080p or 4K.

[136 seconds](https://solar-fold.ywcheng.chatgpt.site/?lang=en&utm_source=github&utm_content=film) · [72 seconds](https://solar-fold.ywcheng.chatgpt.site/?edit=short&lang=en&utm_source=github&utm_content=film) · [Orbit Earth](https://solar-fold.ywcheng.chatgpt.site/?cut=full&t=172&wide=1&lang=en&utm_source=github&utm_content=earth) · [Press sheet](https://solar-fold.ywcheng.chatgpt.site/press/Solar-Fold-Press.pdf) · [Stills and credits](https://solar-fold.ywcheng.chatgpt.site/press/Solar-Fold-Stills.zip)

This public study uses its own procedural planet. The production renderer, film masters, models and score are separate. The author has granted no additional reuse license for the project. See [scope and third-party notices](NOTICE.md) and [film credits](https://solar-fold.ywcheng.chatgpt.site/licenses/credits.txt).

If you’d like to revisit this technique, **star the repository**. If you spot a gap, [open an issue](https://github.com/willycheng-dev/solar-fold-lab/issues/new?template=view.yml) with your view link, browser and device.

**Willy Cheng with GPT 6.3**
