/* 放学别走 — UI, accessible controls, original canvas artwork, session-only results. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const safeText = str => String(str).replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  const levels = ['轻松', '标准', '挑战'];
  const GAMES = [
    { id:'snake', name:'贪吃蛇', category:'handheld', tag:'按键掌机', scene:'借来的手机，不舍得还', description:'一颗一颗吃掉快乐。\n小心，别咬到自己的尾巴。', duration:'1–3 MIN', input:'方向键 / 滑动', subtitle:'还记得那块绿色屏幕吗？', symbol:'蛇', rules:['吃一颗果子得 10 分，达到本档数量即通关。','碰到墙壁或自己的身体，本局结束。','在屏幕上滑动或点方向键；不能直接掉头。'], details:['慢速起步，收集 15 颗果子。','经典速度，收集 20 颗果子。','更快的节奏，收集 25 颗果子。'], touch:'滑动屏幕转向，也可以使用下方方向键', keyboard:'方向键 / WASD 转向 · P 或 Esc 暂停' },
    { id:'blocks', name:'俄罗斯方块', category:'handheld', tag:'掌机必备', scene:'等一根长条，等了好久', description:'熟悉的方块，熟悉的纠结。\n这根长条，终于等到了。', duration:'2–5 MIN', input:'按键操作', subtitle:'留一个长条的位置，是童年的默契', symbol:'块', rules:['横向填满一整行，就会消除。完成目标消行数即通关。','单次消除 1 / 2 / 3 / 4 行得 100 / 300 / 500 / 800 分。','旋转调整方向；空心方块是落点。堆到顶部则结束。'], details:['下落较慢，消除 6 行通关。','标准速度，消除 10 行通关。','下落更快，消除 15 行通关。'], touch:'左右移动 · 旋转调整 · 直落立即落地', keyboard:'← → 移动 · ↑ 旋转 · ↓ 软降 · 空格直落' },
    { id:'mines', name:'扫雷', category:'computer', tag:'电脑课代表', scene:'老师转身，就点开它', description:'那个小小的笑脸背后，\n藏着一整个下午的推理。', duration:'2–5 MIN', input:'点击 / 插旗', subtitle:'这一次，不靠乱点过关', symbol:'雷', rules:['打开所有安全格即通关，不必把每颗雷都插旗。','数字表示周围八格的地雷数。第一下及周围八格保证安全。','切换「插旗模式」标记雷，再切回挖开。踩雷则结束。'], details:['9 × 9 棋盘，8 颗雷；安全格每格 10 分。','9 × 9 棋盘，10 颗雷；通关有用时奖励。','9 × 9 棋盘，14 颗雷；需要更仔细地推理。'], touch:'点格子挖开 · 点「切换插旗」后标记地雷', keyboard:'方向键选格 · 空格 / Enter 挖开 · F 切换插旗' },
    { id:'breakout', name:'打砖块', category:'arcade', tag:'街机小高手', scene:'就差最后一块，别掉！', description:'一块挡板，一颗小球。\n接住的是快乐，也是心跳。', duration:'2–5 MIN', input:'拖动挡板', subtitle:'最后一块砖，总是特别调皮', symbol:'砖', rules:['移动挡板反弹小球，清空 35 块砖即通关。','每块砖 10 分，共 3 条生命；漏接会损失一条。','点球场发球。挡板边缘会改变反弹方向。'], details:['较宽挡板，较慢球速，3 条生命。','标准挡板与球速，3 条生命。','较窄挡板，较快球速，3 条生命。'], touch:'点击球场发球 · 在球场内左右拖动挡板', keyboard:'← → / A D 移动 · 空格发球 · P 暂停' },
    { id:'mole', name:'打地鼠', category:'arcade', tag:'商场一角', scene:'最后一枚币，给这台', description:'小锤子准备好了吗？\n把今天的不开心都敲走。', duration:'30 SEC', input:'点击地鼠', subtitle:'反应要快，下手要准', symbol:'敲', rules:['30 秒内点击冒头的地鼠，每只得 10 分。','点到空洞扣 2 分，最低为 0 分；不要乱敲哦。','达到本档目标分即通关，计时结束自动结算。'], details:['地鼠停留较久，30 秒达到 120 分。','标准出洞频率，30 秒达到 180 分。','地鼠更快，30 秒达到 250 分。'], touch:'直接点冒出来的地鼠，小心别敲空', keyboard:'数字 1–9 对应从左到右、从上到下的九个洞' },
    { id:'memory', name:'翻翻乐', category:'computer', tag:'课间小游戏', scene:'这张卡，刚刚在哪里？', description:'翻开卡片，也翻开回忆。\n找到一对，就多一份快乐。', duration:'1–2 MIN', input:'点击翻牌', subtitle:'磁带、弹珠，还有记忆里的纸飞机', symbol:'翻', rules:['每次翻两张，图案相同就保留；不同则翻回。','限时内找到全部 8 对童年小物即通关。','每对 100 分；通关再奖励剩余时间与少翻牌的分数。'], details:['120 秒，16 张卡片、8 对图案。','90 秒，16 张卡片、8 对图案。','60 秒，16 张卡片、8 对图案。'], touch:'点两张卡片找相同图案，翻错也别着急', keyboard:'方向键选卡 · 空格 / Enter 翻牌 · P 暂停' }
  ];
  const byId = Object.fromEntries(GAMES.map(g => [g.id, g]));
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
    engine = RetroGames[current.id]({ canvas, report, sound, announce, end: finish }, current.level);
    canvas.style.aspectRatio = `${canvas.width} / ${canvas.height}`;
    canvas.setAttribute('aria-label', `${current.name}游戏画面。${current.keyboard}。${current.touch}。`);
    engine.draw(); updateBest();
    if (current.id === 'mines') updateFlag(false);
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
    let html = '';
    if (current.id === 'snake') html = `<div class="direction-pad">${control('up','向上','up')}${control('left','向左','left')}${control('down','向下','down')}${control('right','向右','right')}</div>`;
    if (current.id === 'blocks') html = control('left','向左','left') + control('rotate','旋转','rotate','accent') + control('right','向右','right') + control('down','下落','down') + control('drop','直落到底',null,'accent');
    if (current.id === 'mines') html = `<button class="control-button accent" data-input="flag" id="flag-toggle" aria-pressed="false">${icon('flag')}<span>切换插旗</span></button><span id="flag-hint" class="section-caption">当前：挖开格子</span>`;
    if (current.id === 'breakout') html = control('left','向左','left') + control('launch','点击发球','play','accent') + control('right','向右','right');
    if (current.id === 'mole') html = `<span class="section-caption">打中 +10 分 · 敲空 −2 分</span>`;
    if (current.id === 'memory') html = `<span class="section-caption">每次翻两张，找回 8 对童年小物</span>`;
    $('game-controls').innerHTML = html;
    $('play-tip').innerHTML = `<span class="mobile-hint">${current.touch}</span><span class="desktop-hint">${current.keyboard}</span>`;
  }
  function updateFlag(value) { const b = $('flag-toggle'); if (!b) return; b.classList.toggle('selected', value); b.setAttribute('aria-pressed', String(value)); b.innerHTML = icon(value ? 'touch' : 'flag') + `<span>${value ? '切换挖开' : '切换插旗'}</span>`; $('flag-hint').textContent = `当前：${value ? '插旗模式' : '挖开格子'}`; }
  function input(key) { if (state !== 'running' || !engine) return; const result = engine.input(key); if (current.id === 'mines' && key === 'flag') updateFlag(result); engine.draw(); }
  function renderCards() {
    const visible = GAMES.filter(g => prefs.filter === 'all' || g.category === prefs.filter);
    $('games-grid').innerHTML = visible.map(g => `<button class="game-card" data-route="${g.id}" aria-label="开始玩${g.name}"><div class="card-art"><canvas width="660" height="340" id="art-${g.id}" aria-hidden="true"></canvas><span class="card-label">${g.tag}</span></div><div class="card-content"><div class="card-heading"><h3>${g.name}</h3><span class="play-circle">${icon('play')}</span></div><p class="card-description">${g.description.replace('\n','<br>')}</p><div class="card-bottom"><span class="control-tag">${icon('touch')}${g.input}</span><span class="game-duration">${g.duration}</span></div></div></button>`).join('');
    visible.forEach(g => drawCard($(`art-${g.id}`), g.id));
    $('catalog-count').textContent = `${String(visible.length).padStart(2,'0')} GAMES`;
    document.querySelectorAll('[data-filter]').forEach(b => { const active = b.dataset.filter === prefs.filter; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
  }
  function renderHistory() {
    const research = window.RetroResearch || { verified:false, entries:{} };
    $('history-grid').innerHTML = GAMES.map(g => {
      const item = research.entries[g.id];
      return `<article class="history-card"><div class="history-top"><span class="history-number">${item ? safeText(item.era) : g.tag}</span><h2>${g.name}</h2></div><div class="memory-scene">“${g.scene}”</div><p><strong>记忆场景（设计联想）</strong><br>${item ? safeText(item.scene) : safeText(g.subtitle)}</p><p style="margin-top:12px"><strong>玩法的来处</strong><br>${item ? safeText(item.fact) : '该条目的历史来源暂未核验；这里仅提供经典玩法的原创实现，不宣称首创年代。'}</p>${item && item.url ? `<a class="source" href="${safeText(item.url)}" target="_blank" rel="noopener noreferrer">来源：${safeText(item.source)} ↗</a>` : ''}<button class="text-button" data-route="${g.id}">回到这个下午 ${icon('arrow')}</button></article>`;
    }).join('');
    $('research-status').textContent = research.note || '游戏均为原创代码与绘图，采用经典玩法，不是任何历史作品的官方版本。';
  }
  function renderRecords() {
    const played = new Set(records.map(r => r.id));
    $('collection-title').textContent = played.size ? `你的游戏小集章 · 已点亮 ${played.size} / 6` : '你的游戏小集章';
    $('stamp-grid').innerHTML = GAMES.map(g => `<div class="stamp ${played.has(g.id) ? 'earned' : ''}"><div class="stamp-symbol">${g.symbol}</div><div class="stamp-name">${g.name}</div><div class="stamp-state">${played.has(g.id) ? '已玩过 ✓' : '等你开机'}</div></div>`).join('');
    if (!records.length) { $('records-content').innerHTML = `<div class="empty-state"><h3>第一张战绩，等你来写。</h3><p>完整玩完任意一局，就能看到分数和通关结果。</p><button class="primary" data-route="hall">去挑一款 ${icon('arrow')}</button></div>`; return; }
    $('records-content').innerHTML = `<ul class="record-list">${records.slice().reverse().map(r => `<li class="record-row"><div><strong>${byId[r.id].name}</strong><small>${levels[r.level]}难度 · ${r.time}</small></div><span class="result-tag ${r.win ? '' : 'not-win'}">${r.win ? '通关成功' : '完成一局'}</span><div class="record-score">${r.score}<small>同难度最佳 ${bestScore(r.id,r.level)}</small></div></li>`).join('')}</ul>`;
  }
  function route() {
    const raw = location.hash.slice(1), key = byId[raw] || ['hall','memories','records'].includes(raw) ? raw : 'hall';
    dispose(); closeDialog();
    document.body.classList.toggle('in-game', Boolean(byId[key]));
    ['hall','memories','records','game'].forEach(name => { $(`${name}-view`).hidden = name !== (byId[key] ? 'game' : key); });
    document.querySelectorAll('.nav-button').forEach(b => { const active = b.dataset.route === key; b.classList.toggle('active', active); if (active) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
    window.scrollTo({ top:0, behavior:'instant' });
    if (byId[key]) openGame(key);
    else { current = null; if (key === 'records') renderRecords(); }
  }
  function go(key, force = false) { if (!force && current && ['running','paused'].includes(state)) { confirmLeave(key); return; } if (location.hash === `#${key}`) route(); else location.hash = key; }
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
    if (['blocks','breakout'].includes(current.id) && ['left','right','down'].includes(b.dataset.input)) hold = { key:b.dataset.input, next:performance.now() + 250 };
  });
  window.addEventListener('pointerup', () => { hold = null; pointerStart = null; });
  window.addEventListener('pointercancel', () => { hold = null; pointerStart = null; });
  function point(event) { const r = canvas.getBoundingClientRect(); return { x:(event.clientX - r.left) / r.width * canvas.width, y:(event.clientY - r.top) / r.height * canvas.height }; }
  canvas.addEventListener('pointerdown', event => {
    if (state !== 'running') return; event.preventDefault(); canvas.focus({ preventScroll:true }); canvas.setPointerCapture(event.pointerId);
    const p = point(event); pointerStart = p;
    if (current.id !== 'snake') engine.pointer(p.x,p.y,'down');
    engine.draw();
  });
  canvas.addEventListener('pointermove', event => {
    if (state !== 'running' || !pointerStart) return; event.preventDefault(); const p = point(event);
    if (current.id === 'snake') { const dx = p.x - pointerStart.x, dy = p.y - pointerStart.y; if (Math.max(Math.abs(dx),Math.abs(dy)) > 16) { input(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'); pointerStart = p; } }
    else if (current.id === 'breakout') engine.pointer(p.x,p.y,'move');
  });
  canvas.addEventListener('contextmenu', event => { event.preventDefault(); if (current && current.id === 'mines' && state === 'running') input('flag'); });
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

  // Artwork: deliberately generic devices, drawn here rather than borrowed assets.
  const { round, text } = RetroGames.draw;
  function ellipse(c,x,y,rx,ry,color) { c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill(); }
  function outline(c,x,y,w,h,color,r=6,width=2) { c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke(); }
  function pixelSnake(c,x,y,cell=10) { const cells=[[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[4,2],[3,2],[2,2],[2,3],[2,4],[3,4],[4,4],[5,4]]; cells.forEach(([a,b],i)=>round(c,x+a*cell,y+b*cell,cell-1,cell-1,i===0?'#2a462b':'#4b663d',1)); c.fillStyle='#d0dea8';c.fillRect(x+2,y+2,2,2);c.fillRect(x+2,y+6,2,2);round(c,x+8*cell,y+2*cell,cell-1,cell-1,'#885244',2); }
  function drawHero() {
    const c=$('hero-art').getContext('2d');c.scale(2,2);
    ellipse(c,206,282,112,19,'#c9cee6');
    c.strokeStyle='#c1c9e8';c.lineWidth=1;c.beginPath();c.arc(200,162,126,0,Math.PI*2);c.stroke();
    c.beginPath();c.arc(200,162,106,0,Math.PI*2);c.stroke();
    c.save();c.translate(190,165);c.rotate(-.15);
    round(c,-76,-120,163,249,'#aeb4cc',14);outline(c,-76,-120,163,249,'#2c3d65',14,2);
    round(c,-81,-125,160,246,'#f3f0e7',12);outline(c,-81,-125,160,246,'#2c3d65',12,2);
    round(c,-67,-107,132,110,'#555f7b',7);outline(c,-67,-107,132,110,'#283655',7,1.5);
    round(c,-50,-91,99,77,'#bed098',2);outline(c,-50,-91,99,77,'#354f3a',2,1);
    c.fillStyle='#b1c38c';for(let y=-88;y<-14;y+=6)for(let x=-47;x<49;x+=6)c.fillRect(x,y,1,1);
    text(c,'HI 001990',-43,-79,6,'#3e5732');pixelSnake(c,-39,-67,7);
    c.fillStyle='#d4816c';c.beginPath();c.arc(-59,-66,2,0,Math.PI*2);c.fill();
    text(c,'AFTER SCHOOL',-54,17,9,'#435787');
    ellipse(c,-39,49,26,26,'#d7d8d3');round(c,-46,27,14,44,'#34425f',2);round(c,-61,42,44,14,'#34425f',2);ellipse(c,-39,49,5,5,'#26354e');
    ellipse(c,39,38,13,13,'#d1c7cd');ellipse(c,19,57,13,13,'#d1c7cd');ellipse(c,40,36,10,10,'#ad5667');ellipse(c,20,55,10,10,'#ad5667');text(c,'A',53,36,6,'#69748a');text(c,'B',31,66,6,'#69748a');
    c.save();c.translate(-15,90);c.rotate(-.18);round(c,0,0,20,5,'#7f8799',3);round(c,27,0,20,5,'#7f8799',3);c.restore();
    for(let i=0;i<5;i++){c.strokeStyle='#a7a9ad';c.lineWidth=3;c.beginPath();c.moveTo(38+i*5,82);c.lineTo(38+i*5,100);c.stroke();}
    c.restore();
    c.save();c.translate(306,231);c.rotate(.16);round(c,-30,-27,60,63,'#4c659e',4);outline(c,-30,-27,60,63,'#2e416c',4,1.5);round(c,-23,-17,46,32,'#e9cf85',2);text(c,'快乐存档',0,2,8,'#334b78','center');for(let i=0;i<7;i++){c.fillStyle='#e8d7a1';c.fillRect(-22+i*7,23,4,9);}c.restore();
    c.save();c.translate(75,256);c.rotate(-.3);round(c,-36,-7,70,13,'#efb36c',2);c.fillStyle='#d38672';c.fillRect(-36,-7,13,13);c.fillStyle='#d8dce5';c.fillRect(-24,-7,5,13);c.fillStyle='#e9d3b0';c.beginPath();c.moveTo(34,-7);c.lineTo(48,0);c.lineTo(34,6);c.fill();c.fillStyle='#3b455b';c.beginPath();c.moveTo(43,-2);c.lineTo(48,0);c.lineTo(43,2);c.fill();c.restore();
    [[80,82,7],[299,119,9],[99,196,5]].forEach(([x,y,s])=>{c.fillStyle='#b2bde1';c.fillRect(x-s,y-1,s*2,2);c.fillRect(x-1,y-s,2,s*2);});
    text(c,'PRESS START',245,308,10,'#7281aa');
  }
  function drawCard(canvas,id) {
    const c=canvas.getContext('2d');c.scale(2,2);const W=330,H=170;
    const backgrounds={snake:'#dae4c8',blocks:'#e7e0f2',mines:'#dde6f2',breakout:'#e9dece',mole:'#e4e9cb',memory:'#ece0e6'};
    c.fillStyle=backgrounds[id];c.fillRect(0,0,W,H);
    c.fillStyle='#ffffff3d';for(let y=10;y<H;y+=16)for(let x=10;x<W;x+=16)c.fillRect(x,y,1,1);
    if(id==='snake'){
      ellipse(c,169,149,80,8,'#bdcda8');c.save();c.translate(166,89);c.rotate(-.08);
      round(c,-91,-48,182,105,'#aabb8d',11);outline(c,-91,-48,182,105,'#6a7956',11,1.5);round(c,-78,-36,156,74,'#c4d6a6',4);outline(c,-78,-36,156,74,'#6d8055',4,1);text(c,'SCORE 00090',-65,-21,7,'#4e6540');pixelSnake(c,-55,-8,8);text(c,'SNAKE',-16,51,8,'#647953');c.restore();
      text(c,'吃掉烦恼',266,70,9,'#6f805e','center');text(c,'快乐 +1',266,86,9,'#6f805e','center');
    } else if(id==='blocks'){
      c.save();c.translate(162,93);c.rotate(.06);round(c,-53,-65,106,133,'#9a91b4',7);outline(c,-53,-65,106,133,'#64567c',7,1.5);round(c,-43,-55,86,104,'#343951',3);
      const cells=[[0,7,0],[1,7,0],[2,7,1],[3,7,1],[4,7,2],[5,7,2],[6,7,2],[0,6,0],[2,6,1],[3,6,1],[4,6,3],[5,6,3],[6,6,2],[0,5,4],[1,5,4],[2,5,4],[4,5,3],[5,5,3],[1,4,4],[4,0,5],[4,1,5],[4,2,5],[4,3,5]];
      cells.forEach(([x,y,z])=>round(c,-38+x*11,-48+y*11,10,10,['#8bb9a2','#dca277','#b2a0d9','#ebca74','#dc8e91','#83b9cf'][z],1));round(c,-20,57,40,3,'#6f6484',2);c.restore();
      [[75,76],[251,52],[252,124]].forEach(([x,y],i)=>{c.save();c.translate(x,y);c.rotate(i*.2-.2);for(let j=0;j<3;j++)round(c,j*11,0,10,10,['#ac99cc','#d19b98','#a7adc7'][i],1);round(c,11,11,10,10,['#ac99cc','#d19b98','#a7adc7'][i],1);c.restore();});
    } else if(id==='mines'){
      round(c,87,32,156,112,'#9bacc4',4);outline(c,87,32,156,112,'#6d7e99',4,1.5);round(c,92,37,146,20,'#7287b1',1);text(c,'扫雷',99,51,8,'#f5f7fc');round(c,222,41,11,11,'#ced7e4',1);text(c,'×',228,49,9,'#556883','center');
      const nums=['1','1','','','1','⚑','1','','1','2','2','1','','1','2','1','','1','1','','','','',''];
      for(let i=0;i<24;i++){let x=98+(i%6)*22,y=64+Math.floor(i/6)*18;round(c,x,y,20,16,i>14?'#afbbce':'#e1e6ee',1);if(i>14){c.fillStyle='#f3f5f9';c.fillRect(x,y,20,2);}else text(c,nums[i],x+10,y+12,10,nums[i]==='2'?'#568362':'#5571b0','center');}
      text(c,'左键是勇气',274,88,8,'#7b8ba4','center');text(c,'右键是谨慎',274,102,8,'#7b8ba4','center');
    } else if(id==='breakout'){
      round(c,86,29,158,120,'#cab8a0',6);outline(c,86,29,158,120,'#a58e72',6,1.5);round(c,94,37,142,103,'#35445a',3);
      for(let y=0;y<3;y++)for(let x=0;x<6;x++)if(!(y===2&&x>1&&x<5))round(c,101+x*21,46+y*12,19,9,['#d88d8b','#dfb379','#aac4a0'][y],1);
      round(c,141,129,43,5,'#d5dbe5',3);ellipse(c,180,103,4,4,'#f1d68a');c.strokeStyle='#d8deea77';c.setLineDash([3,4]);c.beginPath();c.moveTo(165,127);c.lineTo(189,86);c.stroke();c.setLineDash([]);
    } else if(id==='mole'){
      for(let i=0;i<3;i++){const x=111+i*54,y=115;ellipse(c,x,y+4,24,10,'#bec99b');ellipse(c,x,y,20,8,'#6f6350');}
      round(c,150,69,30,47,'#ad805c',15);ellipse(c,151,85,6,6,'#ad805c');ellipse(c,180,85,6,6,'#ad805c');round(c,155,90,21,22,'#e7c8a3',10);c.fillStyle='#413933';c.fillRect(157,86,3,4);c.fillRect(171,86,3,4);round(c,162,95,6,4,'#725341',2);c.fillStyle='#fff2d5';c.fillRect(162,103,3,5);c.fillRect(166,103,3,5);
      c.save();c.translate(213,63);c.rotate(.4);round(c,-5,-1,9,44,'#b8865b',2);round(c,-19,-16,39,23,'#8e9ec6',4);outline(c,-19,-16,39,23,'#677da9',4,1);c.restore();
      text(c,'+10',129,65,17,'#82945e','center');
    } else if(id==='memory'){
      [[111,91,-.18,'#8f9bc0',false],[163,82,.03,'#fff6e8',true],[214,98,.17,'#fff6e8',true]].forEach(([x,y,a,color,face])=>{c.save();c.translate(x,y);c.rotate(a);round(c,-25,-35,50,70,'#c4b2be',5);round(c,-25,-38,50,70,color,5);outline(c,-25,-38,50,70,'#a394ac',5,1);if(face){text(c,'♫',0,-1,26,'#af7785','center');text(c,'磁带',0,19,8,'#8d7684','center');}else {outline(c,-19,-31,38,57,'#c6cde0',2,1);text(c,'?',0,8,26,'#edf0f6','center');}c.restore();});
    }
  }
  renderCards(); drawHero(); renderHistory(); updateSound(); route();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { /* Redraw canvas labels once the chosen type is available. */ const c=$('hero-art').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,780,680);drawHero();document.querySelectorAll('[id^="art-"]').forEach(el=>{const ctx=el.getContext('2d');ctx.setTransform(1,0,0,1,0,0);drawCard(el,el.id.slice(4));}); });
})();
