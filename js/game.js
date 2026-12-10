/* ============================================================
   game.js — THE GLITCH MASK
   Vanilla JS, mobile-first, fully simulated.
   The "video call" is a still portrait; every glitch is a CSS/DOM
   overlay drawn in code on top of it (nothing is baked into images).

   Flow: boot -> incoming call -> inspect -> decision -> result
         (x3 levels) -> real-life checklist -> score card
   ============================================================ */

(() => {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const app = $('#app');
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const pct = n => `${n}%`;
  const L = obj => (obj && (obj[I18N.lang] || obj.en)) || '';   // pick EN/FA string
  const t = key => I18N.t(key);
  const fa = () => I18N.lang === 'fa';
  const rankFor = score => RANKS.find(r => score >= r.min) || RANKS[RANKS.length - 1];
  const gameURL = () => location.origin + location.pathname.replace(/index\.html$/, '');

  /* ---------- game state ---------- */
  const state = {
    screen: 'boot',
    levelIndex: 0,
    found: new Set(),      // hotspot indexes found in current level
    falseTaps: 0,          // taps on nothing (all levels)
    falseReports: 0,       // reported the real human
    decisions: [],         // one entry per level
    levelStartedAt: 0,
    elapsed: 0,            // seconds spent inspecting current level
    score: 0,
    sound: false,
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
    tf: { scale: 1, x: 0, y: 0, tiltX: 0, tiltY: 0 }, // face transform
    pointers: new Map(),
    pinch: null,
    drag: null,
    gyroBase: null,        // first orientation reading = "neutral" pose
    gyroOn: false
  };

  /** Render a screen and re-apply i18n (dir/lang). */
  function screen(html) {
    app.innerHTML = html;
    I18N.set(I18N.lang);
    window.scrollTo(0, 0);
  }

  /** Portrait <img> with a visible fallback if the JPG is not added yet. */
  function portraitHTML(lvl) {
    return `<img id="portrait" src="${lvl.file}" alt="${L(lvl.who)}" draggable="false"
      onerror="this.style.display='none';this.closest('#call').classList.add('missing-img');this.closest('#call').dataset.file='${lvl.file}'">`;
  }

  /* ============================================================
     BOOT / SETTINGS
     ============================================================ */
  function settingsHTML() {
    return `<div class="toggles">
      <button class="btn small" id="soundBtn" type="button" aria-pressed="${state.sound}">${state.sound ? t('boot.sound') : t('boot.sound-off')}</button>
      <button class="btn small" id="reduceBtn" type="button" aria-pressed="${state.reduce}">${state.reduce ? t('boot.reduce-on') : t('boot.reduce')}</button>
      <button class="btn small" id="langBtn" type="button">${fa() ? 'EN' : 'فارسی'}</button>
    </div>`;
  }

  function wireSettings(rerender) {
    $('#soundBtn').addEventListener('click', () => {
      state.sound = !state.sound;
      AudioFX.muted = !state.sound;
      if (state.sound) { AudioFX.ensure(); AudioFX.resume(); AudioFX.good(); }
      rerender();
    });
    $('#reduceBtn').addEventListener('click', () => {
      state.reduce = !state.reduce;
      document.documentElement.classList.toggle('reduce-effects', state.reduce);
      rerender();
    });
    $('#langBtn').addEventListener('click', () => { I18N.set(fa() ? 'en' : 'fa'); rerender(); });
  }

  function renderBoot() {
    state.screen = 'boot';
    screen(`<section class="screen active">
      <div class="hero-art" aria-hidden="true"><div class="wire">⌁</div><div class="badge">poidh #1586</div></div>
      <h1 class="screen-title">${t('boot.title')}</h1>
      <p class="screen-sub">${t('boot.tagline')}<br>${t('boot.sub')}</p>
      <button class="btn primary" id="startBtn" type="button">${t('boot.start')}</button>
      <button class="btn ghost" id="howBtn" type="button">${t('boot.howto')}</button>
      ${settingsHTML()}
      <div class="card story"><ul class="fact-list">
        <li>${fa() ? 'بدون دوربین، بدون تماس واقعی، بدون پرداخت واقعی.' : 'No camera, no real calls, no real payments.'}</li>
        <li>${fa() ? 'همه گلیچ‌ها با کد روی چهره‌های خیالی ساخته می‌شوند.' : 'All glitches are drawn in code over fictional faces.'}</li>
        <li>${fa() ? 'برای پدر، مادر و پدربزرگ‌مادربزرگ‌ها: لمسی، سریع، کم‌متن.' : 'Made for parents and grandparents: tap, look, decide.'}</li>
      </ul></div>
    </section>`);
    document.documentElement.classList.toggle('reduce-effects', state.reduce);
    $('#startBtn').addEventListener('click', () => { AudioFX.click(); startGame(); });
    $('#howBtn').addEventListener('click', renderHow);
    wireSettings(renderBoot);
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
    Object.assign(state, { levelIndex: 0, found: new Set(), falseTaps: 0, falseReports: 0, decisions: [], elapsed: 0, score: 0 });
    renderIncoming();
  }

  const level = () => LEVELS[state.levelIndex];

  /* ============================================================
     1. INCOMING CALL (scary story)
     ============================================================ */
  function renderIncoming() {
    state.screen = 'incoming';
    state.found = new Set();
    state.elapsed = 0;
    const lvl = level();
    screen(`<section class="screen active">
      <div class="hud"><div class="hud-pill">${t('hud.level')} <b>${lvl.id}/3</b></div><div class="hud-pill"><b class="text-warn">●</b> ${t('call.incoming')}</div></div>
      <div id="call" class="ringing">${portraitHTML(lvl)}<div id="scanlines"></div></div>
      <div id="id-card"><div class="avatar">${lvl.emoji}</div><div><div class="who"><b>${L(lvl.who)}</b> · ${L(lvl.label)}</div><div>${fa() ? 'کیفیت شبکه پایین' : 'Low network quality'}</div></div></div>
      <div class="card story">${L(lvl.scenario).map(p => `<p>${p}</p>`).join('')}</div>
      <button class="btn primary" id="answerBtn" type="button">${t('call.answer')}</button>
    </section>`);
    AudioFX.ring();
    $('#answerBtn').addEventListener('click', () => { AudioFX.connect(); requestGyro(); renderInspect(); });
  }

  /* ============================================================
     2. INSPECT (zoom / drag / tilt / tap glitches)
     ============================================================ */
  function renderInspect() {
    state.screen = 'inspect';
    const lvl = level();
    state.levelStartedAt = performance.now();
    state.tf = { scale: 1, x: 0, y: 0, tiltX: 0, tiltY: 0 };
    screen(`<section class="screen active">
      <div class="hud">
        <div class="hud-pill">${t('hud.level')} <b>${lvl.id}/3</b></div>
        <div class="hud-pill">${t('hud.glitches')} <b id="foundCount">0/${lvl.hotspots.length || '?'}</b></div>
        <div class="hud-pill">${t('hud.time')} <b id="timer">0s</b></div>
      </div>
      <div id="call" aria-label="${t('call.inspect')}">
        <div id="media-stage">
          ${portraitHTML(lvl)}
          <div id="glitch-layer"></div>
          <div id="mesh-layer"></div>
        </div>
        <div id="scanlines"></div>
        <div id="tap-flash"></div>
      </div>
      <p class="screen-sub">${t('call.inspect')}</p>
      <button class="btn primary" id="decisionBtn" type="button">${t('call.next')}</button>
    </section>`);
    renderGlitches(lvl);
    wireCall();
    startTimer();
    $('#decisionBtn').addEventListener('click', renderDecision);
  }

  /** Draw each glitch as a positioned overlay (CSS classes in style.css). */
  function renderGlitches(lvl) {
    $('#glitch-layer').innerHTML = lvl.hotspots.map((h, i) =>
      `<div class="glitch ${h.glitch}" data-i="${i}" style="left:${pct(h.x)};top:${pct(h.y)};width:${h.r * 2}%;height:${h.r * 2 * 0.75}%"></div>`
    ).join('');
  }

  function startTimer() {
    cancelAnimationFrame(state.raf);
    const tick = () => {
      if (state.screen !== 'inspect') return;
      state.elapsed = (performance.now() - state.levelStartedAt) / 1000;
      const el = $('#timer');
      if (el) el.textContent = `${Math.floor(state.elapsed)}s`;
      state.raf = requestAnimationFrame(tick);
    };
    tick();
  }

  function applyTransform() {
    const s = $('#media-stage');
    if (!s) return;
    const tf = state.tf;
    s.style.transform = `perspective(900px) translate(${tf.x}px,${tf.y}px) scale(${tf.scale}) rotateX(${tf.tiltX}deg) rotateY(${tf.tiltY}deg)`;
  }

  /** Pointer events: 1 finger = drag (+tilt) or tap, 2 fingers = pinch zoom. */
  function wireCall() {
    const call = $('#call');
    state.pointers.clear();

    call.addEventListener('pointerdown', e => {
      call.setPointerCapture(e.pointerId);
      state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (state.pointers.size === 1) {
        state.drag = { x: e.clientX, y: e.clientY, tx: state.tf.x, ty: state.tf.y, moved: false };
      } else if (state.pointers.size === 2) {
        const [a, b] = [...state.pointers.values()];
        state.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), scale: state.tf.scale };
        if (state.drag) state.drag.moved = true; // a pinch is never a tap
      }
    });

    call.addEventListener('pointermove', e => {
      if (!state.pointers.has(e.pointerId)) return;
      state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (state.pointers.size === 2 && state.pinch) {
        const [a, b] = [...state.pointers.values()];
        state.tf.scale = clamp(state.pinch.scale * Math.hypot(a.x - b.x, a.y - b.y) / state.pinch.d, 1, 3);
        applyTransform();
      } else if (state.pointers.size === 1 && state.drag) {
        const dx = e.clientX - state.drag.x, dy = e.clientY - state.drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 10) state.drag.moved = true;
        if (!state.drag.moved) return;
        const lim = 60 * state.tf.scale;
        state.tf.x = clamp(state.drag.tx + dx, -lim, lim);
        state.tf.y = clamp(state.drag.ty + dy, -lim, lim);
        state.tf.tiltY = clamp(dx / 20, -8, 8);   // light parallax tilt
        state.tf.tiltX = clamp(-dy / 24, -6, 6);
        applyTransform();
      }
    });

    const end = e => {
      const wasTap = state.drag && !state.drag.moved && state.pointers.size === 1;
      state.pointers.delete(e.pointerId);
      if (wasTap) inspectTap(e.clientX, e.clientY);
      if (state.pointers.size < 2) state.pinch = null;
      if (state.pointers.size === 0) {
        state.drag = null;
        if (!state.gyroOn) { state.tf.tiltX = 0; state.tf.tiltY = 0; applyTransform(); } // ease back
      }
    };
    call.addEventListener('pointerup', end);
    call.addEventListener('pointercancel', e => { state.pointers.delete(e.pointerId); state.drag = null; state.pinch = null; });

    // Desktop: mouse wheel zoom
    call.addEventListener('wheel', e => {
      e.preventDefault();
      state.tf.scale = clamp(state.tf.scale * (e.deltaY < 0 ? 1.1 : 0.9), 1, 3);
      applyTransform();
    }, { passive: false });
  }

  /* Gyroscope parallax. Uses the first reading as "neutral" so a phone held
     upright (beta ~ 50deg) does not saturate the tilt. iOS needs permission
     from a user gesture, so this is called from the ANSWER button. */
  function onOrient(ev) {
    if (state.screen !== 'inspect' || state.pointers.size || ev.beta == null) return;
    if (!state.gyroBase) state.gyroBase = { b: ev.beta, g: ev.gamma };
    state.gyroOn = true;
    state.tf.tiltX = clamp(-(ev.beta - state.gyroBase.b) / 3, -8, 8);
    state.tf.tiltY = clamp((ev.gamma - state.gyroBase.g) / 3, -8, 8);
    applyTransform();
  }
  let gyroAsked = false;
  function requestGyro() {
    if (gyroAsked || !window.DeviceOrientationEvent || state.reduce) return;
    gyroAsked = true;
    const add = () => window.addEventListener('deviceorientation', onOrient);
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(p => { if (p === 'granted') add(); }).catch(() => {});
    } else add();
  }

  /** Map a screen tap to % coords on the (possibly zoomed/panned) portrait. */
  function inspectTap(cx, cy) {
    const r = $('#media-stage').getBoundingClientRect(); // includes current transform
    const x = (cx - r.left) / r.width * 100;
    const y = (cy - r.top) / r.height * 100;
    const aspect = r.height / r.width;                    // 4/3 — make distance circular
    const lvl = level();

    let hit = -1, best = Infinity;
    lvl.hotspots.forEach((h, i) => {
      const d = Math.hypot(x - h.x, (y - h.y) * aspect);
      if (d <= h.r * 1.15 && d < best) { best = d; hit = i; }   // 15% forgiveness for big thumbs
    });

    if (hit >= 0 && state.found.has(hit)) return;          // re-tapping a found spot is harmless

    if (hit >= 0) {
      state.found.add(hit);
      flash('good');
      AudioFX.glitch();
      breakFace(lvl.hotspots[hit]);
      const g = $(`.glitch[data-i="${hit}"]`); if (g) g.remove();
      $('#foundCount').textContent = `${state.found.size}/${lvl.hotspots.length}`;
      toast(t('toast.found'), L(lvl.hotspots[hit].lesson), true);
    } else {
      state.falseTaps++;
      flash('bad');
      AudioFX.bad();
      toast(t('toast.miss'), lvl.isReal
        ? (fa() ? 'چیز مشکوکی نیست. شاید این آدم واقعی باشد. به‌هرحال، از یک راه دیگر هم بررسی کن.' : 'Nothing odd here. Maybe this person is real. Still, you can verify through another channel.')
        : (fa() ? 'اینجا چیزی نیست. چشم، لب، گوش، خط مو و گردن را نگاه کن.' : 'Nothing here. Check eyes, lips, ears, hairline and neck.'), false);
    }
  }

  function flash(kind) {
    const el = $('#tap-flash');
    if (!el) return;
    el.className = '';
    void el.offsetWidth; // restart CSS animation
    el.className = kind === 'good' ? 'flash-good' : 'flash-bad';
  }

  /** Replace the found area with a neon wireframe mesh + glitch-slice reveal. */
  function breakFace(h) {
    const m = document.createElement('div');
    m.className = 'mesh';
    m.style.cssText = `left:${pct(h.x)};top:${pct(h.y)};width:${h.r * 2.3}%;height:${h.r * 2.3 * 0.75}%`;
    $('#mesh-layer').appendChild(m);
  }

  /** One-line lesson popup. Tap OK or wait 3s. */
  function toast(title, text, good) {
    document.querySelectorAll('#lesson-toast').forEach(n => n.remove());
    const el = document.createElement('div');
    el.id = 'lesson-toast';
    el.className = 'show';
    el.setAttribute('role', 'status');
    el.innerHTML = `<div class="inner" style="border-color:${good ? 'var(--teal)' : 'var(--amber)'}">
      <div class="title" style="color:${good ? 'var(--teal)' : 'var(--amber)'}">${title}</div>
      <div class="lesson">${text}</div>
      <button class="btn primary ok" type="button">${t('toast.ok')}</button></div>`;
    el.addEventListener('click', () => el.remove());
    document.body.appendChild(el);
    setTimeout(() => el.remove(), good ? 3200 : 2200);
  }

  /* ============================================================
     3. DECISION + CONSEQUENCE
     ============================================================ */
  function renderDecision() {
    state.screen = 'decision';
    cancelAnimationFrame(state.raf);
    const lvl = level();
    const btn = (c, cls) => `<button class="btn ${cls}" data-choice="${c}" type="button">${t('dec.' + c).replace('\n', '<br><small style="font-weight:400">') + '</small>'}</button>`;
    screen(`<section class="screen active">
      <h1 class="screen-title">${t('dec.title')}</h1>
      <div id="id-card"><div class="avatar">${lvl.emoji}</div><div><div class="who"><b>${L(lvl.who)}</b></div><div>${t('hud.glitches')}: ${state.found.size}/${lvl.hotspots.length || 0} · ${Math.floor(state.elapsed)}s</div></div></div>
      <div class="tall-btns">${btn('trust', '')}${btn('verify', 'primary')}${btn('report', 'danger')}</div>
    </section>`);
    document.querySelectorAll('[data-choice]').forEach(b => b.addEventListener('click', () => choose(b.dataset.choice)));
  }

  /* Fake caller: verify OR report is safe (report is best).
     Real caller: trust OR verify is fine; report = false accusation. */
  function choose(choice) {
    const lvl = level();
    const correct = lvl.isReal ? choice !== 'report' : choice !== 'trust';
    if (lvl.isReal && choice === 'report') state.falseReports++;
    state.decisions.push({ level: lvl.id, choice, correct, found: state.found.size, total: lvl.hotspots.length, time: state.elapsed });
    correct ? AudioFX.win() : AudioFX.fail();
    renderResult(choice, correct);
  }

  function renderResult(choice, correct) {
    state.screen = 'result';
    const lvl = level();
    const out = (lvl.isReal ? OUTCOMES.real : OUTCOMES.fake)[choice];
    const last = state.levelIndex === LEVELS.length - 1;
    const tip = lvl.isReal
      ? (fa() ? 'نکته: حتی وقتی تماس واقعی به نظر می‌رسد، هر درخواست پولی را از یک راه دیگر بررسی کن.' : 'Tip: even when a call looks real, check any money request through another channel.')
      : '';
    screen(`<section class="screen active">
      <div class="big-number ${correct ? 'text-good' : 'text-bad'}">${correct ? '✓' : '✗'}</div>
      <h1 class="screen-title ${correct ? '' : 'text-bad'}">${L(out.verdict)}</h1>
      <div class="card story"><p><b>${L(out.head)}</b></p><ul class="fact-list" style="margin-top:10px">${L(out.facts).map(f => `<li>${f}</li>`).join('')}</ul>${tip ? `<p class="text-warn" style="margin-top:10px">${tip}</p>` : ''}</div>
      <button class="btn primary" id="nextBtn" type="button">${last ? t('res.finish') : t('res.next')}</button>
    </section>`);
    $('#nextBtn').addEventListener('click', () => {
      if (last) renderChecklist();
      else { state.levelIndex++; renderIncoming(); }
    });
  }

  /* ============================================================
     4. REAL-LIFE CHECKLIST
     ============================================================ */
  function renderChecklist() {
    state.screen = 'checklist';
    screen(`<section class="screen active">
      <h1 class="screen-title">${t('check.title')}</h1>
      <p class="screen-sub">${t('check.sub')}</p>
      <div class="card story"><ul class="fact-list"><li>📞 ${t('check.1')}</li><li>🔑 ${t('check.2')}</li><li>🚫 ${t('check.3')}</li><li>⏸ ${t('check.4')}</li></ul></div>
      <button class="btn primary" id="scoreBtn" type="button">${t('check.done')}</button>
    </section>`);
    $('#scoreBtn').addEventListener('click', renderScore);
  }

  /* ============================================================
     5. SCORE (0-100)
       glitches found  45 pts  (found / 10 total)
       decisions       35 pts  (right / 3)
       speed           20 pts  (full if avg inspect <= 15s, 0 at 60s)
       penalties       -15 per false report of the real human
                       -2 per wrong tap beyond 4 (spray-tapping)
     ============================================================ */
  function calcScore() {
    const totalGlitches = LEVELS.reduce((s, l) => s + l.hotspots.length, 0);
    const found = state.decisions.reduce((s, d) => s + d.found, 0);
    const right = state.decisions.filter(d => d.correct).length;
    const avgTime = state.decisions.reduce((s, d) => s + d.time, 0) / LEVELS.length;
    const glitchPts = found / totalGlitches * 45;
    const decisionPts = right / LEVELS.length * 35;
    const speedPts = clamp(20 * (60 - avgTime) / 45, 0, 20) * (found / totalGlitches); // speed only counts if you actually looked
    const penalty = state.falseReports * 15 + Math.max(0, state.falseTaps - 4) * 2;
    const total = Math.round(clamp(glitchPts + decisionPts + speedPts - penalty, 0, 100));
    return { total, found, totalGlitches, right, speedPts: Math.round(speedPts), penalty: Math.round(penalty) };
  }

  function renderScore() {
    state.screen = 'score';
    const s = calcScore();
    state.score = s.total;
    const rank = rankFor(s.total);
    AudioFX.win();
    screen(`<section class="screen active">
      <h1 class="screen-title">${t('score.title')}</h1>
      <canvas id="score-card" width="1080" height="1350" aria-label="${s.total}/100 — ${L(rank)}"></canvas>
      <div class="card">
        <div class="stat-row"><span>${t('score.glitches')}</span><b>${s.found}/${s.totalGlitches}</b></div>
        <div class="stat-row"><span>${t('score.decisions')}</span><b>${s.right}/3</b></div>
        <div class="stat-row"><span>${t('score.speed')}</span><b>+${s.speedPts}</b></div>
        <div class="stat-row"><span>${t('score.penalty')}</span><b class="${s.penalty ? 'text-bad' : ''}">-${s.penalty}</b></div>
        <div class="stat-row"><span>${t('score.total')}</span><b class="text-good">${s.total}/100</b></div>
      </div>
      <div class="btn-row">
        <button class="btn primary" id="downloadBtn" type="button">${t('score.download')}</button>
        <button class="btn" id="shareBtn" type="button">${t('score.share')}</button>
      </div>
      <button class="btn ghost" id="replayBtn" type="button">${t('score.replay')}</button>
    </section>`);
    drawScoreCard(s.total, rank);
    $('#downloadBtn').addEventListener('click', downloadCard);
    $('#shareBtn').addEventListener('click', shareScore);
    $('#replayBtn').addEventListener('click', startGame);
  }

  /* ---------- canvas score card: face half photo, half neon wireframe ---------- */
  function drawScoreCard(score, rank) {
    const cv = $('#score-card'), ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;

    // background
    ctx.fillStyle = '#041022'; ctx.fillRect(0, 0, W, H);
    let g = ctx.createRadialGradient(W * .85, 80, 10, W * .85, 80, 800);
    g.addColorStop(0, 'rgba(0,240,200,.28)'); g.addColorStop(1, 'rgba(0,240,200,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(80, H - 80, 10, 80, H - 80, 700);
    g.addColorStop(0, 'rgba(255,46,136,.22)'); g.addColorStop(1, 'rgba(255,46,136,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#16385f'; ctx.lineWidth = 8; roundRect(ctx, 30, 30, W - 60, H - 60, 40); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#7fa8c9'; ctx.font = '700 36px ui-monospace, monospace';
    ctx.fillText('THE GLITCH MASK', W / 2, 100);

    // face frame (3:4)
    const fw = 480, fh = 640, fx = (W - fw) / 2, fy = 140;
    const finishText = () => {
      // neon frame
      ctx.strokeStyle = '#00f0c8'; ctx.lineWidth = 4; ctx.shadowColor = '#00f0c8'; ctx.shadowBlur = 16;
      roundRect(ctx, fx, fy, fw, fh, 22); ctx.stroke(); ctx.shadowBlur = 0;
      // score + rank
      ctx.fillStyle = '#00f0c8'; ctx.font = '900 190px ui-monospace, monospace';
      ctx.shadowColor = 'rgba(0,240,200,.6)'; ctx.shadowBlur = 30;
      ctx.fillText(String(score), W / 2, fy + fh + 200); ctx.shadowBlur = 0;
      ctx.fillStyle = '#7fa8c9'; ctx.font = '700 34px ui-monospace, monospace';
      ctx.fillText('/ 100', W / 2, fy + fh + 250);
      ctx.fillStyle = '#ff2e88'; ctx.font = '900 58px ui-monospace, Tahoma, monospace';
      ctx.fillText(L(rank).toUpperCase(), W / 2, fy + fh + 330);
      ctx.fillStyle = '#7fa8c9'; ctx.font = '26px ui-monospace, monospace';
      ctx.fillText(gameURL().replace(/^https?:\/\//, '').replace(/\/$/, ''), W / 2, H - 92);
      ctx.fillText('poidh bounty #1586 · spot the deepfake', W / 2, H - 56);
    };

    const img = new Image();
    img.onload = () => {
      ctx.save();
      roundRect(ctx, fx, fy, fw, fh, 22); ctx.clip();
      // cover-fit the portrait into the 3:4 frame
      const s = Math.max(fw / img.width, fh / img.height);
      const iw = img.width * s, ih = img.height * s;
      ctx.drawImage(img, fx + (fw - iw) / 2, fy + (fh - ih) / 2, iw, ih);
      // right half: dark + wireframe
      ctx.fillStyle = 'rgba(4,16,34,.82)'; ctx.fillRect(fx + fw / 2, fy, fw / 2, fh);
      drawWire(ctx, fx + fw / 2, fy, fw / 2, fh);
      // glitch slices across the seam
      for (let i = 0; i < 7; i++) {
        const sy = fy + 60 + i * 85 + (i * 37 % 30), sh = 10 + (i * 13 % 18), off = (i % 2 ? -1 : 1) * (20 + i * 6);
        ctx.drawImage(cv, fx + fw / 2 - 60, sy, 120, sh, fx + fw / 2 - 60 + off, sy, 120, sh);
      }
      ctx.fillStyle = '#ff2e88'; ctx.fillRect(fx + fw / 2 - 2, fy, 4, fh);
      ctx.restore();
      finishText();
    };
    img.onerror = () => { drawWire(ctx, fx, fy, fw, fh); finishText(); };
    img.src = LEVELS[0].file;
  }

  /** Deterministic triangulated mesh = "face" wireframe. */
  function drawWire(ctx, x, y, w, h) {
    const cols = 7, rows = 12, pts = [];
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let r = 0; r <= rows; r++) {
      pts.push([]);
      for (let c = 0; c <= cols; c++) pts[r].push([x + c / cols * w + (rnd() - .5) * 18, y + r / rows * h + (rnd() - .5) * 18]);
    }
    ctx.lineWidth = 1.6;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = pts[r][c], b = pts[r][c + 1], d = pts[r + 1][c];
      ctx.strokeStyle = (r + c) % 5 === 0 ? 'rgba(255,46,136,.9)' : 'rgba(0,240,200,.75)';
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.stroke();
    }
    ctx.fillStyle = '#00f0c8';
    pts.flat().forEach(p => ctx.fillRect(p[0] - 2, p[1] - 2, 4, 4));
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /* ---------- download & share ---------- */
  function downloadCard() {
    const a = document.createElement('a');
    a.download = `glitch-mask-${state.score}.png`;
    a.href = $('#score-card').toDataURL('image/png');
    document.body.appendChild(a); a.click(); a.remove();
  }

  /** Share link -> pre-built /share/score-XX.html (own og:image), rounded down to 10. */
  function shareURL() {
    const step = clamp(Math.floor(state.score / 10) * 10, 0, 100);
    return `${gameURL()}share/score-${String(step).padStart(2, '0')}.html`;
  }

  async function shareScore() {
    const url = shareURL();
    const text = t('share.text').replace('{score}', state.score).replace('{rank}', L(rankFor(state.score)));
    try {
      if (navigator.share) {
        // Try sharing the image file too; fall back to link-only.
        const blob = await new Promise(r => $('#score-card').toBlob(r, 'image/png'));
        const file = blob && new File([blob], 'glitch-mask-score.png', { type: 'image/png' });
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'THE GLITCH MASK', text: `${text} ${url}`, files: [file] });
        } else {
          await navigator.share({ title: 'THE GLITCH MASK', text, url });
        }
        return;
      }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    // Fallback: clipboard, then prompt()
    try { await navigator.clipboard.writeText(`${text} ${url}`); toast(t('score.share'), t('score.share-fallback'), true); }
    catch (_) { window.prompt(t('score.share'), `${text} ${url}`); }
  }

  /* ============================================================
     CALIBRATION MODE — open index.html#calibrate=1 (2, 3)
     Tap the portrait to print % coords for js/levels.js.
     Existing hotspots are drawn as dashed circles for reference.
     ============================================================ */
  function calibrate() {
    const m = location.hash.match(/calibrate(?:=(\d))?/);
    if (!m) return false;
    const lvl = LEVELS[clamp((+m[1] || 1) - 1, 0, LEVELS.length - 1)];
    screen(`<section class="screen active">
      <h1 class="screen-title">CALIBRATE L${lvl.id}</h1>
      <p class="screen-sub">Tap the portrait. Copy x / y into js/levels.js.</p>
      <div id="call">${portraitHTML(lvl)}<div id="hotspot-layer">${lvl.hotspots.map(h =>
        `<div class="hotspot" style="left:${h.x - h.r}%;top:${h.y - h.r * .75}%;width:${h.r * 2}%;height:${h.r * 1.5}%"></div>`).join('')}</div></div>
      <div class="card"><pre id="log" style="white-space:pre-wrap;color:var(--teal);font-size:12px"></pre></div>
      <div class="btn-row"><a class="btn small" href="#calibrate=1" onclick="setTimeout(()=>location.reload())">L1</a><a class="btn small" href="#calibrate=2" onclick="setTimeout(()=>location.reload())">L2</a><a class="btn small" href="#calibrate=3" onclick="setTimeout(()=>location.reload())">L3</a></div>
    </section>`);
    $('#call').addEventListener('click', e => {
      const r = $('#call').getBoundingClientRect();
      const x = +((e.clientX - r.left) / r.width * 100).toFixed(1);
      const y = +((e.clientY - r.top) / r.height * 100).toFixed(1);
      const line = `{ x: ${x}, y: ${y}, r: 8 },`;
      $('#log').textContent += line + '\n';
      console.log(line);
    });
    return true;
  }

  /* ---------- boot ---------- */
  const saved = (navigator.language || '').startsWith('fa') ? 'fa' : 'en';
  I18N.set(saved);
  if (!calibrate()) renderBoot();
})();
