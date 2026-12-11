#!/usr/bin/env node
/* Zero-dependency generator for English score share pages. */
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const rank=s=>s>=90?'DEEPFAKE SLAYER':s>=70?'SCAM HUNTER':s>=50?'SHARP EYES':s>=30?'CAUTIOUS':'EASY TARGET';
fs.mkdirSync(path.join(ROOT,'share'),{recursive:true});
for(let s=0;s<=100;s+=10){const p=String(s).padStart(2,'0'),r=rank(s);const html=`<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>THE GLITCH MASK — ${s}/100 — ${r}</title><meta property="og:type" content="website"><meta property="og:title" content="I scored ${s}/100 — ${r} — in THE GLITCH MASK"><meta property="og:description" content="AI-generated · fictional. Can you spot the deepfake scam?"><meta property="og:image" content="https://oscar5858-sudo.github.io/the-glitch-mask/assets/og-${p}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="https://oscar5858-sudo.github.io/the-glitch-mask/share/score-${p}.html"><meta name="twitter:image" content="https://oscar5858-sudo.github.io/the-glitch-mask/assets/og-${p}.png"><meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url=../index.html"><script>location.replace('../index.html');<\/script></head><body style="background:#041022;color:#00f0c8;font-family:system-ui;text-align:center;padding:40px"><p>AI-generated · fictional</p><p>Score ${s}/100 — ${r}</p><a style="color:#00f0c8" href="../index.html">Play THE GLITCH MASK</a></body></html>`;fs.writeFileSync(path.join(ROOT,'share',`score-${p}.html`),html)}
console.log('Generated English-only score share pages.');
