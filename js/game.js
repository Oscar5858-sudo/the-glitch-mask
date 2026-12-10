/* game.js — THE GLITCH MASK
   Vanilla JS, mobile-first, safe simulation. The only “video” is a still portrait
   treated like a live call with code-rendered glitches layered above it. */

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const app = $('#app');
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const pct = n => `${n}%`;
  const langText = obj => (obj && (obj[I18N.lang] || obj.en)) || '';

  const state = {
    screen: 'boot',
    levelIndex: 0,
    found: new Set(),
    falseTaps: 0,
    falseReports: 0,
    decisions: [],
    skipped: 0,
    levelStartedAt: 0,
    elapsed: 0,
    score: 0,
    sound: false,
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
    transform: { scale: 1, x: 0, y: 0, tiltX: 0, tiltY: 0 },
    pointers: new Map(),
    pinchStart: null,
    dragStart: null
  };

  const screen = html => { app.innerHTML = html; I18N.set(I18N.lang); };
  const t = key => I18N.t(key);
  const rankFor = score => RANKS.find(r => score >= r.min) || RANKS[RANKS.length - 1];
  const gameURL = () => location.origin + location.pathname.replace(/index\.html$/, '');

  function setLang(lang) {
    I18N.set(lang);
    if (state.screen === 'boot') renderBoot();
    else if (state.screen === 'how') renderHow();
    else if (state.screen === 'incoming') renderIncoming();
    else if (state.screen === 'inspect') renderInspect();
    else if (state.screen === 'decision') renderDecision();
    else if (state.screen === 'checklist') renderChecklist();
    else if (state.screen === 'score') renderScore();
  }

  function bootSettings() {
    return `<div class="toggles">
      <button class="btn small" id="soundBtn" type="button">${state.sound ? t('boot.sound') : t('boot.sound-off')}</button>
      <button class="btn small" id="reduceBtn" type="button">${state.reduce ? t('boot.reduce-on') : t('boot.reduce')}</button>
      <button class="btn small" id="langBtn" type="button">${I18N.lang === 'en' ? 'FA' : 'EN'}</button>
    </div>`;
  }

  function wireSettings() {
    $('#soundBtn')?.addEventListener('click', () => {
      state.sound = !state.sound;
      AudioFX.muted = !state.sound;
      AudioFX.ensure();
      AudioFX.resume();
      if (state.sound) AudioFX.good();
      renderBoot();
    });
    $('#reduceBtn')?.addEventListener('click', () => {
      state.reduce = !state.reduce;
      document.documentElement.classList.toggle('reduce-effects', state.reduce);
      renderBoot();
    });
    $('#langBtn')?.addEventListener('click', () => setLang(I18N.lang === 'en' ? 'fa' : 'en'));
  }

  function renderBoot() {
    state.screen = 'boot';
    screen(`<section class="screen active">
      <div class="hero-art" aria-hidden="true"><div class="wire">⌁</div><div class="badge">poidh #1586</div></div>
      <h1 class="screen-title">${t('boot.title')}</h1>
      <p class="screen-sub">${t('boot.tagline')}<br>${t('boot.sub')}</p>
      <button class="btn primary" id="startBtn" type="button">${t('boot.start')}</button>
      <button class="btn ghost" id="howBtn" type="button">${t('boot.howto')}</button>
      ${bootSettings()}
      <div class="card story"><ul class="fact-list">
        <li>${I18N.lang === 'fa' ? 'بدون دوربین، بدون تماس واقعی، بدون پرداخت واقعی.' : 'No camera, no real calls, no real payments.'}</li>
        <li>${I18N.lang === 'fa' ? 'همه گلیچ‌ها با کد روی تصویر ساخته می‌شوند.' : 'All glitches are code overlays on safe fictional portraits.'}</li>
        <li>${I18N.lang === 'fa' ? 'برای والدین و پدربزرگ‌مادربزرگ‌ها ساخته شده.' : 'Designed for parents and grandparents: tactile, fast, little reading.'}</li>
      </ul></div>
    </section>`);
    document.documentElement.classList.toggle('reduce-effects', state.reduce);
    $('#startBtn').addEventListener('click', () => startGame());
    $('#howBtn').addEventListener('click', () => renderHow());
    wireSettings();
  }

  function renderHow() {
    state.screen = 'how';
    screen(`<section class="screen active">
      <h1 class="screen-title">${t('how.title')}</h1>
      <div class="card story"><ul class="fact-list">
        <li>${t('how.1')}</li><li>${t('how.2')}</li><li>${t('how.3')}</li><li>${t('how.4')}</li><li>${t('how.5')}</li>
      </ul></div>
      <button class="btn primary" id="backBtn" type="button">${t('how.back')}</button>
    </section>`);
    $('#backBtn').addEventListener('click', renderBoot);
  }

  function startGame() {
    state.levelIndex = 0;
    state.found = new Set();
    state.falseTaps = 0;
    state.falseReports = 0;
    state.decisions = [];
    state.skipped = 0;
    state.elapsed = 0;
    state.score = 0;
    renderIncoming();
  }

  function currentLevel() { return LEVELS[state.levelIndex]; }

  function hud() {
    const lvl = currentLevel();
    return `<div class="hud">
      <div class="hud-pill">${t('hud.level')} <b>${lvl.id}/3</b></div>
      <div class="hud-pill">${t('hud.glitches')} <b>${state.found.size}/${lvl.hotspots.length}</b></div>
      <div class="hud-pill">${t('hud.time')} <b id="timer">${Math.floor(state.elapsed)}s</b></div>
    </div>`;
  }

  function storyHTML(lvl) {
    return langText(lvl.scenario).map(p => `<p>${p}</p>`).join('');
  }

  function renderIncoming() {
    state.screen = 'incoming';
    const lvl = currentLevel();
    state.found = new Set();
    screen(`<section class="screen active">
      <h1 class="screen-title">${t('call.incoming')}</h1>
      <div id="call">
        <img id="portrait" src="${lvl.file}" alt="${langText(lvl.who)} portrait" onerror="this.style.display='none';this.parentElement.classList.add('missing-img')">
        <div id="scanlines"></div>
      </div>
      <div id="id-card"><div class="avatar">${lvl.emoji}</div><div><div class="who"><b>${langText(lvl.who)}</b> · ${langText(lvl.label)}</div><div>${I18N.lang === 'fa' ? 'شناسه تماس ناشناس، کیفیت شبکه پایین' : 'Unknown caller ID, low network quality'}</div></div></div>
      <div class="card story">${storyHTML(lvl)}</div>
      <button class="btn primary" id="answerBtn" type="button">${t('call.answer')}</button>
      <button class="btn ghost" id="skipBtn" type="button">${t('call.ignore')}</button>
    </section>`);
    if (state.sound) AudioFX.ring();
    $('#answerBtn').addEventListener('click', () => { AudioFX.connect(); renderInspect(); });
    $('#skipBtn').addEventListener('click', () => { state.skipped++; choose('trust', true); });
  }

  function renderInspect() {
    state.screen = 'inspect';
    const lvl = currentLevel();
    state.levelStartedAt = performance.now();
    state.transform = { scale: 1, x: 0, y: 0, tiltX: 0, tiltY: 0 };
    screen(`<section class="screen active">
      ${hud()}
      <div id="call" aria-label="${t('call.inspect')}">
        <div id="media-stage">
          <img id="portrait" src="${lvl.file}" alt="${langText(lvl.who)} portrait">
          <div id="glitch-layer"></div>
          <div id="mesh-layer"></div>
        </div>
        <div id="scanlines"></div>
        <div id="hotspot-layer"></div>
        <div id="tap-flash"></div>
      </div>
      <div id="id-card"><div class="avatar">${lvl.emoji}</div><div><div class="who"><b>${langText(lvl.who)}</b> · ${t('call.connected')}</div><div>${t('call.inspect')}</div></div></div>
      <div class="progress"><i id="progressBar" style="width:0%"></i></div>
      <button class="btn primary" id="decisionBtn" type="button">${t('call.next')}</button>
    </section>`);
    renderGlitches();
    wireCallInteractions();
    startTimer();
    updateDecisionButton();
  }

  function renderGlitches() {
    const lvl = currentLevel();
    const layer = $('#glitch-layer');
    if (!layer) return;
    layer.innerHTML = lvl.hotspots.map((h, i) => `
      <div class="glitch ${h.glitch}" data-i="${i}" style="left:${pct(h.x)};top:${pct(h.y)};width:${h.r * 2.2}%;height:${h.r * 2.2}%;"></div>
    `).join('');
  }

  function startTimer() {
    cancelAnimationFrame(state.timerRAF);
    const tick = () => {
      if (state.screen !== 'inspect') return;
      state.elapsed = (performance.now() - state.levelStartedAt) / 1000;
      const timer = $('#timer');
      if (timer) timer.textContent = `${Math.floor(state.elapsed)}s`;
      const lvl = currentLevel();
      const width = lvl.hotspots.length ? (state.found.size / lvl.hotspots.length) * 100 : Math.min(state.elapsed / 8 * 100, 100);
      const bar = $('#progressBar');
      if (bar) bar.style.width = `${clamp(width, 0, 100)}%`;
      state.timerRAF = requestAnimationFrame(tick);
    };
    tick();
  }

  function updateDecisionButton() {
    const lvl = currentLevel();
    const btn = $('#decisionBtn');
    if (!btn) return;
    if (lvl.isReal || state.found.size >= Math.min(3, lvl.hotspots.length)) btn.disabled = false;
    else btn.disabled = false; // keep playable for non-gamers; scoring rewards better inspection
    btn.addEventListener('click', () => renderDecision());
  }

  function wireCallInteractions() {
    const call = $('#call');
    const stage = $('#media-stage');
    if (!call || !stage) return;

    const apply = () => {
      const tr = state.transform;
      stage.style.transform = `translate(${tr.x}px,${tr.y}px) scale(${tr.scale}) rotateX(${tr.tiltX}deg) rotateY(${tr.tiltY}deg)`;
    };

    call.addEventListener('pointerdown', e => {
      e.preventDefault();
      call.setPointerCapture(e.pointerId);
      state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (state.pointers.size === 1) {
        state.dragStart = { x: e.clientX, y: e.clientY, tx: state.transform.x, ty: state.transform.y, moved: false };
      } else if (state.pointers.size === 2) {
        const pts = Array.from(state.pointers.values());
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        state.pinchStart = { d, scale: state.transform.scale };
      }
    });

    call.addEventListener('pointermove', e => {
      if (!state.pointers.has(e.pointerId)) return;
      state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (state.pointers.size === 2 && state.pinchStart) {
        const pts = Array.from(state.pointers.values());
        const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        state.transform.scale = clamp(state.pinchStart.scale * (d / state.pinchStart.d), 1, 2.6);
        apply();
      } else if (state.pointers.size === 1 && state.dragStart) {
        const dx = e.clientX - state.dragStart.x;
        const dy = e.clientY - state.dragStart.y;
        if (Math.abs(dx) + Math.abs(dy) > 8) state.dragStart.moved = true;
        state.transform.x = clamp(state.dragStart.tx + dx, -90, 90);
        state.transform.y = clamp(state.dragStart.ty + dy, -110, 110);
        state.transform.tiltY = clamp(dx / 18, -7, 7);
        state.transform.tiltX = clamp(-dy / 22, -6, 6);
        apply();
      }
    });

    const finishPointer = e => {
      const dragWasTap = state.dragStart && !state.dragStart.moved && state.pointers.size === 1;
      state.pointers.delete(e.pointerId);
      if (dragWasTap) inspectTap(e);
      if (state.pointers.size < 2) state.pinchStart = null;
      if (state.pointers.size === 0) state.dragStart = null;
    };
    call.addEventListener('pointerup', finishPointer);
    call.addEventListener('pointercancel', e => state.pointers.delete(e.pointerId));

    // Gyroscope tilt, if available. Permission is optional; no hard dependency.
    if (window.DeviceOrientationEvent) {
      try {
        const handler = ev => {
          if (state.screen !== 'inspect' || state.pointers.size) return;
          const gamma = clamp(ev.gamma || 0, -18, 18);
          const beta = clamp(ev.beta || 0, -18, 18);
          state.transform.tiltY = gamma / 3.8;
          state.transform.tiltX = -beta / 6;
          apply();
        };
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
          // iOS asks only after a user gesture. The decision button is a valid gesture.
          $('#call').addEventListener('click', () => DeviceOrientationEvent.requestPermission().then(p => {
            if (p === 'granted') window.addEventListener('deviceorientation', handler);
          }).catch(() => {}), { once: true });
        } else window.addEventListener('deviceorientation', handler);
      } catch (_) {}
    }
  }

  function flash(kind) {
    const el = $('#tap-flash');
    if (!el) return;
    el.className = '';
    void el.offsetWidth;
    el.classList.add(kind === 'good' ? 'flash-good' : 'flash-bad');
  }

  function inspectTap(e) {
    const call = $('#call');
    const r = call.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    const lvl = currentLevel();
    let hit = -1;
    lvl.hotspots.forEach((h, i) => {
      const d = Math.hypot(x - h.x, y - h.y);
      if (!state.found.has(i) && d <= h.r) hit = i;
    });
    if (hit >= 0) {
      state.found.add(hit);
      flash('good');
      AudioFX.glitch();
      breakFace(lvl.hotspots[hit]);
      showLesson(langText(lvl.hotspots[hit].lesson));
    } else {
      state.falseTaps++;
      flash('bad');
      AudioFX.bad();
      if (lvl.isReal) showLesson(I18N.lang === 'fa' ? 'این تماس واقعی است. دنبال خطای خیالی نگرد — از راه دیگر بررسی کن.' : 'This is a real caller. Do not hunt imaginary glitches — verify through another channel.');
      else showLesson(I18N.lang === 'fa' ? 'اینجا چیزی نیست. دنبال چشم، لب، گوش، خط مو و گردن بگرد.' : 'Nothing there. Check eyes, lips, ears, hairline and neck.');
    }
    updateHUD();
  }

  function updateHUD() {
    const lvl = currentLevel();
    const pill = $('.hud-pill:nth-child(2) b');
    if (pill) pill.textContent = `${state.found.size}/${lvl.hotspots.length}`;
    const bar = $('#progressBar');
    if (bar) bar.style.width = lvl.hotspots.length ? `${state.found.size / lvl.hotspots.length * 100}%` : `${Math.min(state.elapsed / 8 * 100, 100)}%`;
  }

  function breakFace(h) {
    const mesh = document.createElement('div');
    mesh.className = 'mesh';
    mesh.style.cssText = `left:${pct(h.x)};top:${pct(h.y)};width:${h.r * 2.4}%;height:${h.r * 2.4}%;`;
    $('#mesh-layer').appendChild(mesh);
  }

  function showLesson(text) {
    const toast = document.createElement('div');
    toast.id = 'lesson-toast';
    toast.className = 'show';
    toast.innerHTML = `<div class="inner"><div class="title">${text.includes('Nothing') || text.includes('اینجا') ? t('toast.miss') : t('toast.found')}</div><div class="lesson">${text}</div><button class="btn primary ok" type="button">${t('toast.ok')}</button></div>`;
    document.body.appendChild(toast);
    $('.ok', toast).addEventListener('click', () => toast.remove());
    setTimeout(() => toast.remove(), 2800);
  }

  function renderDecision() {
    state.screen = 'decision';
    cancelAnimationFrame(state.timerRAF);
    const lvl = currentLevel();
    screen(`<section class="screen active">
      <h1 class="screen-title">${t('dec.title')}</h1>
      <div id="call"><img id="portrait" src="${lvl.file}" alt="${langText(lvl.who)} portrait"><div id="scanlines"></div></div>
      <div class="card story"><p>${I18N.lang === 'fa' ? 'یادت باشد: هدف این بازی فقط تشخیص دیپ‌فیک نیست. هدف تصمیم امن است.' : 'Remember: the goal is not only spotting deepfakes. The goal is making the safe decision.'}</p></div>
      <div class="tall-btns">
        <button class="btn" data-choice="trust" type="button">${t('dec.trust').replace('\n','<br>')}</button>
        <button class="btn primary" data-choice="verify" type="button">${t('dec.verify').replace('\n','<br>')}</button>
        <button class="btn danger" data-choice="report" type="button">${t('dec.report').replace('\n','<br>')}</button>
      </div>
    </section>`);
    document.querySelectorAll('[data-choice]').forEach(b => b.addEventListener('click', () => choose(b.dataset.choice)));
  }

  function choose(choice, skipped = false) {
    const lvl = currentLevel();
    const correct = choice === lvl.correct || (lvl.isReal && choice === 'verify');
    if (lvl.isReal && choice === 'report') state.falseReports++;
    state.decisions.push({ level: lvl.id, choice, correct, skipped, found: state.found.size, total: lvl.hotspots.length, time: state.elapsed, falseTaps: state.falseTaps });
    AudioFX[correct ? 'win' : 'fail']();
    renderResult(choice, correct);
  }

  function renderResult(choice, correct) {
    state.screen = 'result';
    const lvl = currentLevel();
    const set = lvl.isReal ? OUTCOMES.real : OUTCOMES.fake;
    const out = set[choice];
    screen(`<section class="screen active">
      <div class="big-number ${correct ? 'text-good' : 'text-bad'}">${correct ? '✓' : '×'}</div>
      <h1 class="screen-title">${langText(out.verdict)}</h1>
      <div class="card story"><p><b>${langText(out.head)}</b></p><ul class="fact-list">${langText(out.facts).map(f => `<li>${f}</li>`).join('')}</ul></div>
      <button class="btn primary" id="nextBtn" type="button">${state.levelIndex < LEVELS.length - 1 ? t('res.next') : t('res.finish')}</button>
    </section>`);
    $('#nextBtn').addEventListener('click', () => {
      if (state.levelIndex < LEVELS.length - 1) { state.levelIndex++; renderIncoming(); }
      else renderChecklist();
    });
  }

  function renderChecklist() {
    state.screen = 'checklist';
    screen(`<section class="screen active">
      <h1 class="screen-title">${t('check.title')}</h1>
      <p class="screen-sub">${t('check.sub')}</p>
      <div class="card story"><ul class="fact-list"><li>${t('check.1')}</li><li>${t('check.2')}</li><li>${t('check.3')}</li><li>${t('check.4')}</li></ul></div>
      <button class="btn primary" id="scoreBtn" type="button">${t('check.done')}</button>
    </section>`);
    $('#scoreBtn').addEventListener('click', renderScore);
  }

  function calcScore() {
    const totalGlitches = LEVELS.reduce((sum, l) => sum + l.hotspots.length, 0);
    const found = state.decisions.reduce((sum, d) => sum + d.found, 0);
    const glitchScore = totalGlitches ? found / totalGlitches * 45 : 0;
    const right = state.decisions.filter(d => d.correct).length;
    const decisionScore = right / LEVELS.length * 35;
    const avgTime = state.decisions.reduce((sum, d) => sum + (d.time || 18), 0) / LEVELS.length;
    const speedScore = clamp(20 - avgTime * .45, 0, 20);
    const penalties = state.falseReports * 15 + Math.max(0, state.falseTaps - 5) * 1.5 + state.skipped * 6;
    const total = Math.round(clamp(glitchScore + decisionScore + speedScore - penalties, 0, 100));
    return { total, found, totalGlitches, right, speedScore: Math.round(speedScore), penalties: Math.round(penalties) };
  }

  function renderScore() {
    state.screen = 'score';
    const s = calcScore();
    state.score = s.total;
    const rank = rankFor(s.total);
    screen(`<section class="screen active">
      <h1 class="screen-title">${t('score.title')}</h1>
      <canvas id="score-card" width="1200" height="1200" aria-label="Shareable score card"></canvas>
      <div class="rank-big">${t('score.rank')}: ${langText(rank)}</div>
      <div class="card">
        <div class="stat-row"><span>${t('score.glitches')}</span><b>${s.found}/${s.totalGlitches}</b></div>
        <div class="stat-row"><span>${t('score.decisions')}</span><b>${s.right}/3</b></div>
        <div class="stat-row"><span>${t('score.speed')}</span><b>+${s.speedScore}</b></div>
        <div class="stat-row"><span>${t('score.penalty')}</span><b>-${s.penalties}</b></div>
        <div class="stat-row"><span>${t('score.total')}</span><b>${s.total}/100</b></div>
      </div>
      <div class="btn-row"><button class="btn primary" id="downloadBtn" type="button">${t('score.download')}</button><button class="btn" id="shareBtn" type="button">${t('score.share')}</button></div>
      <button class="btn ghost" id="replayBtn" type="button">${t('score.replay')}</button>
    </section>`);
    drawCard(s, langText(rank));
    $('#downloadBtn').addEventListener('click', downloadCard);
    $('#shareBtn').addEventListener('click', shareScore);
    $('#replayBtn').addEventListener('click', startGame);
  }

  function drawCard(s, rank) {
    const canvas = $('#score-card');
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#041022'; ctx.fillRect(0, 0, w, h);
    const grd = ctx.createRadialGradient(920, 120, 10, 600, 600, 900);
    grd.addColorStop(0, 'rgba(0,240,200,.28)'); grd.addColorStop(.55, 'rgba(255,46,136,.14)'); grd.addColorStop(1, 'rgba(4,16,34,0)');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#16385f'; ctx.lineWidth = 10; roundRect(ctx, 50, 50, 1100, 1100, 44); ctx.stroke();

    // half-broken mask mark
    ctx.save(); ctx.translate(600, 390);
    ctx.strokeStyle = '#00f0c8'; ctx.lineWidth = 7; ctx.shadowColor = '#00f0c8'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.ellipse(0, 0, 190, 240, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = '#00f0c8'; ctx.fillRect(-88, -52, 64, 18); ctx.fillRect(28, -52, 64, 18);
    ctx.strokeStyle = '#ff2e88'; ctx.lineWidth = 4;
    for (let i = 0; i < 26; i++) { const x1 = 10 + Math.random() * 150, y1 = -190 + Math.random() * 380; const x2 = 10 + Math.random() * 170, y2 = -190 + Math.random() * 380; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); }
    ctx.restore();

    ctx.fillStyle = '#7fa8c9'; ctx.font = '34px monospace'; ctx.textAlign = 'center'; ctx.fillText('THE GLITCH MASK', 600, 120);
    ctx.fillStyle = '#00f0c8'; ctx.font = '900 170px monospace'; ctx.fillText(`${s.total}`, 600, 760);
    ctx.fillStyle = '#e8f6ff'; ctx.font = '900 52px monospace'; ctx.fillText(rank.toUpperCase(), 600, 835);
    ctx.fillStyle = '#7fa8c9'; ctx.font = '28px monospace'; ctx.fillText(`poidh bounty #1586  •  ${gameURL().replace(/^https?:\/\//,'')}`, 600, 1080);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }

  function downloadCard() {
    const a = document.createElement('a');
    a.download = `the-glitch-mask-${state.score}.png`;
    a.href = $('#score-card').toDataURL('image/png');
    a.click();
  }

  async function shareScore() {
    const rank = langText(rankFor(state.score));
    const scoreStep = clamp(Math.round(state.score / 10) * 10, 0, 100);
    const shareURL = `${gameURL()}share/score-${String(scoreStep).padStart(2, '0')}.html`;
    const text = t('share.text').replace('{score}', state.score).replace('{rank}', rank);
    try {
      const blob = await new Promise(resolve => $('#score-card').toBlob(resolve, 'image/png'));
      const file = blob ? new File([blob], 'the-glitch-mask-score.png', { type: 'image/png' }) : null;
      if (navigator.share && file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: 'THE GLITCH MASK', text, url: shareURL, files: [file] });
      } else if (navigator.share) {
        await navigator.share({ title: 'THE GLITCH MASK', text, url: shareURL });
      } else {
        await navigator.clipboard.writeText(`${text} ${shareURL}`);
        showLesson(t('score.share-fallback'));
      }
    } catch (_) {
      try { await navigator.clipboard.writeText(`${text} ${shareURL}`); showLesson(t('score.share-fallback')); } catch (e) {}
    }
  }

  /* Hidden judge/dev helper: open index.html#calibrate to print tap coords. */
  function calibrateMode() {
    const target = location.hash.match(/calibrate(?:=(\d))?/);
    if (!target) return false;
    const idx = clamp((Number(target[1]) || 1) - 1, 0, 2);
    const lvl = LEVELS[idx];
    screen(`<section class="screen active"><h1 class="screen-title">CALIBRATE L${lvl.id}</h1><p class="screen-sub">Tap the portrait. Coords print below and to console. Copy x/y/r into js/levels.js.</p><div id="call"><img id="portrait" src="${lvl.file}"><div id="scanlines"></div></div><div class="card"><pre id="log" style="white-space:pre-wrap;color:var(--teal)"></pre></div></section>`);
    $('#call').addEventListener('click', e => {
      const r = $('#call').getBoundingClientRect();
      const x = +(((e.clientX - r.left) / r.width) * 100).toFixed(1);
      const y = +(((e.clientY - r.top) / r.height) * 100).toFixed(1);
      const line = `{ x: ${x}, y: ${y}, r: 8, glitch: 'g-warp', lesson: { en: '', fa: '' } },`;
      $('#log').textContent += line + '\n';
      console.log(line);
    });
    return true;
  }

  if (!calibrateMode()) renderBoot();
})();
