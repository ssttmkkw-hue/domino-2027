// Interface for the New Year Edition: three big buttons, a level picker, an end card and the share sheet.
const $ = id => document.getElementById(id);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  play: svg('<path d="M8 5.2v13.6a.6.6 0 0 0 .9.5l11-6.8a.6.6 0 0 0 0-1L8.9 4.700a.6.6 0 0 0-.9.5z"/>'),
  pause: svg('<rect x="6.500" y="5" width="4" height="14" rx="1.200"/><rect x="13.500" y="5" width="4" height="14" rx="1.200"/>'),
  again: svg('<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500"/><path d="M4 4.500v4.600h4.600"/>'),
  sound: svg('<path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z"/><path d="M15.500 9a4 4 0 0 1 0 6"/><path d="M18 6.500a7.500 7.500 0 0 1 0 11"/>'),
  mute: svg('<path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'),
  next: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  grid: svg('<rect x="4.500" y="4.500" width="6" height="6" rx="1.500"/><rect x="13.500" y="4.500" width="6" height="6" rx="1.500"/><rect x="4.500" y="13.500" width="6" height="6" rx="1.500"/><rect x="13.500" y="13.500" width="6" height="6" rx="1.500"/>'),
  share: svg('<path d="M12 15V4M8 7.500L12 3.500l4 4"/><path d="M5 12v6.500A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500V12"/>'),
};
const ZH = /^zh/i.test(navigator.language || '');
const TEXT = {
  tap: ['Tap the glowing domino', '轻点发光的骨牌'], next: ['Next level', '下一关'], again: ['Watch again', '再看一遍'], last: ['Next: Hello 2027', '最后一关：你好 2027'],
  greet: ['Happy New Year!', '新年快乐！'], eyebrow: ['Domino Wonderland', '多米诺奇境'], shareTitle: ['Happy New Year 2027', '2027 新年快乐'],
  shareText: ['A small domino gift. Pass it on to someone you would like to greet.', '一份小小的新年礼物，转给你想问候的人吧。'],
  wechat: ['Tap ··· at the top right, then “Send to Chat”.', '点击右上角「···」，选择「发送给朋友」。'],
  share: ['Share', '分享'], replay: ['Play again', '再玩一次'], close: ['Keep looking at the picture', '再看看这幅画'], copied: ['Link copied', '链接已复制'],
  slowOn: ['Slow motion on', '慢动作已开启'], slowOff: ['Normal speed', '恢复正常速度'], soundOn: ['Sound on', '声音已开启'], soundOff: ['Sound off', '已静音'],
  title: ['Domino Wonderland · Hello 2027', '多米诺奇境 · 你好 2027'], desc: ['Tap one domino. Songs, machines and pictures made of falling dominoes, and the last one says Happy New Year.', '轻点一块骨牌，看音乐、机关和图案一段段倒下，最后一关送上新年祝福。'],
  levels: ['All levels', '全部关卡'], pick: ['Choose a level', '选择关卡'],
};
const t = k => TEXT[k][ZH ? 1 : 0];

