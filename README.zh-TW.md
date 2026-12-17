# 太陽系成畫 · 降維實驗室

**[直接操作](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=zh-TW&utm_source=github&utm_content=readme)　·　[看 4K 短片](https://solar-fold.ywcheng.chatgpt.site/?lang=zh-TW&utm_source=github&utm_content=readme)　·　[下載單檔離線版](https://github.com/willycheng-dev/solar-fold-lab/releases/latest/download/Solar-Fold-Lab.html)　·　[English](README.md)**

如果地球少了一個維度，從側面還看得見太平洋嗎？

拉動滑桿，讓平面從行星的最底端切入。再打開線框，看球面上的頂點如何一圈接一圈，攤進圓盤。

[![一顆行星逐漸攤開，切換線框後可以看到球面和圓盤共用的接觸圈。](docs/fold.webp)](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=zh-TW&utm_source=github&utm_content=hero)

圓盤最後的直徑是**原本球體的 24 倍**。先選「固定鏡頭」，再慢慢拉動滑桿。等圓盤邊緣衝出畫面，解除固定，看看鏡頭後退時藏起了多少變化。

這是《太陽系成畫・回聲》使用的降維構想，整理成可以單獨運行的 Three.js 範例。短片靈感來自劉慈欣《三體Ⅲ・死神永生》，含原著結局意象，屬非官方創作。實驗室的雲層、海洋與地底紋理都由著色器即時計算，下載後不必登入、連網或另抓影片素材。

## 把這個角度分享給別人

[展開 24% 時的接觸圈](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=zh-TW&utm_source=github&utm_content=tech#p=0.24&grid=1) · [從側面看 82% 的圓盤](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=zh-TW&utm_source=github&utm_content=tech#p=0.82&edge=1) · [把鏡頭固定在初次接觸的距離](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=zh-TW&utm_source=github&utm_content=tech#p=0.12&lock=0&le=0.465)

按「分享」停在這一格。[網址片段](lab/view.js)會記住進度、角度、線框、側視與固定鏡頭的位置。從離線版分享也會產生公開網頁連結，接收者看不到你的本機檔案路徑，打開即可接著操作。

## 想從哪裡開始？

| 想做的事 | 入口 |
| --- | --- |
| 在手機上試試 | [回到首次接觸](https://solar-fold.ywcheng.chatgpt.site/lab/?p=0&lang=zh-TW&utm_source=github&utm_content=lab)，按「播放」，再用手指拖曳星球。 |
| 了解幾何原理 | [球冠、接縫與運鏡](docs/geometry.zh-TW.md)，從球冠體積推回接觸位置，看看哪些比例是為電影設計的。 |
| 看最小範例 | [場景](examples/main.js) · [網格](lab/mesh.js) · [子午線](lab/model.js) · [著色器](lab/surface.js) |

## 在本機執行

使用支援 WebGL 2 的瀏覽器和 Node.js 22.12 以上版本。只想體驗時，可以直接下載[離線 HTML](https://github.com/willycheng-dev/solar-fold-lab/releases/latest/download/Solar-Fold-Lab.html) 後用瀏覽器開啟，檔案內含 Three.js 及中英文介面。

```sh
git clone https://github.com/willycheng-dev/solar-fold-lab.git
cd solar-fold-lab
npm ci
npm run dev
```

打開[實驗室](http://127.0.0.1:5280/)或[最小範例](http://127.0.0.1:5280/examples/)。鍵盤焦點在畫面上時，方向鍵可轉動視角。焦點在滑桿時，方向鍵可微調進度。要分享特定進度，可在網址加入 [`?p=0.62&lang=zh-TW`](https://solar-fold.ywcheng.chatgpt.site/lab/?p=0.62&lang=zh-TW&utm_source=github&utm_content=tech)。

```js
import { createFold } from './lab/mesh.js';

const fold = createFold();
scene.add(fold.mesh);           // 整顆行星和圓盤共用同一個網格
const state = fold.update(.24); // 原球體積的 24% 已攤平
fold.setGrid(true);
console.log(state.radius);      // 約為原半徑的 3.06 倍
// 結束時從場景移除 fold.mesh，再呼叫 fold.dispose()。
```

預設網格包含 42,657 個頂點和 84,480 個三角形，全程沿用同一個位置緩衝區。攝影機與星空的程式放在 [lab/main.js](lab/main.js)。

- `npm test` 檢查 20,001 個體積比例、接觸圈、起始球面、最終平面、經線接縫、緩衝區及語言選擇。
- `npm run build` 產生靜態網站和單檔版 `dist/Solar-Fold-Lab.html`。
- `npm run preview` 在[本機預覽](http://127.0.0.1:4280/)正式建置結果。

## 回到電影

[中英作品簡介](https://solar-fold.ywcheng.chatgpt.site/press/Solar-Fold-Press.pdf) · [4K 劇照與署名](https://solar-fold.ywcheng.chatgpt.site/press/Solar-Fold-Stills.zip)

[親手轉動半展開的地球](https://solar-fold.ywcheng.chatgpt.site/?cut=full&t=172&wide=1&lang=zh-TW&utm_source=github&utm_content=earth) · [72 秒短版](https://solar-fold.ywcheng.chatgpt.site/?edit=short&lang=zh-TW&utm_source=github&utm_content=film) · [星夜終景](https://solar-fold.ywcheng.chatgpt.site/?night=1&still=1&lang=zh-TW&utm_source=github&utm_content=night)

放映室提供中英文、橫直式和 1080p／4K 預先算圖影片。能自行轉動攝影機的畫面由瀏覽器即時繪製。電影母片、完整算圖引擎、配樂與模型另行保存。詳見[影片素材與署名](https://solar-fold.ywcheng.chatgpt.site/licenses/credits.txt)。

如果這個實驗讓你看懂了降維幾何，歡迎按 **Star** 收藏。若發現畫面破綻，請在 [Issues](https://github.com/willycheng-dev/solar-fold-lab/issues/new) 附上滑桿進度、瀏覽器、裝置與截圖。

**Willy Cheng with GPT 6.3** · [授權範圍與第三方聲明](NOTICE.md)
