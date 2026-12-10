#!/usr/bin/env node
/* ============================================================
   make-og.js — generate Open Graph PNGs + per-score share pages.
   ZERO dependencies: a tiny pure-JS PNG encoder + 5x7 bitmap font.
   Run:  node tools/make-og.js
   Output:
     assets/og-image.png            (default 1200x630 card)
     assets/og-00.png ... og-100.png (steps of 10)
     share/score-00.html ... score-100.html (redirect to ../index.html)
   These are committed by the GitHub Action in .github/workflows.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const W = 1200, H = 630;

/* ---------- tiny RGBA canvas ---------- */
function Canvas(w, h) {
  this.w = w; this.h = h;
  this.buf = Buffer.alloc(w * h * 4); // RGBA, starts transparent-black
}
Canvas.prototype.set = function (x, y, r, g, b, a = 255) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
  const i = (y * this.w + x) * 4;
  const ia = a / 255, ib = 1 - ia;
  this.buf[i]   = r * ia + this.buf[i]   * ib;
  this.buf[i+1] = g * ia + this.buf[i+1] * ib;
  this.buf[i+2] = b * ia + this.buf[i+2] * ib;
  this.buf[i+3] = Math.max(this.buf[i+3], a);
};
Canvas.prototype.fill = function (r, g, b) {
  for (let i = 0; i < this.buf.length; i += 4) { this.buf[i]=r; this.buf[i+1]=g; this.buf[i+2]=b; this.buf[i+3]=255; }
};
Canvas.prototype.rect = function (x, y, w, h, r, g, b, a = 255) {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.set(xx, yy, r, g, b, a);
};
Canvas.prototype.rectStroke = function (x, y, w, h, t, r, g, b) {
  this.rect(x, y, w, t, r, g, b); this.rect(x, y + h - t, w, t, r, g, b);
  this.rect(x, y, t, h, r, g, b); this.rect(x + w - t, y, t, h, r, g, b);
};
Canvas.prototype.line = function (x0, y0, x1, y1, r, g, b, a = 255) {
  x0|=0;y0|=0;x1|=0;y1|=0;
  const dx = Math.abs(x1-x0), dy = -Math.abs(y1-y0);
  const sx = x0<x1?1:-1, sy = y0<y1?1:-1; let err = dx+dy;
  for (;;) { this.set(x0,y0,r,g,b,a); if (x0===x1&&y0===y1) break; const e2=2*err; if (e2>=dy){err+=dy;x0+=sx;} if (e2<=dx){err+=dx;y0+=sy;} }
};
Canvas.prototype.ellipseStroke = function (cx, cy, rx, ry, r, g, b) {
  for (let a = 0; a < 360; a += .5) { const rad = a * Math.PI / 180; this.set(cx + Math.cos(rad)*rx, cy + Math.sin(rad)*ry, r, g, b); }
};

/* radial-ish glow: blends color toward a center */
Canvas.prototype.glow = function (cx, cy, radius, r, g, b, maxA) {
  for (let yy = 0; yy < this.h; yy += 1) for (let xx = 0; xx < this.w; xx += 1) {
    const d = Math.hypot(xx - cx, yy - cy);
    if (d > radius) continue;
    const a = maxA * (1 - d / radius);
    if (a > 1) this.set(xx, yy, r, g, b, a);
  }
};

