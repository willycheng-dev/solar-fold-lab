# 太陽系成畫 · 降維實驗室

**[親手攤開行星](https://willycheng-dev.github.io/solar-fold-lab/zh-TW.html#p=.24&grid=1)　·　[看幾何圖解](docs/geometry.zh-TW.md)　·　[下載離線版](https://github.com/willycheng-dev/solar-fold-lab/releases/latest/download/Solar-Fold-Lab.html)　·　[English](README.md)**

**地球少了一個維度，赤道會去哪裡？**

拖動滑桿，看金色赤道從球面落到平面。當整顆行星都攤平，圓盤直徑會是原來的 **24 倍**。從最初的球，到最後薄得只剩一條線的側影，畫面裡的行星都由同一張 Three.js 網格構成。

[![赤道先在球面上，到了接觸圈再向圓盤外側延展。](docs/fold.webp)](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=zh-TW&utm_source=github&utm_content=hero#p=.24&grid=1)

## 試著看三次

1. **[放大接縫，從 50% 往兩邊拖](https://willycheng-dev.github.io/solar-fold-lab/zh-TW.html#p=.5&grid=1&detail=1)**。白線是球面碰到平面的地方，金線是原本的赤道。進度剛好一半時，兩條線會疊在一起。往左拉，赤道回到球面。往右拉，赤道在圓盤上擴大。
2. **[鏡頭已固定在第一次接觸的位置](https://willycheng-dev.github.io/solar-fold-lab/zh-TW.html#p=.08&lock=0&le=.465)**。按「播放」讓圓盤長到畫面以外，再按「固定鏡頭」解除固定。這樣就看得出平時鏡頭退了多遠。
3. **[從側面看最後的球冠](https://willycheng-dev.github.io/solar-fold-lab/zh-TW.html#p=.82&edge=1)**。把滑桿拉到 100%，等球面降到細線裡，按一次「側視」切回斜上方。剛才的細線會佔去大半個畫面。

手機可以直接拖曳行星。使用鍵盤時，按 Tab 移到畫面，以方向鍵旋轉視角。移到滑桿後，用左右鍵微調進度。

### 把你看到的角度寄給朋友

按「明信片」會在裝置上製作一張 1080 × 1350 的 PNG。朋友用手機掃描圖中的 QR Code，就能接手操作。要在同一支手機上開啟，可以直接按預覽中的「複製連結」。裝置與接收程式都支援時，「分享」會附上圖片和連結。電腦的「複製連結」和手機的「分享」也會保留進度、拍攝角度、赤道、接縫特寫、側視與固定鏡頭。離線版產生的[視角連結](lab/view.js)只會指向公開網站，電腦上的檔案路徑留在本機。

## 為什麼球面和圓盤接得起來？

[![24%、50%、76% 的赤道位置，後兩張放大接觸區。](docs/equator.webp)](docs/geometry.zh-TW.md)

球面與圓盤共用一圈頂點，這圈頂點負責把兩邊接起來。金色赤道則追蹤原本球面上的同一個緯度。兩者在一半時相遇，之後各走各的。圖中後兩格放大了接觸區。

進度指的是已經落入平面的原球體積比例。進度在 24% 時，圓盤直徑是原來的 3.06 倍。球冠體積有精確公式。為了讓觀眾看見尺度的變化，我調整了圓盤擴張的速度，讓它最後長到原來的 24 倍。[看完整推導](docs/geometry.zh-TW.md)或[打開只有滑桿的範例](https://willycheng-dev.github.io/solar-fold-lab/examples/?lang=zh-TW)。

可對照[極簡場景](examples/main.js)閱讀下方程式。程式採 [MIT 授權](LICENSE)，可自由使用與修改。

```js
import { createFold } from './lab/mesh.js';
import { materialRing } from './lab/model.js';

const fold = createFold();
scene.add(fold.mesh);
fold.setGrid(true);
const state = fold.update(.5);     // 原球體積的 50% 已攤開
const gold = materialRing(state);  // 原球高度為 0 的那圈，也就是赤道
console.log(gold.y, gold.radius === state.lip); // 0, true
// 結束時先從場景移除 fold.mesh，再呼叫 fold.dispose()。
```

[建立網格](lab/mesh.js) · [體積與子午線](lab/model.js) · [著色器](lab/surface.js) · [最小場景](examples/main.js) · [測試](qa/fold.test.js)

## 在自己的電腦執行

**只想體驗**時，下載[單一 HTML 檔](https://github.com/willycheng-dev/solar-fold-lab/releases/latest/download/Solar-Fold-Lab.html)，用支援 WebGL 2 的瀏覽器開啟。中英文、行星紋理、Three.js 與 QR Code 都能離線運作。GitHub Pages 和單檔版沒有植入網站事件統計。開啟朋友分享的網址及觀看影片時，會連到[放映網站](https://solar-fold.ywcheng.chatgpt.site/lab/?lang=zh-TW&utm_source=github&utm_content=readme)。

**想讀程式**時，準備 Node.js 22.12 以上版本，執行下列指令。

```sh
git clone https://github.com/willycheng-dev/solar-fold-lab.git
cd solar-fold-lab
npm ci
npm run dev
```

- 開啟[本機實驗室](http://127.0.0.1:5280/?lang=zh-TW)或[極簡範例](http://127.0.0.1:5280/examples/?lang=zh-TW)。建議使用已啟用硬體加速的瀏覽器。
- `npm test` 檢查 20,001 個體積比例、接觸圈、赤道軌跡、緩衝區與分享連結。
- `npm run build` 產生靜態網站及離線檔 `dist/Solar-Fold-Lab.html`。執行 `npm run preview` 後可在[本機預覽](http://127.0.0.1:4280/?lang=zh-TW)。

## 看短片《太陽系成畫・回聲》

**非官方《三體》創作，含《死神永生》結局劇透。** 探測艇伸出機械手臂，夾向一張薄得幾乎看不見的箔片。接下來，整個太陽系開始失去一個維度。

[136 秒正片](https://solar-fold.ywcheng.chatgpt.site/?lang=zh-TW&utm_source=github&utm_content=film) · [72 秒精華](https://solar-fold.ywcheng.chatgpt.site/?edit=short&lang=zh-TW&utm_source=github&utm_content=film) · [轉動地球](https://solar-fold.ywcheng.chatgpt.site/?cut=full&t=172&wide=1&lang=zh-TW&utm_source=github&utm_content=earth) · [中英作品簡介](https://solar-fold.ywcheng.chatgpt.site/press/Solar-Fold-Press.pdf) · [劇照與署名](https://solar-fold.ywcheng.chatgpt.site/press/Solar-Fold-Stills.zip)

放映室提供繁中及英文字幕、橫式與直式畫面，可選自動、1080p 或 4K。在地球鏡頭按「追蹤赤道」，實驗室就會從相同的降維體積比例開始。接著拖過 50%，看赤道越過接縫。

這份公開程式使用即時生成的行星。電影母片、完整算圖引擎、配樂與模型另行保存。實驗室的程式與文件採 [MIT 授權](LICENSE)，電影、劇照、配樂與預覽圖片不在範圍內，詳見[授權範圍與第三方聲明](NOTICE.md)及[影片素材與署名](https://solar-fold.ywcheng.chatgpt.site/licenses/credits.txt)。

如果這份圖解值得留下，歡迎按 **Star** 收藏。若在某個角度看見裂縫，請把視角連結、瀏覽器和裝置附在 [Issues](https://github.com/willycheng-dev/solar-fold-lab/issues/new?template=view.yml)，就能重現同一個畫面。

**Willy Cheng with GPT 6.3**