export function initUI(app, { audio }) {
  const G = app.G, L = app.LEVELS, CATS = app.CATS, wechat = /MicroMessenger/i.test(navigator.userAgent);
  if (ZH) { document.documentElement.lang = 'zh-CN'; document.title = t('title'); }
  $('btnReset').innerHTML = ICON.again; $('btnPlay').innerHTML = ICON.play;
  $('endNext').innerHTML = `<span>${t('next')}</span>${ICON.next}`;
  $('greetText').textContent = t('greet'); $('shareEyebrow').textContent = t('eyebrow'); $('shareTitle').textContent = t('shareTitle'); $('shareText').textContent = t('shareText');
  $('shareBtn').innerHTML = `${ICON.share}<span>${t('share')}</span>`; $('shareAgain').innerHTML = `${ICON.again}<span>${t('replay')}</span>`;
  if (wechat) { $('shareHow').hidden = false; $('shareHow').textContent = t('wechat'); $('shareBtn').hidden = true; }

  // level picker: one sheet, grouped, two big buttons per row
  const picker = $('picker'), list = $('pickList'), items = [];
  const seen = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem('dw27seen'));
    if (Array.isArray(saved)) {
      for (const id of saved) if (typeof id === 'string') seen.add(id);
    }
  } catch (e) { /* 存储不可用或记录损坏，仍可在本次游戏中记录进度。 */ }
  $('lvAll').innerHTML = `${ICON.grid}<span>${t('levels')}</span>`; $('pickTitle').textContent = t('pick'); $('pickClose').innerHTML = ICON.close;
  CATS.forEach(c => {
    const h = document.createElement('h3'), g = document.createElement('div'), n = L.filter(l => l.cat === c.id).length;
    h.innerHTML = `<span>${ZH ? c.zh : c.name}</span><i>${n}</i>`; g.className = 'grid';
    L.forEach((lv, i) => {
      if (lv.cat !== c.id) return;
      const b = document.createElement('button');
      b.innerHTML = `<i>${i + 1}</i><span>${ZH ? lv.zh : lv.name}</span>`;
      b.addEventListener('click', () => { closePicker(); closeShare(); app.go(i); });
      g.append(b); items[i] = b;
    });
    list.append(h, g);
  });
  const paint = () => items.forEach((b, i) => { b.classList.toggle('on', i === app.ix); b.classList.toggle('seen', seen.has(L[i].id)); });
  function closePicker() { picker.hidden = true; document.body.classList.remove('picking'); }
  function openPicker() { paint(); picker.hidden = false; document.body.classList.add('picking'); const b = items[app.ix]; if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' }); }
  $('btnLevels').addEventListener('click', openPicker);
  $('pickClose').addEventListener('click', closePicker);
  picker.addEventListener('click', e => { if (e.target === picker) closePicker(); });

  let toastT = 0;
  const toast = msg => { const el = $('toast'); el.textContent = msg; el.classList.add('on'); toastT = 2.2; };
  const hint = msg => { const el = $('hint'); if (msg) el.textContent = msg; el.classList.toggle('on', !!msg); };
  const soundIcon = () => { const on = audio.on.sfx; $('btnSound').innerHTML = on ? ICON.sound : ICON.mute; $('btnSound').classList.toggle('off', !on); };
  soundIcon();

  function closeShare() { $('share').hidden = true; document.body.classList.remove('sharing'); }
  function openShare() { $('endcard').hidden = true; $('greet').hidden = true; $('share').hidden = false; document.body.classList.add('sharing'); }

  $('btnPlay').addEventListener('click', () => app.playPause());
  $('btnReset').addEventListener('click', () => { closeShare(); app.reset(); });
  $('btnSpeed').addEventListener('click', () => { app.toggleSlow(); toast(t(app.slow ? 'slowOn' : 'slowOff')); });
  $('btnSound').addEventListener('click', () => { const on = app.toggleSound(); soundIcon(); toast(t(on ? 'soundOn' : 'soundOff')); });
  $('endNext').addEventListener('click', () => app.next());
  $('shareAgain').addEventListener('click', () => { closeShare(); app.restart(); });
  $('shareBtn').addEventListener('click', async () => {
    const url = location.href.split('#')[0].split('?')[0], data = { title: t('title'), text: t('desc'), url };
    try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch (e) { toast(url); }
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') closePicker();
    else if (!picker.hidden) return;
    else if (e.code === 'Space') { e.preventDefault(); app.playPause(); }
    else if (e.key === 'r' || e.key === 'R') app.reset();
    else if (e.key === 'ArrowRight') app.next();
  });

  const sync = () => {
    const st = G.state, pb = $('btnPlay'), run = st === 'running' && !G.paused, last = !!G.def.last;
    pb.innerHTML = run ? ICON.pause : st === 'done' ? ICON.again : ICON.play;
    pb.classList.toggle('again', st === 'done'); pb.classList.toggle('pulse', st === 'ready');
    pb.setAttribute('aria-label', run ? 'Pause' : st === 'done' ? 'Watch again' : 'Start');
    $('endcard').hidden = st !== 'done' || !$('share').hidden;
    $('endNext').hidden = last;
    if (st !== 'done') { closeShare(); $('greet').hidden = true; }
    if (st === 'ready') hint(t('tap')); else if (st !== 'intro') hint('');
  };
  for (const ev of ['ready', 'start', 'pause', 'rewindStart']) G.on(ev, sync);
  G.on('done', () => {
    sync(); if (G.def.last) openShare();
    if (!seen.has(G.def.id)) {
      seen.add(G.def.id);
      try { localStorage.setItem('dw27seen', JSON.stringify([...seen])); } catch (e) { /* 保留内存进度 */ }
    }
  });
  G.on('greet', () => { $('greet').hidden = ZH; });   // in Chinese the picture itself already says it
  G.on('speed', v => { $('btnSpeed').textContent = v < 1 ? '½×' : '1×'; $('btnSpeed').classList.toggle('on', v < 1); });
  G.on('load', def => {
    $('sceneName').textContent = ZH ? def.zh : def.name;
    $('lvNum').textContent = `${app.ix + 1} / ${L.length}`;
    $('endNext').innerHTML = `<span>${t(app.ix === L.length - 2 ? 'last' : 'next')}</span>${ICON.next}`;
    paint();
    $('greet').hidden = true; closeShare(); sync();
  });

  // 使用布局尺寸，避开入场动画的位移。分享面板在微信里可能多出一行。
  const header = document.querySelector('.top'), dock = document.querySelector('.dock');
  function fitPicture() {
    if (!G.cam.cfg.revealed) return;
    const h = G.vh;
    const top = ($('greet').hidden ? header : $('greet'));
    const bottom = !$('share').hidden ? $('share') : !$('endcard').hidden ? $('endcard') : dock;
    const a = top.offsetTop + top.offsetHeight + 6, b = bottom.offsetTop - 6;
    G.cam.cfg.vfrac = Math.max(0.15, (b - a) / h);
    G.liftGoal = (h - a - b) / (2 * h);
  }
  for (const event of ['done', 'greet']) G.on(event, fitPicture);
  addEventListener('resize', fitPicture);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(fitPicture);
    for (const el of [header, dock, $('endcard'), $('share'), $('greet')]) observer.observe(el);
  }

  return { toast, hint, fitPicture, frame(dt) { if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); } } };
}
