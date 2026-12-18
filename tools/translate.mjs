export function traditionalChinese(html){
  return html.replace('<html lang="en">','<html lang="zh-TW" data-rendered="zh-TW">')
    .replace('>Fold lab<','>降維實驗室<').replace('Drag the slider. Watch one mesh unfold to 24× its original width.','拉動滑桿，讓同一張網格展開到原直徑的 24 倍。')
    .replace('>One mesh<','>單一網格<').replace('>Postcard<','>明信片<')
    .replace('>Your postcard<','>視角明信片<').replace('>Save PNG<','>儲存 PNG<').replace('>Share image<','>分享圖片<')
    .replace('>☆ Star on GitHub<','>☆ 在 GitHub 收藏<')
    .replace('Scan the code to open this view. Created on your device.','掃描圖碼就能回到這個視角。圖片只在你的裝置上製作。')
    .replace('A planet folding into a blue and amber disk, with its equator marked in gold.','金色赤道標示出行星逐漸攤平的位置。')
    .replace('Your view, with a QR code to reopen it','視角明信片與重新開啟這個畫面的 QR Code')
    .replace('aria-label="Close"','aria-label="關閉"')
    .replace('>Solar Fold<','>太陽系成畫<').replace('lang="zh-TW">繁中</button>','lang="en">EN</button>')
    .replace('Rotate the planet with your pointer or arrow keys','拖曳或用方向鍵旋轉行星')
    .replace('>Drag to orbit<','>拖曳旋轉視角<').replace('>Volume folded<','>已攤平的體積<')
    .replace('>Play<','>播放<').replace('>Reset<','>重設<').replace('>Share<','>分享<')
    .replace('>Equator<','>赤道<').replace('>Lock camera<','>固定鏡頭<').replace('>Edge-on<','>側視<')
    .replace('>Disk / planet diameter<','>圓盤直徑 ÷ 原球直徑<')
    .replace('Turn on Equator. Follow the gold line as it crosses the fold at 50%.','打開「赤道」，看金線如何在 50% 時越過接縫。')
    .replace('>Watch the film<','>看短片<').replace('>How it works ↗<','>看幾何原理 ↗<').replace('docs/geometry.md','docs/geometry.zh-TW.md');
}
