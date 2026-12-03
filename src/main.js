import { GAMES, byId } from './games/catalog.js';
import { research } from './data/research.js';
import { drawHero, drawCard } from './ui/artwork.js';
import { resolveRoute, routePath } from './core/routes.js';
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const safeText = str => String(str).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  const levels = ['轻松', '标准', '挑战'];

  const prefs = { sound: false, level: 1, filter: 'all' };
  try { const saved = JSON.parse(localStorage.getItem('after-school-preferences') || '{}'); if (typeof saved.sound === 'boolean') prefs.sound = saved.sound; if ([0,1,2].includes(saved.level)) prefs.level = saved.level; if (['all','handheld','computer','arcade'].includes(saved.filter)) prefs.filter = saved.filter; } catch (_) { /* Preference storage is optional. */ }
  function savePrefs() { try { localStorage.setItem('after-school-preferences', JSON.stringify(prefs)); } catch (_) { /* All games work without storage. */ } }
  const records = [];
  let current = null, engine = null, state = 'none', frame = 0, last = 0, dialogKind = '', pendingRoute = null, audio = null, toastTimer = 0, pointerStart = null, hold = null;
  const canvas = $('game-canvas'), modal = $('game-modal');
  function sound(type = 'tap') {
    if (!prefs.sound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return;
      if (!audio) audio = new Audio();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const now = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(type === 'point' ? 660 : type === 'miss' ? 150 : type === 'win' ? 880 : 330, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'point' ? 990 : type === 'win' ? 1320 : 180, now + .09);
      gain.gain.setValueAtTime(.065, now); gain.gain.exponentialRampToValueAtTime(.001, now + .13);
      osc.connect(gain); gain.connect(audio.destination); osc.start(now); osc.stop(now + .14);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    } catch (_) { /* Audio is an optional enhancement. */ }
  }
  function updateSound() { document.querySelectorAll('[data-action="sound"]').forEach(b => { b.setAttribute('aria-pressed', String(prefs.sound)); b.setAttribute('aria-label', prefs.sound ? '关闭音效' : '开启音效'); b.innerHTML = icon(prefs.sound ? 'volume' : 'mute') + (b.classList.contains('text-button') ? `<span>音效${prefs.sound ? '开启' : '关闭'}</span>` : ''); }); }
  function toast(message) { $('toast').textContent = message; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2500); }
  function announce(message) { $('announcement').textContent = message; }
  function bestScore(id, level) { const same = records.filter(r => r.id === id && r.level === level); return same.length ? Math.max(...same.map(r => r.score)) : null; }
  function report(points, meta) { $('game-score').textContent = String(points).padStart(4, '0'); if (meta !== undefined) $('game-meta').textContent = meta; }
  function updateBest() { const best = bestScore(current.id, current.level); $('game-best').textContent = `本次访问 · ${levels[current.level]}最佳 ${best === null ? '—' : best}`; }
  function showDialog(kind, html) { dialogKind = kind; $('modal-content').innerHTML = html; if (!modal.open) modal.showModal(); }
  function closeDialog() { if (modal.open) modal.close(); dialogKind = ''; }
  function dispose() { cancelAnimationFrame(frame); frame = 0; hold = null; pointerStart = null; if (engine) engine.dispose(); engine = null; state = 'none'; }
  function makeEngine() {
    if (engine) engine.dispose();
    engine = current.createEngine({ canvas, report, sound, announce, end: finish }, current.level);
    canvas.style.aspectRatio = `${canvas.width} / ${canvas.height}`;
    canvas.setAttribute('aria-label', `${current.name}游戏画面。${current.keyboard}。${current.touch}。`);
    engine.draw(); updateBest();
    if (current.controls.kind === 'toggle') updateFlag(false);
  }
  function instructionsHTML(g) { return `<ol class="modal-rules">${g.rules.map(s => `<li>${s}</li>`).join('')}</ol>`; }
  function intro() {
    state = 'ready';
    showDialog('intro', `<div class="modal-kicker">READY, PLAYER YOU.</div><h2 id="modal-title">${current.name}</h2><p class="modal-description">${current.subtitle}</p>${instructionsHTML(current)}<div class="difficulty-label" id="difficulty-label">这次想怎么玩？</div><div class="difficulty-options" role="group" aria-labelledby="difficulty-label">${levels.map((name,i) => `<button class="difficulty-option${current.level === i ? ' active' : ''}" data-level="${i}" aria-pressed="${current.level === i}">${name}</button>`).join('')}</div><p class="difficulty-detail" id="difficulty-detail">${current.details[current.level]}</p><div class="modal-actions"><button class="primary" data-action="start">开机，开始玩 ${icon('play')}</button><button class="secondary" data-action="home-now">换一款看看</button></div><p class="modal-footnote">没有体力限制，随时可以再来一局。</p>`);
  }
  function openGame(id) {
    dispose(); closeDialog(); current = { ...byId[id], level: prefs.level };
    $('play-title').textContent = current.name; $('play-subtitle').textContent = current.subtitle;
    renderControls(); makeEngine(); intro();
  }
  function start() { closeDialog(); makeEngine(); state = 'running'; last = performance.now(); sound('tap'); canvas.focus({ preventScroll:true }); frame = requestAnimationFrame(tick); }
  function tick(now) {
    if (state !== 'running' || !engine) return;
    const elapsed = Math.max(0, now - last);
    const dt = ['mole','memory','mines'].includes(current.id) ? elapsed : Math.min(50, elapsed);
    last = now;
    if (hold && now >= hold.next) { engine.input(hold.key); hold.next = now + 90; }
    if (state === 'running') engine.update(dt);
    engine.draw();
    if (state === 'running') frame = requestAnimationFrame(tick);
  }
  function suspend() { if (state === 'running') { state = 'paused'; cancelAnimationFrame(frame); hold = null; pointerStart = null; } }
  function pause() {
    if (state !== 'running') return;
    suspend(); showDialog('pause', `<div class="modal-kicker">TAKE A LITTLE BREAK</div><h2 id="modal-title">老师来了？先暂停。</h2><p class="modal-description">放心，画面和计时都停在这里。伸伸懒腰，再继续也不迟。</p><div class="modal-actions"><button class="primary" data-action="resume">继续刚才那局 ${icon('play')}</button><button class="secondary" data-action="restart">重新开始</button><button class="secondary" data-action="leave">回游戏厅</button></div>`);
  }
  function resume() { if (state !== 'paused') return; closeDialog(); state = 'running'; last = performance.now(); canvas.focus({ preventScroll:true }); frame = requestAnimationFrame(tick); }
  function finish(result) {
    if (state !== 'running') return;
    state = 'ended'; hold = null; cancelAnimationFrame(frame); report(result.score);
    const previous = bestScore(current.id, current.level);
    const record = { id:current.id, level:current.level, score:result.score, win:result.win, time:new Date().toLocaleTimeString('zh-CN', { hour:'2-digit', minute:'2-digit' }) };
    records.push(record); updateBest(); sound(result.win ? 'win' : 'miss');
    announce(`${result.win ? '通关成功' : '本局结束'}，得分 ${result.score}`);
    const bestBadge = previous === null ? '首张战绩' : result.score > previous ? '本次最佳！' : '';
    showDialog('result', `<span class="result-symbol">${icon(result.win ? 'trophy' : 'game')}</span><div class="modal-kicker">${result.win ? 'MEMORY UNLOCKED' : 'ONE MORE TRY?'}</div><h2 id="modal-title">${result.win ? '还是小时候那个高手！' : '没关系，再来一局。'}</h2><p class="modal-description">${result.detail}</p><div class="receipt"><div><div class="receipt-label">${current.name} · ${levels[current.level]} · 本局得分</div><div class="receipt-score">${result.score}</div></div>${bestBadge ? `<span class="new-best">${bestBadge}</span>` : ''}</div><div class="modal-actions"><button class="primary" data-action="replay">再玩一次 ${icon('refresh')}</button><button class="secondary" data-action="choose-level">换个难度</button><button class="secondary" data-route="records">看看我的战绩</button><button class="text-button" style="justify-content:center" data-action="home-now">回游戏厅，换一款 ${icon('arrow')}</button></div><p class="modal-footnote">成绩已记入本次访问，刷新后清空。</p>`);
  }
  function confirmLeave(route = 'hall') {
    if (!['running','paused'].includes(state)) { go(route, true); return; }
    suspend(); pendingRoute = route;
    showDialog('leave', `<div class="modal-kicker">BE RIGHT BACK?</div><h2 id="modal-title">要先离开这一局吗？</h2><p class="modal-description">还没结束的这局不会记入战绩。游戏已暂停，你可以随时继续。</p><div class="modal-actions"><button class="primary" data-action="resume">继续玩</button><button class="secondary" data-action="leave-confirm">结束这局并离开</button></div>`);
  }
  function confirmRestart() {
    if (state === 'ready' || state === 'ended') { closeDialog(); makeEngine(); intro(); return; }
    suspend();
    showDialog('restart', `<div class="modal-kicker">FRESH START</div><h2 id="modal-title">从头再来一局？</h2><p class="modal-description">当前进度会被清空，这局不计入战绩。</p><div class="modal-actions"><button class="primary" data-action="resume">继续当前这局</button><button class="secondary" data-action="restart-confirm">重新选难度并开局</button></div>`);
  }
  function rules() {
    if (state === 'ready') { intro(); return; }
    if (state !== 'running') return;
    suspend(); showDialog('rules', `<div class="modal-kicker">HOW TO PLAY</div><h2 id="modal-title">${current.name} · 玩法</h2>${instructionsHTML(current)}<p class="modal-description">${current.details[current.level]}<br>${current.touch}<br>${current.keyboard}</p><div class="modal-actions"><button class="primary" data-action="resume">记住了，继续玩</button></div>`);
  }
  function renderControls() {
    const control = (key, label, symbol, extra = '') => `<button class="control-button ${extra}" data-input="${key}" aria-label="${label}">${symbol ? icon(symbol) : ''}${label.length > 2 ? `<span>${label}</span>` : ''}</button>`;
    const config = current.controls;
    let html = '';
    if (config.kind === 'directions') html = '<div class="direction-pad">' + [['up','向上'],['left','向左'],['down','向下'],['right','向右']].map(([key,label]) => control(key,label,key)).join('') + '</div>';
    if (config.kind === 'buttons') html = config.buttons.map(b => control(b.key,b.label,b.icon,b.accent ? 'accent' : '')).join('');
    if (config.kind === 'toggle') html = '<button class="control-button accent" data-input="' + safeText(config.key) + '" id="flag-toggle" aria-pressed="false"></button><span id="flag-hint" class="section-caption"></span>';
    if (config.kind === 'hint') html = '<span class="section-caption">' + safeText(config.text) + '</span>';
    $('game-controls').innerHTML = html;
    $('play-tip').innerHTML = `<span class="mobile-hint">${current.touch}</span><span class="desktop-hint">${current.keyboard}</span>`;
  }
  function updateFlag(value) {
    const b = $('flag-toggle'); if (!b) return;
    const config = current.controls;
    b.classList.toggle('selected', value); b.setAttribute('aria-pressed', String(value));
    b.innerHTML = icon(value ? config.activeIcon : config.icon) + '<span>' + safeText(value ? config.activeLabel : config.label) + '</span>';
    $('flag-hint').textContent = value ? config.activeHint : config.hint;
  }
  function input(key) { if (state !== 'running' || !engine) return; const result = engine.input(key); if (current.controls.kind === 'toggle' && key === current.controls.key) updateFlag(result); engine.draw(); }
  function renderCards() {
    const visible = GAMES.filter(g => prefs.filter === 'all' || g.category === prefs.filter);
    $('games-grid').innerHTML = visible.map(g => `<button class="game-card" data-route="${g.id}" aria-label="开始玩${g.name}"><div class="card-art"><canvas width="660" height="340" id="art-${g.id}" aria-hidden="true"></canvas><span class="card-label">${g.tag}</span></div><div class="card-content"><div class="card-heading"><h3>${g.name}</h3><span class="play-circle">${icon('play')}</span></div><p class="card-description">${g.description.replace('\n','<br>')}</p><div class="card-bottom"><span class="control-tag">${icon('touch')}${g.input}</span><span class="game-duration">${g.duration}</span></div></div></button>`).join('');
    visible.forEach(g => drawCard($(`art-${g.id}`), g.id, g.name));
    $('catalog-count').textContent = `${String(visible.length).padStart(2,'0')} GAMES`;
    document.querySelectorAll('[data-filter]').forEach(b => { const active = b.dataset.filter === prefs.filter; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
  }
  function renderHistory() {
    $('history-grid').innerHTML = GAMES.map(g => {
      const item = research.entries[g.id];
      return `<article class="history-card"><div class="history-top"><span class="history-number">${item ? safeText(item.era) : g.tag}</span><h2>${g.name}</h2></div><div class="memory-scene">“${g.scene}”</div><p><strong>记忆场景（设计联想）</strong><br>${item ? safeText(item.scene) : safeText(g.subtitle)}</p><p style="margin-top:12px"><strong>玩法的来处</strong><br>${item ? safeText(item.fact) : '该条目的历史来源暂未核验；这里仅提供经典玩法的原创实现，不宣称首创年代。'}</p>${item && item.url ? `<a class="source" href="${safeText(item.url)}" target="_blank" rel="noopener noreferrer">来源：${safeText(item.source)} ↗</a>` : ''}<button class="text-button" data-route="${g.id}">回到这个下午 ${icon('arrow')}</button></article>`;
    }).join('');
    $('research-status').textContent = research.note || '游戏均为原创代码与绘图，采用经典玩法，不是任何历史作品的官方版本。';
  }
  function renderRecords() {
    const played = new Set(records.map(r => r.id));
    $('collection-title').textContent = played.size ? `你的游戏小集章 · 已点亮 ${played.size} / ${GAMES.length}` : '你的游戏小集章';
    $('stamp-grid').innerHTML = GAMES.map(g => `<div class="stamp ${played.has(g.id) ? 'earned' : ''}"><div class="stamp-symbol">${g.symbol}</div><div class="stamp-name">${g.name}</div><div class="stamp-state">${played.has(g.id) ? '已玩过 ✓' : '等你开机'}</div></div>`).join('');
    if (!records.length) { $('records-content').innerHTML = `<div class="empty-state"><h3>第一张战绩，等你来写。</h3><p>完整玩完任意一局，就能看到分数和通关结果。</p><button class="primary" data-route="hall">去挑一款 ${icon('arrow')}</button></div>`; return; }
    $('records-content').innerHTML = `<ul class="record-list">${records.slice().reverse().map(r => `<li class="record-row"><div><strong>${byId[r.id].name}</strong><small>${levels[r.level]}难度 · ${r.time}</small></div><span class="result-tag ${r.win ? '' : 'not-win'}">${r.win ? '通关成功' : '完成一局'}</span><div class="record-score">${r.score}<small>同难度最佳 ${bestScore(r.id,r.level)}</small></div></li>`).join('')}</ul>`;
  }
  function route() {
    const key = resolveRoute(location, Object.keys(byId), import.meta.env.BASE_URL);
    if (location.hash) history.replaceState(null, '', routePath(key, import.meta.env.BASE_URL));
    document.title = byId[key] ? `${byId[key].name} · 放学别走` : ({ memories:'回忆图鉴 · 放学别走', records:'我的战绩 · 放学别走' }[key] || '放学别走 · 童年游戏厅');
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = new URL(routePath(key, import.meta.env.BASE_URL), canonical.href).href;
    dispose(); closeDialog();
    document.body.classList.toggle('in-game', Boolean(byId[key]));
    ['hall','memories','records','game'].forEach(name => { $(`${name}-view`).hidden = name !== (byId[key] ? 'game' : key); });
    document.querySelectorAll('.nav-button').forEach(b => { const active = b.dataset.route === key; b.classList.toggle('active', active); if (active) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
    window.scrollTo({ top:0, behavior:'instant' });
    if (byId[key]) openGame(key);
    else { current = null; if (key === 'records') renderRecords(); }
  }
  function go(key, force = false) {
    if (!force && current && ['running','paused'].includes(state)) { confirmLeave(key); return; }
    const next = routePath(key, import.meta.env.BASE_URL);
    if (location.pathname !== next) history.pushState(null, '', next);
    route();
  }
  const actions = {
    start, resume, pause, rules, restart:confirmRestart,
    replay:() => start(),
    'choose-level':() => { closeDialog(); makeEngine(); intro(); },
    'restart-confirm':() => { closeDialog(); makeEngine(); intro(); },
    leave:() => confirmLeave('hall'),
    'leave-confirm':() => go(pendingRoute || 'hall', true),
    'home-now':() => go('hall', true),
    sound:() => { prefs.sound = !prefs.sound; savePrefs(); updateSound(); sound('point'); toast(prefs.sound ? '音效已开启' : '音效已关闭'); }
  };
  document.addEventListener('click', event => {
    const b = event.target.closest('button'); if (!b) return;
    if (b.dataset.route) { go(b.dataset.route); return; }
    if (b.dataset.action && actions[b.dataset.action]) { actions[b.dataset.action](); return; }
    if (b.dataset.filter) { prefs.filter = b.dataset.filter; savePrefs(); renderCards(); return; }
    if (b.dataset.level !== undefined && current && state === 'ready') {
      current.level = Number(b.dataset.level); prefs.level = current.level; savePrefs(); makeEngine();
      document.querySelectorAll('[data-level]').forEach(x => { const selected = Number(x.dataset.level) === current.level; x.classList.toggle('active',selected); x.setAttribute('aria-pressed',String(selected)); });
      $('difficulty-detail').textContent = current.details[current.level];
    }
    if (b.dataset.input && event.detail === 0) input(b.dataset.input);
  });
  $('game-controls').addEventListener('pointerdown', event => {
    const b = event.target.closest('[data-input]'); if (!b || state !== 'running') return;
    event.preventDefault(); input(b.dataset.input);
    if (current.repeatInputs?.includes(b.dataset.input)) hold = { key:b.dataset.input, next:performance.now() + 250 };
  });
  window.addEventListener('pointerup', () => { hold = null; pointerStart = null; });
  window.addEventListener('pointercancel', () => { hold = null; pointerStart = null; });
  function point(event) { const r = canvas.getBoundingClientRect(); return { x:(event.clientX - r.left) / r.width * canvas.width, y:(event.clientY - r.top) / r.height * canvas.height }; }
  canvas.addEventListener('pointerdown', event => {
    if (state !== 'running') return; event.preventDefault(); canvas.focus({ preventScroll:true }); canvas.setPointerCapture(event.pointerId);
    const p = point(event); pointerStart = p;
    if (current.pointer !== 'swipe') engine.pointer(p.x,p.y,'down');
    engine.draw();
  });
  canvas.addEventListener('pointermove', event => {
    if (state !== 'running' || !pointerStart) return; event.preventDefault(); const p = point(event);
    if (current.pointer === 'swipe') { const dx = p.x - pointerStart.x, dy = p.y - pointerStart.y; if (Math.max(Math.abs(dx),Math.abs(dy)) > 16) { input(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'); pointerStart = p; } }
    else if (current.pointer === 'drag') engine.pointer(p.x,p.y,'move');
  });
  canvas.addEventListener('contextmenu', event => { event.preventDefault(); if (current && current.controls.kind === 'toggle' && state === 'running') input('flag'); });
  document.addEventListener('keydown', event => {
    if (!current) return;
    if ((event.key === 'p' || event.key === 'P' || event.key === 'Escape') && !modal.open) { event.preventDefault(); pause(); return; }
    if (modal.open || state !== 'running' || (event.target.closest('button') && ['Enter',' '].includes(event.key))) return;
    const key = ({ ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', w:'up', a:'left', s:'down', d:'right', W:'up', A:'left', S:'down', D:'right', ' ':'select', Enter:'select', f:'flag', F:'flag' })[event.key] || (/^[1-9]$/.test(event.key) ? event.key : null);
    if (key) { event.preventDefault(); input(key); }
  });
  modal.addEventListener('cancel', event => { event.preventDefault(); if (state === 'paused') resume(); else if (dialogKind === 'intro' || dialogKind === 'result') go('hall',true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'running') pause(); });
  window.addEventListener('blur', () => { hold = null; if (state === 'running') pause(); });
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', route);

  $('game-total').textContent = `${GAMES.length} 款经典，熟悉的手感`;
  renderCards(); drawHero(); renderHistory(); updateSound(); route();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { /* Redraw canvas labels once the chosen type is available. */ const c=$('hero-art').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,780,680);drawHero();document.querySelectorAll('[id^="art-"]').forEach(el=>{const ctx=el.getContext('2d');ctx.setTransform(1,0,0,1,0,0);drawCard(el,el.id.slice(4),byId[el.id.slice(4)]?.name);}); });
})();