/* ---------- 5x7 bitmap font (columns, bit0 = top row) ---------- */
const FONT = {
  ' ': [0,0,0,0,0], '#':[0x14,0x3E,0x14,0x3E,0x14], '/':[0x20,0x10,0x08,0x04,0x02],
  '.':[0x00,0x60,0x60,0x00,0x00], '-':[0x08,0x08,0x08,0x08,0x08], ':':[0x00,0x36,0x36,0x00,0x00],
  '!':[0x00,0x5F,0x00,0x00,0x00], '0':[0x3E,0x51,0x49,0x45,0x3E],'1':[0x00,0x42,0x7F,0x40,0x00],
  '2':[0x42,0x61,0x51,0x49,0x46],'3':[0x21,0x41,0x45,0x4B,0x31],'4':[0x18,0x14,0x12,0x7F,0x10],
  '5':[0x27,0x45,0x45,0x45,0x39],'6':[0x3C,0x4A,0x49,0x49,0x30],'7':[0x01,0x71,0x09,0x05,0x03],
  '8':[0x36,0x49,0x49,0x49,0x36],'9':[0x06,0x49,0x49,0x29,0x1E],
  'A':[0x7E,0x11,0x11,0x11,0x7E],'B':[0x7F,0x49,0x49,0x49,0x36],'C':[0x3E,0x41,0x41,0x41,0x22],
  'D':[0x7F,0x41,0x41,0x22,0x1C],'E':[0x7F,0x49,0x49,0x49,0x41],'F':[0x7F,0x09,0x09,0x09,0x01],
  'G':[0x3E,0x41,0x49,0x49,0x7A],'H':[0x7F,0x08,0x08,0x08,0x7F],'I':[0x00,0x41,0x7F,0x41,0x00],
  'J':[0x20,0x40,0x41,0x3F,0x01],'K':[0x7F,0x08,0x14,0x22,0x41],'L':[0x7F,0x40,0x40,0x40,0x40],
  'M':[0x7F,0x02,0x0C,0x02,0x7F],'N':[0x7F,0x04,0x08,0x10,0x7F],'O':[0x3E,0x41,0x41,0x41,0x3E],
  'P':[0x7F,0x09,0x09,0x09,0x06],'Q':[0x3E,0x41,0x51,0x21,0x5E],'R':[0x7F,0x09,0x19,0x29,0x46],
  'S':[0x46,0x49,0x49,0x49,0x31],'T':[0x01,0x01,0x7F,0x01,0x01],'U':[0x3F,0x40,0x40,0x40,0x3F],
  'V':[0x1F,0x20,0x40,0x20,0x1F],'W':[0x3F,0x40,0x38,0x40,0x3F],'X':[0x63,0x14,0x08,0x14,0x63],
  'Y':[0x07,0x08,0x70,0x08,0x07],'Z':[0x61,0x51,0x49,0x45,0x43]
};
function glyphWidth(scale){ return 6 * scale; }
function text(cv, str, x, y, scale, r, g, b) {
  str = String(str).toUpperCase();
  let cx = x;
  for (const ch of str) {
    const cols = FONT[ch] || FONT[' '];
    for (let c = 0; c < 5; c++) {
      for (let row = 0; row < 7; row++) {
        if (cols[c] & (1 << row)) cv.rect(cx + c * scale, y + row * scale, scale, scale, r, g, b);
      }
    }
    cx += glyphWidth(scale);
  }
  return cx;
}
function textW(str, scale){ return String(str).length * glyphWidth(scale); }
function textCenter(cv, str, cx, y, scale, r, g, b) { text(cv, str, cx - textW(str, scale) / 2, y, scale, r, g, b); }

