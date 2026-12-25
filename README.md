# Domino Wonderland · Hello 2027

An eight-level 3D domino toy for phones (portrait first). Tap one domino and watch; the last level falls to reveal a pixel picture of "2027 新年快乐".

Levels: Wooden Symphony, 新年好 (Happy New Year Song), Rainbow Cascade, Crystal Melody, Jingle Bells, Mechanical Wonderland, Ode to Joy, Hello 2027 (Auld Lang Syne). All tunes are traditional or long out of copyright. The 11×11 characters in the final picture follow the WenQuanYi bitmap font.

Play: https://ssttmkkw-hue.github.io/domino-2027/

## Layout

- `js/`, `index.html`, `style.css`, `share.jpg`: the source.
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
- `?level=3` opens a level directly.
- Sharing a card in WeChat: open the page inside WeChat, tap "···" at the top right, then "Send to Chat". A link pasted into a chat stays a plain link.
- WeChat caches share information; add `?v=2` to the address after changing the title, description or thumbnail.
