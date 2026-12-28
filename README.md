# Domino Wonderland · Hello 2027

A 3D domino toy for phones (portrait first) with 46 short levels. Tap one domino and watch; the last level falls to reveal a pixel picture of "2027 新年快乐".

The title pill at the top left opens the level list. Levels are grouped, and "Next" walks through them in this order:

| Group | Levels |
| --- | --- |
| Chain reactions 经典连锁 | Wooden Symphony 木质交响 · Rainbow Cascade 彩虹瀑布 · Spiral Galaxy 螺旋银河 · Lotus Bloom 莲花绽放 · Blossom Tree 樱花树 |
| Music 音乐 | 新年好 · Crystal Melody 水晶旋律 · Jingle Bells 铃儿响叮当 · Ode to Joy 欢乐颂 · Jasmine Flower 茉莉花 (squared spiral) · Twinkle, Twinkle 小星星 (star-shaped spiral) · Two Tigers Round 两只老虎·轮唱 (two voices on one spiral, the second four bars late) · Call and Response 一问一答 |
| New Year music 新年音乐 | 灯笼·恭喜 (lantern court) · 拜年调 (福字回纹) · 鞭炮串 (coiled firecracker fuse) · 舞龙 (coiled dragon, pearl finish) · 锣鼓喧天 (gong rings) · 风铃迎春 (chime spiral) · 窗花·迎春 (paper-cut window) · 醒狮擂鼓 (coiled lion, drum finish) · 春联迎门 (couplet banners, lintel finish) · 金元宝 (ingot spiral, pearl finish) · 福袋迎春 (lucky-bag spiral) · 年年有余 (carp body, pearl finish) · 吉祥结 (Pan Chang knot, pearl finish) · 汤圆元宵 (dumpling bowl) · 梅花迎春 (plum blossom spiral, pearl finish) · 糖瓜祭灶 (sugar-melon spiral, pearl finish) · 花灯会 (lantern fair, pearl finish) · 年糕步步高 (nian gao stack, pearl finish) · 糖葫芦 (candied hawthorn spiral, pearl finish) · 压岁钱 (lucky-coin spiral, pearl finish) · 糖人 (sugar-figure spiral, pearl finish) · 灶王 (kitchen-god shrine, pearl finish) |
| Machines 连锁机关 | Mechanical Wonderland 机械奇境 · Giant Steps 巨人的脚步 · Glass Gallery 玻璃画廊 · Tiny Planet 小小星球 · Fireworks Show 烟花大会 (launch tubes along the fuse) |
| Words and pictures 字与图案 | Pixel Reveal 像素画 (a different picture on each replay) · 福到 (opens from both top corners) · 窗花·羊年大吉 (four panes, one character each) · City Lights 万家灯火 · Paint Trails 彩绘轨迹 · Hello 2027 你好 2027 |

All tunes are traditional, long out of copyright, or original pentatonic New Year melodies. The characters in the pictures follow the WenQuanYi bitmap font (11 px and 16 px).

Play: https://ssttmkkw-hue.github.io/domino-2027/

## Layout

- `js/`, `index.html`, `style.css`, `share.jpg`: the source. New Year music levels live in `js/scenes/newyear.js`.
- `docs/`: the built game that GitHub Pages serves (`index.html`, `app.js`, `style.css`, `share.jpg`). It makes no network requests of its own.

## Build

```bash
npm install
```

```bash
npm run build
```

The build script takes the site address as its argument and writes it into the share tags, because WeChat and QQ need an absolute address for the thumbnail. Change it in `package.json` if the game moves to another host.

## Notes

- Sound starts after the first tap (a browser and WeChat rule).
- `?level=3` or `?level=jasmine` opens a level directly (ids are in `js/scenes/levels.js`, `ORDER`). To drop a level, delete its id from `ORDER`.
- Sharing a card in WeChat: open the page inside WeChat, tap "···" at the top right, then "Send to Chat". A link pasted into a chat stays a plain link.
- WeChat caches share information; add `?v=2` to the address after changing the title, description or thumbnail.