/* ---------- PNG encode (filter 0 rows, zlib via built-in) ---------- */
function crc32(buf){
  let c = ~0;
  for (let i = 0; i < buf.length; i++) { c ^= buf[i]; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); }
  return (~c) >>> 0;
}
function chunk(type, data){
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}
function encodePNG(cv){
  const raw = Buffer.alloc((cv.w * 4 + 1) * cv.h);
  for (let y = 0; y < cv.h; y++) {
    raw[y * (cv.w * 4 + 1)] = 0; // filter: none
    cv.buf.copy(raw, y * (cv.w * 4 + 1) + 1, y * cv.w * 4, (y + 1) * cv.w * 4);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([137,80,78,71,13,10,26,10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(cv.w, 0); ihdr.writeUInt32BE(cv.h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

/* ---------- card artwork ---------- */
function rankFor(score){
  if (score >= 90) return 'DEEPFAKE SLAYER';
  if (score >= 70) return 'SCAM HUNTER';
  if (score >= 50) return 'SHARP EYES';
  if (score >= 30) return 'CAUTIOUS';
  return 'EASY TARGET';
}
function drawCard(score, isDefault){
  const cv = new Canvas(W, H);
  cv.fill(4, 16, 34);
  cv.glow(930, 90, 620, 0, 240, 200, 70);
  cv.glow(120, 560, 560, 255, 46, 136, 55);
  cv.rectStroke(28, 28, W - 56, H - 56, 6, 22, 56, 95);

  // half-broken neon mask on the left
  const mx = 250, my = 300;
  cv.ellipseStroke(mx, my, 150, 195, 0, 240, 200);
  cv.ellipseStroke(mx, my, 152, 197, 0, 240, 200);
  cv.rect(mx - 78, my - 40, 52, 14, 0, 240, 200); // eye bar L
  cv.rect(mx + 26, my - 40, 52, 14, 0, 240, 200); // eye bar R
  // wireframe shards (deterministic pseudo-random by score)
  let seed = 1000 + score * 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let i = 0; i < 26; i++) {
    const x1 = mx - 60 + rnd() * 160, y1 = my - 150 + rnd() * 300;
    const x2 = mx - 60 + rnd() * 160, y2 = my - 150 + rnd() * 300;
    cv.line(x1, y1, x2, y2, 255, 46, 136, 150);
  }
  for (let i = 0; i < 10; i++) { const yy = my - 150 + i * 30; cv.line(mx - 120, yy, mx + 120, yy + 8, 0, 240, 200, 40); }

  // right column text
  const rx = 520;
  text(cv, 'THE GLITCH MASK', rx, 90, 5, 127, 168, 201);
  if (isDefault) {
    text(cv, 'SPOT THE', rx, 190, 11, 0, 240, 200);
    text(cv, 'DEEPFAKE', rx, 300, 11, 0, 240, 200);
    text(cv, 'VIDEO-CALL SCAM', rx, 410, 6, 232, 246, 255);
    text(cv, 'A SAFE GAME FOR PARENTS', rx, 470, 4, 127, 168, 201);
    text(cv, 'AND GRANDPARENTS', rx, 510, 4, 127, 168, 201);
  } else {
    text(cv, 'MY SCORE', rx, 170, 6, 127, 168, 201);
    text(cv, String(score), rx, 230, 22, 0, 240, 200);
    text(cv, rankFor(score), rx, 470, 6, 232, 246, 255);
  }
  text(cv, 'POIDH BOUNTY #1586', rx, 560, 4, 127, 168, 201);
  return encodePNG(cv);
}

/* ---------- share page ---------- */
function sharePage(score){
  const pad = String(score).padStart(2, '0');
  const rank = rankFor(score);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>THE GLITCH MASK — ${score}/100 — ${rank}</title>
<meta property="og:type" content="website">
<meta property="og:title" content="I scored ${score}/100 — ${rank} — in THE GLITCH MASK">
<meta property="og:description" content="Can you spot the deepfake video-call scam? A safe, simulated game. Built for poidh bounty #1586.">
<meta property="og:image" content="../assets/og-${pad}.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="../assets/og-${pad}.png">
<link rel="canonical" href="../index.html">
<meta http-equiv="refresh" content="0; url=../index.html">
<script>location.replace('../index.html');<\/script>
</head>
<body style="background:#041022;color:#00f0c8;font-family:monospace;text-align:center;padding:40px">
<p>Score ${score}/100 — ${rank}. Redirecting to the game…</p>
<p><a style="color:#00f0c8" href="../index.html">Play THE GLITCH MASK</a></p>
</body>
</html>
`;
}

/* ---------- run ---------- */
function ensureDir(p){ fs.mkdirSync(p, { recursive: true }); }
ensureDir(path.join(ROOT, 'assets'));
ensureDir(path.join(ROOT, 'share'));

fs.writeFileSync(path.join(ROOT, 'assets', 'og-image.png'), drawCard(0, true));
console.log('wrote assets/og-image.png');
for (let s = 0; s <= 100; s += 10) {
  const pad = String(s).padStart(2, '0');
  fs.writeFileSync(path.join(ROOT, 'assets', `og-${pad}.png`), drawCard(s, false));
  fs.writeFileSync(path.join(ROOT, 'share', `score-${pad}.html`), sharePage(s));
  console.log(`wrote assets/og-${pad}.png and share/score-${pad}.html`);
}
console.log('done.');
