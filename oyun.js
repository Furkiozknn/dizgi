/* Dizgi — gorunum, ses ve girdi. Mantik mantik.js icinde (DIZGI). */
(function () {
'use strict';
const D = window.DIZGI;
let W = D.W, H = D.H, P = D.PLAYER, ALAN = D.ALAN;   // oyun alanı: masaüstünde 1280x720, parmakla oynanırken ekrana göre (alanKur)

// ------------------------------------------------------------------ palet (tek yer)
// Sanat yonu: risograf baski — krem kagit, iki floresan murekkep (pembe + lacivert), hafif baski kaymasi,
// yarim ton gölgeler, ince kagit greni.
const PAL = {
  kagit: '#f3ead8', kagitKoyu: '#e3d5b8', kart: '#fffaf0',
  murekkep: '#1f2140', lacivert: '#3056a8', pembe: '#ff4f7b', sari: '#f5b330', turkuaz: '#0f8a82',
  pembeYazi: '#d62e5a',   // pembe yazi: kagit uzerinde en az 4:1 kontrast
  soluk: '#6b634f',
};
const FONT = '"Trebuchet MS", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
const TITLE_FONT = '"Arial Black", "Segoe UI Black", "Trebuchet MS", Arial, sans-serif';
// küçük pencerede (ör. 640x360) küçük yazılar en az ~11 ekran pikseli olacak kadar büyür; 1280x720'de değişmez
function font(px, w) { if (px < 24) px = Math.round(Math.max(px, Math.min(px * 1.6, 11 / scale))); return `${w || 'bold'} ${px}px ${FONT}`; }

// ------------------------------------------------------------------ kurulum
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const params = new URLSearchParams(location.search);
let scale = 1, dpr = 1, offX = 0, offY = 0;
// Parmakla oynanırken (tam): tuval bütün pencere, oyun alanı üst şerit ile ekran klavyesinin arası. EW, EH, UST, KL ekran pikseli.
const KABA = matchMedia('(pointer: coarse)').matches, kis = (v, a, b) => Math.max(a, Math.min(b, v));
let tam = false, EW = 0, EH = 0, UB = 1, UST = 0, KL = 0, pay = { u: 0, s: 0, a: 0, l: 0 }, sonDok = false;
const payOlc = document.createElement('div'); payOlc.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(payOlc);
function tamBoyut() {
  EW = window.innerWidth; EH = window.innerHeight; UB = kis(Math.min(EW, EH) / 560, 1, 1.4);
  const c = getComputedStyle(payOlc), p = k => parseFloat(c[k]) || 0; pay = { u: p('paddingTop'), s: p('paddingRight'), a: p('paddingBottom'), l: p('paddingLeft') };
  UST = pay.u + Math.round((EW > EH ? 50 : 54) * UB); KL = klavyeBoy();
  const ph = EH - KL - UST, pw = EW - pay.l - pay.s, yatik = EW > EH;
  scale = kis(Math.min(pw, ph * 1.6) / 490, 0.7, 1.15);
  cv.style.left = cv.style.top = '0px'; cv.style.width = EW + 'px'; cv.style.height = EH + 'px';
  if (cv.width !== Math.round(EW * dpr) || cv.height !== Math.round(EH * dpr)) { cv.width = Math.round(EW * dpr); cv.height = Math.round(EH * dpr); }
  const w = Math.round(pw / scale), h = Math.round(ph / scale), y = h - 50;
  alanKur({ w, h, x: Math.round(w / 2), y, hiz: (y - 40) / (D.ALAN.y - 40), patron: yatik && h < 420 ? 48 : 92, sinir: y - (w < 700 ? 134 : 96), yarim: w < 700 ? 82 : 62, dar: true });
  klavyeKur();
}
function alanKur(a) {
  if (a.w !== ALAN.w || a.h !== ALAN.h) {
    ALAN = a; W = a.w; H = a.h; P = { x: a.x, y: a.y };
    const e = STAINS; STAINS = makeCanvas(W, H); sctx = STAINS.getContext('2d'); sctx.drawImage(e, 0, 0, W, H);
    shots.length = parts.length = rings.length = bolts.length = labels.length = 0;
  }
  if (app.game && app.game.alanKur) app.game.alanKur(ALAN);
  kagitKur();
}
function resize() {
  if (Sahne.acik) return sahneBoyut();
  dpr = Math.min(window.devicePixelRatio || 1, 2); sonDok = Ortak.dok; tam = KABA || sonDok;
  if (tam) return tamBoyut();
  KL = 0; klavyeKur(); alanKur(D.ALAN);
  const vv = window.visualViewport;   // ekran klavyesi açıkken kalan alan
  const sw = window.innerWidth, sh = Math.min(window.innerHeight, vv ? vv.height * vv.scale : 1e9);
  scale = Math.min(sw / W, sh / H);
  const cw = Math.round(W * scale), ch = Math.round(H * scale);
  offX = Math.floor((sw - cw) / 2); offY = Math.floor((sh - ch) / 2);
  cv.style.left = offX + 'px'; cv.style.top = offY + 'px';
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
}
window.addEventListener('resize', resize);
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (!tam) resize(); });

// ------------------------------------------------------------------ kayit
const SAVE_KEY = 'dizgi_v1';
let save = { best: {}, daily: {}, liste: '', listeAcik: false, settings: { ses: true, muzik: true, sarsinti: true, ascii: false, rahat: false } };
try {
  const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  if (s && typeof s === 'object') {
    save.best = s.best && typeof s.best === 'object' ? s.best : {};
    save.daily = s.daily && typeof s.daily === 'object' ? s.daily : {};
    Object.assign(save.settings, s.settings || {});
    save.liste = typeof s.liste === 'string' ? s.liste : ''; save.listeAcik = !!s.listeAcik;
    for (const k of ['murekkep', 'basilan', 'altin', 'seferBitti']) if (Number.isFinite(s[k])) save[k] = s[k];
    save.market = s.market;
  }
} catch (e) { /* bozuk kayit: varsayilanla devam */ }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
let gorunumAdi = '|';   // takılı mürekkep ve kâğıt
const DEV = params.has('demo') || params.has('sahne');

// ------------------------------------------------------------------ dokular (bir kez uretilir)
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function grainTile() {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  const img = g.createImageData(256, 256), r = D.rng(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r();
    const dark = v < 0.5;
    img.data[i] = dark ? 60 : 255; img.data[i + 1] = dark ? 50 : 250; img.data[i + 2] = dark ? 40 : 235;
    img.data[i + 3] = Math.floor(Math.abs(v - 0.5) * 2 * 22);
  }
  g.putImageData(img, 0, 0);
  return c;
}
function dotTile(color, size, rad) {
  const c = makeCanvas(size, size), g = c.getContext('2d');
  g.fillStyle = color;
  g.beginPath(); g.arc(size / 2, size / 2, rad, 0, 6.283); g.fill();
  return c;
}
let GRAIN = grainTile();
let DOT_BLUE, DOT_PINK, DOT_BLUE_FINE;
function noktaKur() {
  DOT_BLUE = ctx.createPattern(dotTile(PAL.lacivert, 6, 1.7), 'repeat');
  DOT_PINK = ctx.createPattern(dotTile(PAL.pembe, 6, 1.6), 'repeat');
  DOT_BLUE_FINE = ctx.createPattern(dotTile(PAL.lacivert, 5, 1.0), 'repeat');
}
noktaKur();
let kagitUst = '#f6eedd', kagitAlt = '#ece0c7', kagitRgb = '243,234,216', topAdi = '';   // marketten takılan kâğıt ve uç

function paperLayer(W, H) {
  const c = makeCanvas(W, H), g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, kagitUst); grd.addColorStop(1, kagitAlt);
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  // buyuk baski lekeleri (derinlik): yarim ton daireler, kayik iki renk
  g.globalAlpha = 0.10;
  g.fillStyle = DOT_PINK; g.beginPath(); g.arc(W - 150, 120, 190, 0, 6.283); g.fill();
  g.fillStyle = DOT_BLUE; g.beginPath(); g.arc(W - 162, 132, 190, 0, 6.283); g.fill();
  g.fillStyle = DOT_BLUE; g.beginPath(); g.arc(90, H - 80, 230, 0, 6.283); g.fill();
  g.globalAlpha = 0.07;
  g.fillStyle = PAL.pembe; g.fillRect(-40, 300, 220, 26);
  g.fillStyle = PAL.lacivert; g.fillRect(W - 180, H - 200, 240, 18);
  g.globalAlpha = 1;
  // kagit greni
  for (let y = 0; y < H; y += 256) for (let x = 0; x < W; x += 256) g.drawImage(GRAIN, x, y);
  // kenar golgesi (vinyet)
  const v = g.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 820);
  v.addColorStop(0, 'rgba(80,60,30,0)'); v.addColorStop(1, 'rgba(80,60,30,0.16)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}
// kâğıt: masaüstünde ve sahnede oyun alanı kadar, parmakla oynanırken bütün pencere kadar; ölçü ya da renk değişince yeniden çizilir
let PAPER = null, kagitAdi = '';
function kagitKur() {
  const t = tam && !Sahne.acik, w = t ? EW : W, h = t ? EH : H, ad = [w, h, gorunumAdi].join(); if (ad === kagitAdi) return;
  kagitAdi = ad; PAPER = paperLayer(w, h);
}
// ekran kartı bağlantısı kopunca (telefonda oyun arkada beklerken olabilir) önceden çizilmiş dokular silinir: yeniden çiz
cv.addEventListener('contextrestored', () => setTimeout(() => { GRAIN = grainTile(); kagitAdi = ''; noktaKur(); kagitKur(); }));
let STAINS = makeCanvas(W, H), sctx = STAINS.getContext('2d');
let stainFade = 0;

// ------------------------------------------------------------------ ses (WebAudio, tamami uretilir)
const Audio = (() => {
  const durum = () => ac ? ac.state : 'yok';
  let ac = null, master, sfx, mus, noiseBuf, trk = null, trkG = null;
  let nextBeat = 0, beat = 0, playing = false;
  const BASS = [0, 0, 3, 5, 7, 5, 3, -2];
  const askida = () => { if (ac && !document.hidden) (save.settings.ses || save.settings.muzik ? ac.resume() : ac.suspend()).catch(() => { }); };   // ses ve müzik kapalıyken başka uygulamanın müziği sürer
  function init() {
    if (ac) { if (ac.state === 'suspended') askida(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = new C();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master = ac.createGain(); master.gain.value = 0.8;
    sfx = ac.createGain(); mus = ac.createGain(); mus.gain.value = 0.32;
    sfx.connect(master); mus.connect(master); master.connect(comp); comp.connect(Ortak.ses(ac));
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    apply(); askida();
    // daktilo, satır zili, baskı makinesi ve kâğıt kayıtları (bkz. ses/KAYNAK.txt); açılamazsa üretilen sesler çalar
    for (const k of ['tus1', 'tus2', 'tus3', 'tus4', 'tus5', 'tus6', 'zil', 'baski1', 'baski2', 'yirtik', 'dalga']) fetch('ses/' + k + '.ogg').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { kayit[k] = b; }).catch(() => { });
    // müzik: Abstraction (CC0), bkz. muzik/KAYNAK.txt; dosya açılamazsa eski üretilen döngü çalar
    fetch('muzik/matbaa.ogg').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => {
      trkG = ac.createGain(); trkG.gain.value = 0.7; trkG.connect(mus);
      trk = ac.createBufferSource(); trk.buffer = b; trk.loop = true; trk.connect(trkG); trk.start(); window.__muzik = b.duration;
    }).catch(() => { });
  }
  function apply() {
    if (!ac) return;
    sfx.gain.value = save.settings.ses ? 1 : 0;
    mus.gain.value = save.settings.muzik ? 0.32 : 0; askida();
  }
  function env(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  const sessiz = () => !save.settings.ses && !save.settings.muzik;   // ses askıdayken efektler birikmesin
  function noise(t, dur, freq, q, peak, type, out) {
    if (sessiz()) return null;
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); env(g, t, 0.001, peak, dur);
    s.connect(f); f.connect(g); g.connect(out || sfx);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
    return f;
  }
  function tone(t, type, f0, f1, dur, peak, out) {
    if (sessiz()) return;
    const o = ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
    const g = ac.createGain(); env(g, t, 0.003, peak, dur);
    o.connect(g); g.connect(out || sfx);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const kayit = {}; let sonTik = 0;
  function kayitCal(ad, t, v, hiz) {
    const b = kayit[ad]; if (!b) return false; if (sessiz()) return true;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = hiz; g.gain.value = v;
    s.connect(g); g.connect(sfx); s.start(t); return true;
  }
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
  function semis(n) { return Math.pow(2, n / 12); }
  return { durum,
    init, apply,
    get ready() { return !!ac; },
    key(i, combo) {           // her tusta net bir tik
      if (!ac) return; const t = ac.currentTime;
      sonTik = (sonTik + 1 + (Math.random() * 5 | 0)) % 6;   // aynı tuş art arda gelmez
      if (!kayitCal('tus' + (sonTik + 1), t, 0.6, 0.95 + Math.random() * 0.2)) {
        noise(t, 0.028, 3600 + Math.random() * 600, 1.4, 0.55);
        noise(t, 0.012, 9000, 0.8, 0.18, 'highpass');
      }
      tone(t, 'sine', 1500 * semis(Math.min(i, 12) * 0.5) * (1 + Math.min(combo, 60) / 400), 1400, 0.025, 0.06);
    },
    miss() {
      if (!ac) return; const t = ac.currentTime;
      tone(t, 'square', 150, 95, 0.09, 0.05);
      noise(t, 0.05, 400, 1, 0.12, 'lowpass');
    },
    lock() { if (!ac) return; tone(ac.currentTime, 'triangle', 1200, 1800, 0.035, 0.05); },
    kill(len, combo) {
      if (!ac) return; const t = ac.currentTime;
      const k = kayitCal('baski' + (Math.random() < 0.5 ? 1 : 2), t, 0.42, 1.15 + Math.random() * 0.2);   // kelime bitince baskı iner
      const f = noise(t, 0.22, 3800, 0.7, k ? 0.2 : 0.5, 'lowpass');
      if (f) f.frequency.exponentialRampToValueAtTime(300, t + 0.2);
      tone(t, 'sine', 160, 55, 0.16, 0.45);
      const base = 523 * semis(PENTA[Math.min(7, Math.floor(combo / 8))]);
      tone(t + 0.01, 'triangle', base, base, 0.12, 0.08);
      tone(t + 0.05, 'triangle', base * 1.5, base * 1.5, 0.14, 0.06);
    },
    shield() {
      if (!ac) return; const t = ac.currentTime;
      for (const [f, a] of [[880, 0.08], [1350, 0.05], [2230, 0.03]]) tone(t, 'sine', f, f * 0.98, 0.28, a);
      noise(t, 0.06, 6000, 2, 0.2);
    },
    hurt() {
      if (!ac) return; const t = ac.currentTime;
      tone(t, 'sine', 110, 40, 0.35, 0.6);
      noise(t, 0.3, 700, 0.6, kayitCal('yirtik', t, 0.7, 0.95 + Math.random() * 0.1) ? 0.22 : 0.4, 'lowpass');
    },
    wave() {
      if (!ac) return; const t = ac.currentTime;
      kayitCal('dalga', t, 0.35, 1); kayitCal('zil', t + 0.1, 0.5, 1);
      tone(t, 'triangle', 392, 392, 0.14, 0.09); tone(t + 0.13, 'triangle', 587, 587, 0.22, 0.09);
    },
    pick() {
      if (!ac) return; const t = ac.currentTime;
      [0, 4, 7, 12].forEach((s, i) => tone(t + i * 0.06, 'triangle', 523 * semis(s), 523 * semis(s), 0.16, 0.07));
    },
    boss() {
      if (!ac) return; const t = ac.currentTime;
      tone(t, 'sine', 90, 30, 0.8, 0.7); kayitCal('baski1', t, 0.55, 0.6);
      const f = noise(t, 0.7, 5000, 0.5, 0.6, 'lowpass'); if (f) f.frequency.exponentialRampToValueAtTime(200, t + 0.7);
      [0, 4, 7, 11, 14].forEach((s, i) => tone(t + 0.1 + i * 0.07, 'triangle', 392 * semis(s), 392 * semis(s), 0.3, 0.06));
    },
    link(n) { if (!ac) return; const t = ac.currentTime; for (let i = 0; i < 2; i++) tone(t + i * 0.07, 'triangle', 392 * semis(Math.min(n, 10) * 2 + i * 5), 392 * semis(Math.min(n, 10) * 2 + i * 5), 0.18, 0.12); },
    bolt() { if (!ac) return; const t = ac.currentTime; noise(t, 0.35, 3500, 0.5, 0.5, 'highpass'); tone(t, 'sawtooth', 900, 70, 0.3, 0.2); },
    ui() { if (!ac) return; tone(ac.currentTime, 'sine', 900, 900, 0.04, 0.05); },
    music(on, combo, dt) {    // basit davul + bas dongusu; tempo seriyle artar
      if (!ac) return;
      if (trk) { trkG.gain.setTargetAtTime(on ? 1.15 : 0.55, ac.currentTime, 0.4); trk.playbackRate.setTargetAtTime(on ? 1 + Math.min(combo, 60) * 0.0012 : 1, ac.currentTime, 0.5); return; }
      playing = on;
      if (!on) { nextBeat = 0; return; }
      const bpm = 92 + Math.min(combo, 60) * 0.55;
      const step = 60 / bpm / 2;
      const now = ac.currentTime;
      if (nextBeat < now) nextBeat = now + 0.05;
      while (nextBeat < now + 0.15) {
        const t = nextBeat, b = beat % 16;
        if (b % 4 === 0) tone(t, 'sine', 120, 45, 0.14, 0.55, mus);
        if (b % 4 === 2) noise(t, 0.05, 8000, 0.6, 0.12, 'highpass', mus);
        if (b === 4 || b === 12) noise(t, 0.12, 1800, 0.8, 0.22, 'bandpass', mus);
        if (b % 2 === 0) { const n = BASS[(beat >> 1) % 8]; tone(t, 'triangle', 82.4 * semis(n), 82.4 * semis(n), step * 1.6, 0.16, mus); }
        beat++; nextBeat += step;
      }
    },
  };
})();

// ------------------------------------------------------------------ uygulama durumu
const app = {
  screen: 'menu',         // menu | ayar | oyun | son | duello_ara | duello_son
  game: null,
  mode: 'sefer',
  seed: 1,
  dateStr: '',
  menuTyped: '',
  menuSel: 0,
  paused: false,
  sayim: 0,               // duraklatmadan dönerken 3-2-1
  shake: 0,
  flash: 0,
  banner: null,           // {title, sub, t}
  toast: null,
  duel: null,             // {seed, results:[], turn}
  endInfo: null,
  t: 0,
  fpsAcc: [], fps: 0,
};
// gorunum durumu (mantiktan bagimsiz)
const views = new Map();    // hedef id -> {pop:[], shake, appear}
const parts = [];           // parcaciklar
const shots = [];           // murekkep mermileri
const rings = [];
const bolts = [], labels = [];   // zincir çizgileri ve yazıları
let turret = { ang: -Math.PI / 2, recoil: 0 };

function todayStr(d) { return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; }

function newGame(mode, seed, from) {
  app.mode = mode;
  app.seed = seed;
  app.screen = 'oyun'; if (tam) resize();
  app.game = new D.Game({ mode, seed, dil: Ortak.en ? 'en' : 'tr', ascii: save.settings.ascii, liste: kendiListe() || paketListe(), ek: donanim(mode), alan: tam ? ALAN : undefined, dokun: tam && Ortak.dok, relaxed: (save.settings.rahat || mode === 'esli') && mode !== 'gunluk' && mode !== 'duello' });
  app.kazanc = { m: 0, a: 0, tm: 0, ta: 0 };
  app.coop = { hit: [0, 0], miss: [0, 0] };   // eşli mod: sol / sağ yarı katkısı
  if (mode === 'esli') toast('Sol yarı 1. oyuncu, sağ yarı 2. oyuncu: her kelimeyi birlikte yazın.', 4.5);
  app.screen = 'oyun';
  app.paused = false; app.sayim = 0; app.eskiRekor = save.best[rekorAdi(mode)] || 0; app.toast = null;
  views.clear(); parts.length = 0; shots.length = 0; rings.length = 0;
  sctx.clearRect(0, 0, W, H);
  app.game.start(from);
  handleEvents();
}

// kendi kelime listesi: Ayarlar › liste
let listeMetni = null, listeSozleri = [];   // menü her karede sorar; metin değişmedikçe yeniden okunmaz
function kendiListe() { if (save.listeAcik && save.liste !== listeMetni) { listeMetni = save.liste; listeSozleri = D.listeOku(listeMetni); } const l = save.listeAcik ? listeSozleri : []; return l.length >= D.LISTE_EN_AZ ? l : null; }
const rekorAdi = mode => mode !== 'gunluk' && kendiListe() ? mode + '_liste' : mode;   // kendi listenin rekoru ayrı tutulur
const listeEl = document.getElementById('liste'), listeYazi = document.getElementById('listeYazi');
let listeAcikMi = false;
function listeSay() {
  const l = D.listeOku(listeYazi.value), az = l.length < D.LISTE_EN_AZ;
  document.getElementById('listeSayi').textContent = Ortak.T(az ? `${l.length} kelime · en az ${D.LISTE_EN_AZ} gerekli` : `${l.length} kelime hazır`);
  document.getElementById('listeTamam').disabled = az;
}
function listeAc() { listeAcikMi = true; listeEl.style.display = 'flex'; listeYazi.value = save.liste; document.getElementById('listeKapat').style.display = kendiListe() ? '' : 'none'; listeSay(); listeYazi.focus(); }
function listeBitir(kaydet) {
  if (kaydet === true) { save.liste = D.listeOku(listeYazi.value).join(' '); save.listeAcik = true; }
  if (kaydet === false) save.listeAcik = false;
  persist(); listeAcikMi = false; listeEl.style.display = 'none'; Audio.ui(); focusInput();
}
listeYazi.addEventListener('input', listeSay);
document.getElementById('listeTamam').addEventListener('click', () => listeBitir(true));
document.getElementById('listeKapat').addEventListener('click', () => listeBitir(false));
document.getElementById('listeVazgec').addEventListener('click', () => listeBitir());
document.getElementById('listeDosya').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (f) { listeYazi.value = (await f.slice(0, 200000).text()); listeSay(); } });

function startMode(mode) {
  Audio.ui();
  if (mode === 'gunluk') {
    const d = new Date();
    app.dateStr = todayStr(d);
    newGame('gunluk', D.dailySeed(d));
  } else if (mode === 'duello') {
    app.duel = { seed: (Math.random() * 1e9) >>> 0, results: [], turn: 0 };
    app.screen = 'duello_ara';
  } else if (mode === 'market') {
    app.menuTyped = ''; Market.ac();
  } else if (mode === 'ayar') {
    app.screen = 'ayar'; app.menuSel = 0; app.menuTyped = '';
  } else if (mode === 'hikaye') {
    girisSahnesi(() => { });
  } else {
    const basla = () => newGame(mode, (Math.random() * 1e9) >>> 0);
    if (!DEV && mode !== 'esli' && Sahne.ilk('dizgi', 'giris')) girisSahnesi(basla); else basla();
  }
}

// ------------------------------------------------------------------ menuler (yazarak secilir)
const MENU = [
  { id: 'sefer', word: 'oyna', en: 'play', es: ['sefer', 'campaign'], desc: 'Sefer: 10 dalga, sonunda patron' },   // es: bu adlar yazılınca da başlar
  { id: 'sonsuz', word: 'sonsuz', en: 'endless', desc: 'dalgalar bitmez, hız artar' },
  { id: 'gunluk', word: 'günlük', en: 'daily', desc: 'herkese aynı kelimeler' },
  { id: 'duello', word: 'düello', en: 'duel', desc: 'iki kişi sırayla, aynı dalgalar' },
  { id: 'esli', word: 'eşli', en: 'coop', desc: 'iki kişi tek klavye: sol yarı + sağ yarı' },
  { id: 'market', word: 'market', en: 'shop', desc: '' },
  { id: 'ayar', word: 'ayarlar', en: 'settings', desc: 'ses, müzik, karaktersiz kelimeler' },
  { id: 'hikaye', word: 'hikâye', en: 'story', desc: 'açılış sahnesini yeniden izle' },
];
const SETTINGS = [
  { id: 'ses', word: 'ses', en: 'sound', label: 'Ses efektleri' },
  { id: 'muzik', word: 'müzik', en: 'music', label: 'Müzik' },
  { id: 'sarsinti', word: 'sarsıntı', en: 'shake', label: 'Ekran sarsıntısı' },
  { id: 'ascii', word: 'karaktersiz', en: 'plain', label: 'Türkçe karaktersiz kelimeler' },
  { id: 'rahat', word: 'rahat', en: 'relaxed', label: 'Rahat tempo (yavaş kelimeler)' },
  { id: 'liste', word: 'liste', en: 'list', label: 'Kendi kelimelerin' },
  { id: 'geri', word: 'geri', en: 'back', label: 'Ana menüye dön' },
];
const duzle = s => D.fold(s).replace(/â/g, 'a');
const soz = it => Ortak.en ? it.en : it.word;     // menüler yazarak seçildiği için kelime de dile göre değişir
const ayarlar = () => Ortak.en ? SETTINGS.filter(s => s.id !== 'ascii') : SETTINGS;
const adlari = it => [soz(it), ...(it.es || [])].map(duzle);
function menuWord(it) { return save.settings.ascii ? D.fold(soz(it)) : soz(it); }
function menuMatch(items, ch) {   // ortak "yazarak sec" mantigi; tamamlanan ogeyi doner
  const want = app.menuTyped + duzle(D.trLower(ch));    // menude her iki yazim da gecerli
  const ok = items.filter(it => adlari(it).some(a => a.startsWith(want)));
  if (!ok.length) { app.menuTyped = ''; Audio.miss(); return null; }
  app.menuTyped = want;
  Audio.key(want.length, 0);
  const full = ok.find(it => adlari(it).includes(want));
  if (full) { app.menuTyped = ''; return full; }
  if (ok.length === 1) app.menuSel = items.indexOf(ok[0]);
  return null;
}
function toggleSetting(id) {
  if (id === 'geri') { app.screen = 'menu'; app.menuSel = 0; Audio.ui(); return; }
  if (id === 'liste') { listeAc(); return; }
  save.settings[id] = !save.settings[id];
  persist(); Audio.apply(); Audio.ui();
}

// ------------------------------------------------------------------ girdi
function keyChar(e) {
  if (e.isComposing || e.key === 'Dead' || e.key === 'Unidentified') return null;
  if (e.ctrlKey || e.metaKey || (e.altKey && !e.getModifierState('AltGraph'))) return null;
  return e.key.length === 1 ? e.key : null;
}
// Girdi iki yoldan gelir: tus olayi (fiziksel klavye) ve gizli kutuya metin girisi (sanal klavye, IME,
// bazi otomasyon araclari). Tus olayinda islenen karakter kutuya dusmesin diye engellenir.
const inputBox = document.getElementById('giris');
function focusInput() { if (tam || listeAcikMi || Market.acik) return;   // parmakla oynanırken sistem klavyesi hiç açılmaz, oyunun kendi klavyesi var
  try { inputBox.focus({ preventScroll: true }); } catch (e) { inputBox.focus(); } }
// Ekran klavyesi kutudaki metni kendi belleğinde de tutar: her harfte kutuyu boşaltmak hızlı yazarken harf yutuyordu.
// Kutu dolu kalır, yalnız yeni eklenen harfler işlenir; yazmaya ara verilince boşaltılır.
let kutuSon = '', kutuBos = 0;
inputBox.addEventListener('input', () => {
  if (Sahne.acik || Market.acik || performance.now() - sahneBitti < 300) { kutuSon = inputBox.value; return; }   // sahneyi geçen harf oyuna yazılmaz
  const y = inputBox.value; let i = 0;
  while (i < kutuSon.length && i < y.length && y[i] === kutuSon[i]) i++;
  kutuSon = y;
  clearTimeout(kutuBos); kutuBos = setTimeout(() => { inputBox.value = kutuSon = ''; }, y.length > 400 ? 300 : 4000);
  for (const c of y.slice(i)) if (c !== '\n') routeKey({ key: c, shiftKey: false, getModifierState: () => false, preventDefault() {} }, c);
});
window.addEventListener('keydown', e => {
  if (Sahne.acik || Market.acik) return;   // Android geri tuşu pencereye yollanır, sahneden önce buraya düşer
  if (tutulu && e.repeat) { e.preventDefault(); return; }
  tutulu = false;
  if (listeAcikMi) { if (e.key === 'Escape') listeBitir(); return; }
  if (e.isComposing || e.keyCode === 229) return;   // IME: metin 'input' ile gelecek
  const ch = keyChar(e);
  if (ch || e.key === ' ' || e.key === 'Backspace' || e.key === "'" || e.key === '/' || e.key === 'Tab') e.preventDefault();
  routeKey(e, ch);
});
function routeKey(e, ch) {
  Audio.init();
  const k = e.key;
  if (app.screen === 'oyun') return gameKey(e, ch);
  if (app.screen === 'menu') {
    if (k === 'ArrowDown') { app.menuSel = (app.menuSel + 1) % MENU.length; Audio.ui(); return; }
    if (k === 'ArrowUp') { app.menuSel = (app.menuSel + MENU.length - 1) % MENU.length; Audio.ui(); return; }
    if (k === 'Enter') { startMode(MENU[app.menuSel].id); return; }
    if (k === 'Backspace') { app.menuTyped = ''; return; }
    if (ch && ch !== ' ') { const it = menuMatch(MENU, ch); if (it) startMode(it.id); }
    return;
  }
  if (app.screen === 'ayar') {
    if (k === 'Escape') { app.screen = 'menu'; return; }
    if (k === 'ArrowDown') { app.menuSel = (app.menuSel + 1) % ayarlar().length; return; }
    if (k === 'ArrowUp') { app.menuSel = (app.menuSel + ayarlar().length - 1) % ayarlar().length; return; }
    if (k === 'Enter') { toggleSetting(ayarlar()[app.menuSel].id); return; }
    if (ch && ch !== ' ') { const it = menuMatch(ayarlar(), ch); if (it) toggleSetting(it.id); }
    return;
  }
  if (app.screen === 'duello_ara') {
    if (k === ' ' || k === 'Enter') { newGame('duello', app.duel.seed); Audio.ui(); }
    if (k === 'Escape') app.screen = 'menu';
    return;
  }
  if (app.screen === 'son' || app.screen === 'duello_son') {
    if (app.t - (app.endInfo ? app.endInfo.at : 0) < 0.8) return;   // yanlislikla gecmeyi onle
    if (k === 'Enter' || k === ' ') { replay(); return; }
    if (k === 'Escape') { app.screen = 'menu'; Audio.ui(); return; }
    if (ch && ch !== ' ') {
      const items = endItems();
      const it = menuMatch(items, ch);
      if (it) endAction(it.id);
    }
  }
}

function gameKey(e, ch) {
  const g = app.game, k = e.key;
  if (k === 'Escape') { if (app.paused) surdur(); else app.paused = true; app.menuTyped = ''; Audio.ui(); return; }
  if (app.paused) {
    if (ch && ch !== ' ') { const it = menuMatch([{ id: 'menu', word: 'menü', en: 'menu' }, { id: 'devam', word: 'devam', en: 'resume' }], ch); if (it) { if (it.id === 'menu') anaMenu(); else surdur(); } }
    return;
  }
  if (app.sayim > 0) return;
  if (k === 'Backspace') { g.unlock(); return; }
  if (k === 'Enter') { g.rocket(); return; }
  if (k === 'Tab') { if (g.kumSaati()) handleEvents(); return; }
  if (!ch) return;
  let alt = null;
  if (ch === 'I' && !e.shiftKey && e.getModifierState && e.getModifierState('CapsLock')) alt = 'i';
  g.duz = Ortak.dok;   // ekran klavyesinde i ile ı, u ile ü yan yana ve küçük: düz harf de geçer
  const c0 = g.correct, w0 = g.wrong;
  g.key(ch, alt);
  if (app.mode === 'esli' && app.coop) {
    const side = D.keySide(e.code, ch);
    app.coop.hit[side] += g.correct - c0;
    app.coop.miss[side] += g.wrong - w0;
  }
  handleEvents();
}

function surdur() { app.paused = false; const g = app.game; if (g && g.state === 'wave') app.sayim = 1.5; }   // kelimeler 3-2-1 sayılınca yürür
function anaMenu() { yaridaYaz(); app.screen = 'menu'; app.paused = false; app.sayim = 0; app.menuTyped = ''; }
function duraklat() { if (app.screen === 'oyun' && app.game && app.game.state === 'wave' && !app.paused) { app.paused = true; app.menuTyped = ''; } }

// fare: menude tiklama
cv.addEventListener('pointerdown', e => {
  Audio.init();
  focusInput();
  e.preventDefault();
  const r = cv.getBoundingClientRect();
  const x = tam ? e.clientX : (e.clientX - r.left) / r.width * W, y = tam ? e.clientY : (e.clientY - r.top) / r.height * H;
  for (const b of hitboxes) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; }
  }
});
let hitboxes = [];

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { duraklat(); yaridaYaz(); }
});
window.addEventListener('pagehide', yaridaYaz);
window.addEventListener('blur', () => { if (tam) duraklat(); });
let yanliMi = window.innerWidth > window.innerHeight;
window.addEventListener('resize', () => { const y = window.innerWidth > window.innerHeight; if (y !== yanliMi) { yanliMi = y; if (tam) duraklat(); } });

// ------------------------------------------------------------------ olaylar -> efekt
function viewOf(id) {
  let v = views.get(id);
  if (!v) { v = { pop: [], shake: 0, appear: 0, flash: 0 }; views.set(id, v); }
  return v;
}
function handleEvents() {
  const g = app.game;
  for (const e of g.drain()) {
    switch (e.t) {
      case 'hit': {
        const v = viewOf(e.id); v.pop[e.i] = 1;
        const t = g.targets.find(x => x.id === e.id);
        Audio.key(e.i, g.combo);
        fireShot(t ? letterPos(t, e.i) : { x: e.x, y: e.y });
        break;
      }
      case 'miss':
        Audio.miss();
        if (e.id) viewOf(e.id).shake = 1;
        app.flash = 0.12;
        break;
      case 'lock': Audio.lock(); break;
      case 'kill': if (app.kazanc) { app.kazanc.m += e.text.length >= 8 ? 2 : 1; if (e.kind === 'patron' && !kendiListe()) app.kazanc.a += 2; } explode(e); if (e.kind === 'patron') patronMetni = e.text; break;
      case 'shield':
        Audio.shield();
        ringAt(e.x, e.y, PAL.turkuaz, 70);
        burst(e.x, e.y, 10, [PAL.turkuaz, PAL.lacivert], 220);
        break;
      case 'hurt':
        Audio.hurt();
        bigSplat(e.x, e.y, PAL.lacivert);
        if (save.settings.sarsinti) app.shake = 14;
        app.flash = 0.3;
        break;
      case 'wave': {
        Audio.wave();
        const mw = g.maxWave === Infinity ? '' : ' / ' + g.maxWave;
        const afis = app.banner = { title: e.boss ? 'Patron' : `Dalga ${e.n}${mw}`, sub: e.intro, t: 0 };
        const sahne = e.n === 5 ? 'ters' : e.n === 10 ? 'patron' : '';
        if (sahne && tekKisi() && Sahne.ilk('dizgi', sahne)) sahneSira = () => (sahne === 'ters' ? tersSahnesi : patronSahnesi)(() => { afis.t = 0; app.banner = afis; });
        break;
      }
      case 'clean': if (g.wave >= 3 && !kendiListe()) app.kazanc.a++; toast(`Hatasız dalga +${e.bonus}`); break;
      case 'link': Audio.link(e.n); if (e.from) bolts.push({ a: e.from, b: { x: e.x, y: e.y }, c: PAL.turkuaz, life: 0, w: 4 }); labels.push({ s: `zincir ×${e.n}  +${e.bonus}`, x: e.x, y: e.y - 34, life: 0 }); break;
      case 'bolt': Audio.bolt(); bolts.push({ a: e.from, b: { x: e.x, y: e.y }, c: PAL.sari, life: 0, w: 7, zig: true }); if (save.settings.sarsinti) app.shake = Math.max(app.shake, 8); break;
      case 'forgive': toast('Kalkan seriyi korudu'); break;
      case 'foldhint': if (!klavyeAcik()) toast('Klavyende ç ğ ı ö ş ü yok mu? Ayarlar › karaktersiz', 4.5); break;
      case 'upgrade': Audio.pick(); break;
      case 'choicehit': Audio.key(2, 0); break;
      case 'break': app.kazanc.m += 3; kazancYaz(); break;
      case 'ekroket': Market.kullan('roket', true); break;
      case 'kum': Market.kullan('kum', true); Audio.shield(); ringAt(P.x, P.y - 200, PAL.turkuaz, 620); toast('Kum saati: kelimeler durdu', 2.4); break;
      case 'yedek': Market.kullan('yedek', true); Audio.boss(); ringAt(e.x, e.y, PAL.sari, 500); sctx.clearRect(0, 0, W, H); app.flash = 0.2; toast('Yedek sayfa açıldı', 2.6); break;
      case 'won': app.kazanc.m += 3; if (app.mode === 'sefer' && !DEV) save.seferBitti = (save.seferBitti || 0) + 1; onEnd(); break;
      case 'over': onEnd(); break;
    }
  }
}
function toast(text, dur) { app.toast = { text, t: 0, dur: dur || 1.8 }; }

// kelime yerlesimi: hedefin ekrandaki harf konumu (mermi icin)
function chipMetrics(t) {
  const size = t.kind === 'patron' ? 30 : t.kind === 'hizli' ? 22 : 26;
  ctx.font = font(size);
  const text = t.display;
  const w = ctx.measureText(text).width;
  return { size, text, w, padX: t.kind === 'patron' ? 22 : 12, h: size + 16 };
}
function letterPos(t, i) {
  if (t.kind === 'patron' && tam && !Sahne.acik) { const h = patronDizi(t).harf[i]; return { x: t.x + h.x + h.w / 2, y: t.y + h.y }; }
  const m = chipMetrics(t);
  const disp = t.kind === 'ters' ? t.current.length - 1 - i : i;
  ctx.font = font(m.size);
  const before = ctx.measureText(m.text.slice(0, disp)).width;
  const cw = ctx.measureText(m.text[disp] || ' ').width;
  return { x: t.x - m.w / 2 + before + cw / 2, y: t.y };
}

function fireShot(to) {
  const ang = Math.atan2(to.y - P.y, to.x - P.x);
  turret.ang = ang; turret.recoil = 1;
  shots.push({ x: P.x + Math.cos(ang) * 40, y: P.y + Math.sin(ang) * 40, tx: to.x, ty: to.y, life: 0 });
}
function burst(x, y, n, colors, speed) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, s = speed * (0.3 + Math.random() * 0.7);
    parts.push({ type: 'dot', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 2 + Math.random() * 5, c: colors[i % colors.length], life: 0, max: 0.5 + Math.random() * 0.4, g: 300 });
  }
}
function ringAt(x, y, c, r) { rings.push({ x, y, c, r0: 10, r1: r, life: 0, max: 0.4 }); }
const LEKE = (typeof LEKELER === 'undefined' ? [] : LEKELER).map(d => new Path2D(d));   // lekeler.js
function stamp(x, y, c, r) {   // riso baskı lekesi: soluk düz renk, üstüne azıcık kaymış yarım ton
  const p = new Path2D(), pembe = c === PAL.pembe;
  if (LEKE.length) p.addPath(LEKE[Math.random() * LEKE.length | 0], new DOMMatrix().translate(x, y).rotate(Math.random() * 360).scale(r * (0.9 + Math.random() * 0.35) / 57));
  else p.arc(x, y, r * 0.8, 0, 6.283);
  sctx.save();
  sctx.globalAlpha = 0.14; sctx.fillStyle = pembe ? PAL.pembe : PAL.lacivert; sctx.fill(p);
  sctx.globalAlpha = 0.4; sctx.fillStyle = pembe ? DOT_PINK : DOT_BLUE; sctx.translate(3, 2); sctx.fill(p);
  sctx.restore();
}
function explode(e) {
  const g = app.game;
  const big = e.kind === 'patron';
  if (big) Audio.boss(); else Audio.kill(e.text.length, g.combo);
  // harfler: atis yonunden disari, saga sola sacilir
  const dirx = e.x - e.from.x, diry = e.y - e.from.y;
  const dl = Math.hypot(dirx, diry) || 1;
  const ux = dirx / dl, uy = diry / dl;
  const size = big ? 30 : 24;
  ctx.font = font(size);
  const w = ctx.measureText(e.text).width;
  let cx = e.x - w / 2;
  for (let i = 0; i < e.text.length; i++) {
    const ch = e.text[i];
    const cw = ctx.measureText(ch).width;
    const off = (cx + cw / 2 - e.x) / Math.max(w / 2, 1);   // -1..1: soldakiler sola, sagdakiler saga
    const sp = (big ? 380 : 300) * (0.6 + Math.random() * 0.6);
    parts.push({ type: 'char', ch, x: cx + cw / 2, y: e.y, size,
      vx: (off * 1.3 + ux * 0.6) * sp + (Math.random() - 0.5) * 80,
      vy: (uy * 0.6 - 0.7) * sp + (Math.random() - 0.5) * 80,
      rot: 0, vr: (Math.random() - 0.5) * 14 + off * 6, life: 0, max: 0.75 + Math.random() * 0.3, g: 900,
      c: i % 2 ? PAL.pembe : PAL.lacivert });
    cx += cw;
  }
  burst(e.x, e.y, big ? 40 : 14, [PAL.pembe, PAL.lacivert, PAL.sari], big ? 520 : 300);
  ringAt(e.x, e.y, PAL.pembe, big ? 260 : 90);
  stamp(e.x, e.y, Math.random() < 0.5 ? PAL.pembe : PAL.lacivert, big ? 140 : 46);
  if (big && save.settings.sarsinti) app.shake = 18;
  else if (save.settings.sarsinti && !e.chain) app.shake = Math.max(app.shake, 3);
  views.delete(e.id);
}
function bigSplat(x, y, c) {
  burst(x, y, 24, [c, PAL.murekkep], 380);
  ringAt(x, y, c, 140);
  stamp(x, y, c, 90);
}

// ------------------------------------------------------------------ bitis
function onEnd() {
  const g = app.game, st = g.stats();
  const key = rekorAdi(app.mode);
  const prevBest = app.eskiRekor;
  const isBest = st.score > prevBest && !g.resumed;
  if (!DEV) {
    if (isBest) save.best[key] = Math.max(st.score, save.best[key] || 0);
    if (app.mode === 'gunluk') {
      const dk = String(app.seed);
      if (!save.daily[dk]) save.daily[dk] = st;
    }
    persist();
  }
  kazancYaz();
  app.endInfo = { st, isBest, prevBest, at: app.t, copied: false };
  if (app.mode === 'duello') {
    app.duel.results.push(st);
    app.duel.turn += 1;
    app.screen = app.duel.turn >= 2 ? 'duello_son' : 'duello_ara';
    return;
  }
  app.screen = 'son';
  if (tekKisi() && (st.won || Sahne.ilk('dizgi', 'doldu'))) { const kalan = g.targets.filter(t => t.kind !== 'patron').map(t => t.text); sahneSira = () => kapanis(st.won, kalan, () => { app.endInfo.at = app.t; }); }
}
function endItems() {
  if (app.screen === 'duello_son') return [{ id: 'tekrar', word: 'rövanş', en: 'rematch' }, { id: 'menu', word: 'menü', en: 'menu' }];
  const items = [{ id: 'tekrar', word: 'tekrar', en: 'again' }, { id: 'menu', word: 'menü', en: 'menu' }, { id: 'market', word: 'market', en: 'shop' }];
  if (app.mode === 'gunluk') items.push({ id: 'kopyala', word: 'kopyala', en: 'copy' });
  const st = app.endInfo && app.endInfo.st;
  if (app.mode === 'sefer' && st && !st.won && st.wave >= 3) items.push({ id: 'surdur', word: 'sürdür', en: 'continue' });
  return items;
}
function endAction(id) {
  if (id === 'tekrar') replay();
  else if (id === 'menu') { app.screen = 'menu'; Audio.ui(); }
  else if (id === 'kopyala') copyShare();
  else if (id === 'market') Market.ac();
  else if (id === 'surdur') { Audio.ui(); newGame('sefer', (Math.random() * 1e9) >>> 0, app.endInfo.st.wave); }
}
function replay() {
  Audio.ui();
  if (app.screen === 'duello_son') { startMode('duello'); return; }
  startMode(app.mode);
}
function shareString() {
  const st = app.endInfo.st;
  const name = app.mode === 'gunluk' ? 'Günlük' : app.mode === 'sefer' ? 'Sefer' : app.mode === 'sonsuz' ? 'Sonsuz' : app.mode === 'esli' ? 'Eşli' : 'Düello';
  return D.shareText(name, app.mode === 'gunluk' ? app.dateStr : '', st);
}
function copyShare() {
  const text = shareString();
  const done = () => { app.endInfo.copied = true; toast('Sonuç panoya kopyalandı'); Audio.pick(); };
  const fallback = () => {
    const ta = document.getElementById('kopya');
    ta.value = text; ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('Kopyalanamadı'); }
    focusInput();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
  else fallback();
}

// ------------------------------------------------------------------ guncelleme
function update(dt) {
  app.t += dt;
  const g = app.game;
  if (app.screen === 'oyun' && g && !app.paused) {
    if (app.sayim > 0) app.sayim = Math.max(0, app.sayim - dt); else g.update(dt);
    handleEvents();
    if (demo) demo.update(dt);
  }
  const live = app.screen === 'oyun' && g && g.state === 'wave' && !app.paused;
  Audio.music(live, g ? g.combo : 0, dt);
  efektIlerle(dt);
  if (app.banner) { app.banner.t += dt; if (app.banner.t > 2.6) app.banner = null; }
  if (app.toast) { app.toast.t += dt; if (app.toast.t > app.toast.dur) app.toast = null; }
  stainFade += dt;
  if (stainFade > 0.5) {         // lekeler yavas yavas solar
    stainFade = 0;
    sctx.save(); sctx.globalCompositeOperation = 'destination-out'; sctx.globalAlpha = 0.035;
    sctx.fillRect(0, 0, W, H); sctx.restore();
  }
}
function efektIlerle(dt) {
  const g = app.game;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life += dt;
    if (p.life >= p.max) { parts.splice(i, 1); continue; }
    p.vx *= Math.pow(0.35, dt); p.vy *= Math.pow(0.35, dt);
    p.vy += p.g * dt * 0.5;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.rot !== undefined) p.rot += p.vr * dt;
  }
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.life += dt;
    const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
    const step = 2600 * dt;
    if (d <= step) { burst(s.tx, s.ty, 3, [PAL.pembe], 120); shots.splice(i, 1); continue; }
    s.x += dx / d * step; s.y += dy / d * step;
  }
  for (let i = rings.length - 1; i >= 0; i--) { rings[i].life += dt; if (rings[i].life >= rings[i].max) rings.splice(i, 1); }
  for (const v of views.values()) {
    for (let i = 0; i < v.pop.length; i++) if (v.pop[i]) v.pop[i] = Math.max(0, v.pop[i] - dt * 5);
    v.shake = Math.max(0, v.shake - dt * 5);
    v.appear = Math.min(1, v.appear + dt * 4);
  }
  turret.recoil = Math.max(0, turret.recoil - dt * 9);
  if (g && g.lock) {
    const lp = letterPos(g.lock, Math.min(g.lock.typed, g.lock.current.length - 1));
    const want = Math.atan2(lp.y - P.y, lp.x - P.x);
    turret.ang += (want - turret.ang) * Math.min(1, dt * 18);
  }
  app.shake = Math.max(0, app.shake - dt * 40);
  app.flash = Math.max(0, app.flash - dt);
}

// ------------------------------------------------------------------ cizim yardimcilari
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
  g.closePath();
}
// riso yazi: once kayik lacivert golge, sonra murekkep
function risoText(text, x, y, px, color, opts) {
  opts = opts || {};
  ctx.font = opts.font || font(px);
  ctx.textAlign = opts.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = (opts.alpha === undefined ? 1 : opts.alpha) * 0.5;
  ctx.fillStyle = opts.shadow || PAL.lacivert;
  ctx.fillText(text, x + (opts.off || 2), y + (opts.off || 2));
  ctx.globalAlpha = opts.alpha === undefined ? 1 : opts.alpha;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.globalAlpha = 1;
}
function card(x, y, w, h, opts) {
  opts = opts || {};
  ctx.save();
  ctx.globalAlpha = opts.alpha === undefined ? 1 : opts.alpha;
  ctx.fillStyle = opts.shade || DOT_BLUE;
  rr(ctx, x + 6, y + 7, w, h, 12); ctx.fill();
  ctx.fillStyle = opts.fill || PAL.kart;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.lineWidth = opts.line || 2;
  ctx.strokeStyle = opts.stroke || PAL.murekkep;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.restore();
}
function inkDrop(x, y, r, c, full) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.5);
  ctx.bezierCurveTo(x + r * 0.9, y - r * 0.4, x + r, y + r * 0.2, x + r, y + r * 0.35);
  ctx.arc(x, y + r * 0.35, r, 0, Math.PI);
  ctx.bezierCurveTo(x - r, y + r * 0.2, x - r * 0.9, y - r * 0.4, x, y - r * 1.5);
  ctx.closePath();
  if (full) { ctx.fillStyle = c; ctx.fill(); }
  ctx.lineWidth = 2; ctx.strokeStyle = c; ctx.stroke();
}

// ------------------------------------------------------------------ cizim: oyun
function drawChain(dt) {
  for (const b of bolts) {
    b.life += dt; const k = Math.max(0, 1 - b.life / 0.45), n = b.zig ? 9 : 1;
    ctx.strokeStyle = b.c; ctx.lineWidth = b.w * (0.4 + k * 0.6); ctx.globalAlpha = k; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(b.a.x, b.a.y);
    for (let i = 1; i <= n; i++) { const q = i / n, j = i < n ? (Math.random() - 0.5) * 46 : 0; ctx.lineTo(b.a.x + (b.b.x - b.a.x) * q + j, b.a.y + (b.b.y - b.a.y) * q - j); }
    ctx.stroke();
  }
  for (const l of labels) {
    l.life += dt; ctx.globalAlpha = Math.max(0, Math.min(1, (1.1 - l.life) * 3)); ctx.font = font(20); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = PAL.kagit; const x = Math.max(110, Math.min(W - 110, l.x)); ctx.strokeText(l.s, x, l.y - l.life * 40); ctx.fillStyle = PAL.turkuaz; ctx.fillText(l.s, x, l.y - l.life * 40);
  }
  ctx.globalAlpha = 1;
  for (let i = bolts.length - 1; i >= 0; i--) if (bolts[i].life > 0.45) bolts.splice(i, 1);
  for (let i = labels.length - 1; i >= 0; i--) if (labels[i].life > 1.1) labels.splice(i, 1);
}
function drawTarget(t, locked) {
  const g = app.game;
  const v = viewOf(t.id);
  const m = chipMetrics(t);
  const typedSet = t.typed;
  const w = m.w + m.padX * 2, h = m.h;
  const sx = v.shake ? Math.sin(app.t * 80) * 5 * v.shake : 0;
  const x = t.x - w / 2 + sx, y = t.y - h / 2;
  const a = v.appear;
  ctx.save();
  ctx.globalAlpha = a;
  // golge (yarim ton, kayik)
  ctx.fillStyle = t.kind === 'hizli' ? DOT_PINK : DOT_BLUE;
  rr(ctx, x + 5, y + 6, w, h, 9); ctx.fill();
  // govde
  ctx.fillStyle = PAL.kart;
  rr(ctx, x, y, w, h, 9); ctx.fill();
  if (g.link && t.shield === null && t.typed === 0 && D.fold(t.text[0]) === g.link) {   // zincire uyan kelime: turkuaz halka
    ctx.fillStyle = PAL.turkuaz; ctx.globalAlpha = a * (0.16 + 0.08 * Math.sin(app.t * 6)); rr(ctx, x, y, w, h, 9); ctx.fill(); ctx.globalAlpha = a;
    ctx.strokeStyle = PAL.turkuaz; ctx.lineWidth = 3;
    for (const s of [-7, 7]) { ctx.beginPath(); ctx.ellipse(x - 9 + s * 0.7, t.y, 7, 5, 0, 0, 6.283); ctx.stroke(); }
  }
  ctx.lineWidth = locked ? 3 : 2;
  ctx.strokeStyle = locked ? PAL.pembe : PAL.murekkep;
  if (t.kind === 'kalkan' && t.shield !== null) {
    ctx.strokeStyle = PAL.turkuaz; ctx.lineWidth = 3;
    rr(ctx, x - 6, y - 6, w + 12, h + 12, 13); ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = locked ? PAL.pembe : PAL.turkuaz;
  }
  rr(ctx, x, y, w, h, 9); ctx.stroke();
  if (t.kind === 'hizli') {        // hiz cizgileri
    ctx.strokeStyle = PAL.pembe; ctx.lineWidth = 2; ctx.globalAlpha = a * 0.6;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 10 - i * 6, y + 8 + i * 8); ctx.lineTo(x - 24 - i * 6, y + 8 + i * 8); ctx.stroke(); }
    ctx.globalAlpha = a;
  }
  if (t.kind === 'ters') {         // ters ok: sagdan sola
    ctx.strokeStyle = PAL.lacivert; ctx.lineWidth = 2;
    const ay = y + h + 7;
    ctx.beginPath(); ctx.moveTo(x + w - 10, ay); ctx.lineTo(x + 10, ay); ctx.lineTo(x + 17, ay - 5); ctx.moveTo(x + 10, ay); ctx.lineTo(x + 17, ay + 5); ctx.stroke();
  }
  // harfler
  ctx.font = font(m.size);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let cx = t.x - m.w / 2 + sx;
  const n = m.text.length;
  for (let i = 0; i < n; i++) {
    const logical = t.kind === 'ters' ? n - 1 - i : i;
    const ch = m.text[i];
    const cw = ctx.measureText(ch).width;
    const done = logical < typedSet;
    const esli = app.mode === 'esli';
    const isNext = logical === typedSet && (locked || esli);   // eşli: sıradaki harfin sahibi her kelimede görünür
    const pop = v.pop[logical] || 0;
    const yy = t.y + 1 - pop * 7;
    if (done) {
      ctx.fillStyle = PAL.pembeYazi;
      ctx.fillText(ch, cx, yy);
    } else {
      ctx.globalAlpha = a * 0.45; ctx.fillStyle = PAL.lacivert; ctx.fillText(ch, cx + 1.5, yy + 1.5);
      ctx.globalAlpha = a; ctx.fillStyle = PAL.murekkep; ctx.fillText(ch, cx, yy);
    }
    if (isNext) {
      ctx.fillStyle = esli ? sideColor(ch) : PAL.pembe;
      ctx.fillRect(cx, t.y + m.size / 2 + 2, cw, esli ? (locked ? 5 : 3) : 3);
    }
    cx += cw;
  }
  // kilit koseleri
  if (locked) {
    const pad = 9 + Math.sin(app.t * 10) * 2;
    ctx.strokeStyle = PAL.pembe; ctx.lineWidth = 3;
    const L = 10;
    for (const [qx, qy, dx, dy] of [[x - pad, y - pad, 1, 1], [x + w + pad, y - pad, -1, 1], [x - pad, y + h + pad, 1, -1], [x + w + pad, y + h + pad, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(qx, qy + dy * L); ctx.lineTo(qx, qy); ctx.lineTo(qx + dx * L, qy); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBoss(t, locked) {
  if (tam && !Sahne.acik) return patronTam(t, locked);
  const m = chipMetrics(t);
  const w = Math.max(m.w + 60, 520), h = 92;
  const x = t.x - w / 2, y = t.y - 46;
  const v = viewOf(t.id);
  ctx.save();
  ctx.globalAlpha = v.appear;
  ctx.fillStyle = DOT_PINK; rr(ctx, x + 8, y + 9, w, h, 14); ctx.fill();
  ctx.fillStyle = PAL.kart; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.fillStyle = PAL.sari; rr(ctx, x, y, w, 26, 14); ctx.fill(); ctx.fillRect(x, y + 14, w, 12);
  ctx.lineWidth = 3; ctx.strokeStyle = locked ? PAL.pembe : PAL.murekkep; rr(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.font = font(15); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAL.murekkep;
  ctx.fillText('PATRON · ATASÖZÜ', x + 16, y + 14);
  // ilerleme
  const prog = t.typed / t.current.length;
  ctx.fillStyle = 'rgba(31,33,64,0.15)'; ctx.fillRect(x + w - 176, y + 9, 160, 9);
  ctx.fillStyle = PAL.pembe; ctx.fillRect(x + w - 176, y + 9, 160 * prog, 9);
  // metin
  ctx.font = font(m.size);
  let cx = t.x - m.w / 2;
  const ty = y + 58;
  for (let i = 0; i < t.current.length; i++) {
    const ch = t.current[i];
    const cw = ctx.measureText(ch).width;
    const pop = v.pop[i] || 0;
    if (i < t.typed) { ctx.fillStyle = PAL.pembeYazi; ctx.fillText(ch, cx, ty - pop * 7); }
    else {
      ctx.globalAlpha = 0.45; ctx.fillStyle = PAL.lacivert; ctx.fillText(ch, cx + 1.5, ty + 1.5);
      ctx.globalAlpha = 1; ctx.fillStyle = PAL.murekkep; ctx.fillText(ch, cx, ty);
    }
    if (i === t.typed && locked) { ctx.fillStyle = app.mode === 'esli' ? sideColor(ch) : PAL.pembe; ctx.fillRect(cx, ty + m.size / 2 + 2, Math.max(cw, 10), app.mode === 'esli' ? 5 : 3); }
    if (ch === ' ' && i >= t.typed) { ctx.fillStyle = 'rgba(48,86,168,0.35)'; ctx.fillRect(cx + 2, ty + m.size / 2 - 2, cw - 4, 2); }
    cx += cw;
  }
  ctx.restore();
}

function drawTurret() {
  const g = app.game;
  // tehlike cizgisi (kesim cizgisi)
  ctx.save();
  ctx.strokeStyle = PAL.lacivert; ctx.globalAlpha = 0.35; ctx.lineWidth = 2; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.arc(P.x, P.y, D.HURT_DIST + 6, Math.PI, 2 * Math.PI); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  // kilit cizgisi
  if (g && g.lock) {
    const lp = letterPos(g.lock, Math.min(g.lock.typed, g.lock.current.length - 1));
    ctx.save(); ctx.strokeStyle = PAL.pembe; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5; ctx.setLineDash([3, 7]);
    ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(lp.x, lp.y + 16); ctx.stroke(); ctx.restore();
  }
  ctx.save();
  ctx.translate(P.x, P.y);
  // taban: yarim ton golge + murekkep halka
  ctx.fillStyle = DOT_BLUE; ctx.beginPath(); ctx.arc(5, 6, 34, 0, 6.283); ctx.fill();
  ctx.fillStyle = PAL.kart; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 6.283); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.murekkep; ctx.stroke();
  // namlu
  ctx.rotate(turret.ang + Math.PI / 2);
  const rec = turret.recoil * 7;
  if (topAdi) {                    // dolma kalem ucu: yarık ve göz
    ctx.fillStyle = topAdi === 'altin' ? '#e0a526' : PAL.murekkep; ctx.strokeStyle = PAL.murekkep; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, -12 + rec); ctx.lineTo(-13, -32 + rec); ctx.quadraticCurveTo(-7, -48 + rec, 0, -62 + rec); ctx.quadraticCurveTo(7, -48 + rec, 13, -32 + rec); ctx.lineTo(10, -12 + rec); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = topAdi === 'altin' ? PAL.murekkep : PAL.kart; ctx.beginPath(); ctx.moveTo(0, -58 + rec); ctx.lineTo(0, -34 + rec); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -31 + rec, 3, 0, 6.283); ctx.stroke();
    ctx.fillStyle = PAL.pembe; ctx.fillRect(-10, -16 + rec, 20, 5);
  } else {
    ctx.fillStyle = PAL.murekkep; rr(ctx, -8, -52 + rec, 16, 38, 5); ctx.fill();
    ctx.fillStyle = PAL.pembe; ctx.fillRect(-8, -52 + rec, 16, 6);
  }
  if (turret.recoil > 0.6) { ctx.fillStyle = PAL.pembe; ctx.globalAlpha = turret.recoil - 0.4; ctx.beginPath(); ctx.arc(0, -60 + rec, 10 * turret.recoil, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  // seri gostergesi: tabandaki yay
  if (g) {
    const mult = g.mult();
    const frac = (g.combo % (g.upgrades.ritim ? 10 : 15)) / (g.upgrades.ritim ? 10 : 15);
    ctx.save();
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(31,33,64,0.12)'; ctx.beginPath(); ctx.arc(P.x, P.y, 46, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    if (mult < 5) { ctx.strokeStyle = PAL.pembe; ctx.beginPath(); ctx.arc(P.x, P.y, 46, Math.PI * 0.85 - Math.PI * 0.7 * frac, Math.PI * 0.85); ctx.stroke(); }
    else { ctx.strokeStyle = PAL.sari; ctx.beginPath(); ctx.arc(P.x, P.y, 46, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
    ctx.restore();
    if (mult > 1) risoText('x' + mult, P.x + 70, P.y + 18, 26, mult >= 5 ? PAL.sari : PAL.pembeYazi, { align: 'left', off: 2 });
  }
}

function sideColor(ch) { return D.keySide('', ch) === 0 ? PAL.lacivert : PAL.pembe; }
function drawHud() {
  const g = app.game;
  // puan
  ctx.textBaseline = 'middle';
  risoText(g.score.toLocaleString('tr-TR'), 32, 40, 34, PAL.murekkep, { align: 'left', font: `900 34px ${TITLE_FONT}` });
  ctx.font = font(16); ctx.fillStyle = PAL.soluk; ctx.textAlign = 'left';
  ctx.fillText(`seri ${g.combo}  ·  en uzun ${g.bestCombo}`, 34, 72);
  if (g.link) {                    // zincir: sıradaki kelimenin baş harfi
    const L = g.en ? g.link.toUpperCase() : D.trUpper(g.link), rdy = g.targets.some(t => t !== g.boss && t.shield === null && D.fold(t.text[0]) === g.link);
    ctx.font = font(16); ctx.fillStyle = rdy ? PAL.turkuaz : PAL.soluk; ctx.fillText(`zincir ×${g.chain}  ·  sıradaki harf ${L}`, 34, 98);
  }
  // dalga ve canlar
  const mw = g.maxWave === Infinity ? '' : ' / ' + g.maxWave;
  risoText(`Dalga ${g.wave}${mw}`, W - 32, 40, 26, PAL.murekkep, { align: 'right' });
  for (let i = 0; i < Math.max(g.lives, 3); i++) {
    inkDrop(W - 44 - i * 30, 78, 9, i < g.lives ? PAL.pembe : 'rgba(31,33,64,0.25)', i < g.lives);
  }
  if (g.rockets > 0) {
    ctx.font = font(15); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'right';
    ctx.fillText(`Roket ×${g.rockets}  (Enter)`, W - 32, 108);
  }
  if (g.kum > 0 || g.donuk > 0) { ctx.font = font(15); ctx.fillStyle = PAL.turkuaz; ctx.textAlign = 'right'; ctx.fillText(g.donuk > 0 ? `Kum saati: ${Math.ceil(g.donuk)}` : 'Kum saati  (Tab)', W - 32, 132); }
  if (app.mode === 'esli' && app.coop) {   // iki yarının etiketi ve katkısı
    ctx.font = font(16); ctx.textBaseline = 'middle';
    ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'left';
    ctx.fillText(`Sol el (Q–T, A–G, Z–B): ${app.coop.hit[0]} harf`, 32, H - 40);
    ctx.fillStyle = PAL.pembeYazi; ctx.textAlign = 'right';
    ctx.fillText(`Sağ el (Y–P, H–Ş, N–Ç): ${app.coop.hit[1]} harf`, W - 32, H - 40);
  }
  // alt ipucu: ilk dalgada
  if (g.wave === 1 && g.correct < 12) {
    ctx.font = font(16); ctx.fillStyle = PAL.soluk; ctx.textBaseline = 'middle';   // topun iki yanında, üstüne binmez
    ctx.textAlign = 'right'; ctx.fillText('İlk harfi yaz, kelimeyi bitir', W / 2 - 90, H - 14);
    ctx.textAlign = 'left'; ctx.fillText('Geri: kilidi bırak  ·  Esc: duraklat', W / 2 + 90, H - 14);
  }
}

function drawBanner() {
  const b = app.banner; if (!b) return;
  const t = b.t;
  const a = t < 0.25 ? t / 0.25 : t > 2.1 ? Math.max(0, (2.6 - t) / 0.5) : 1;
  const slide = (1 - Math.min(1, t / 0.3)) * -40;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = DOT_PINK; ctx.fillRect(0, 268 + slide, W, 112);
  ctx.globalAlpha = a * 0.92; ctx.fillStyle = PAL.kart; ctx.fillRect(0, 262 + slide, W, 112);
  ctx.globalAlpha = a;
  ctx.fillStyle = PAL.murekkep; ctx.fillRect(0, 262 + slide, W, 3); ctx.fillRect(0, 371 + slide, W, 3);
  risoText(b.title, W / 2 + slide, 300 + slide, 44, PAL.murekkep, { font: `900 44px ${TITLE_FONT}`, shadow: PAL.pembe, off: 3 });
  ctx.font = font(20); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'center';
  ctx.fillText(b.sub || '', W / 2, 346 + slide);
  ctx.restore();
}

function drawBreak() {
  const g = app.game;
  ctx.save();
  ctx.fillStyle = `rgba(${kagitRgb},0.72)`; ctx.fillRect(0, 0, W, H);
  risoText(`Dalga ${g.wave} bitti`, W / 2, 128, 40, PAL.murekkep, { font: `900 40px ${TITLE_FONT}`, shadow: PAL.pembe, off: 3 });
  ctx.font = font(20); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'center';
  const st = g.stats();
  ctx.fillText(`${st.wpm} k/dk  ·  %${st.acc} isabet  ·  ${g.score.toLocaleString('tr-TR')} puan`, W / 2, 176);
  ctx.font = font(18); ctx.fillStyle = PAL.murekkep;
  ctx.fillText('Nefes al. Bir güçlendirme seç: kelimesini yaz.', W / 2, 222);
  const cw = 330, gap = 36, x0 = W / 2 - (cw * 3 + gap * 2) / 2;
  g.choices.forEach((c, i) => {
    const x = x0 + i * (cw + gap), y = 264;
    const word = g.soz(c);
    const active = g.choiceTyped && word.startsWith(g.choiceTyped);
    card(x, y, cw, 250, { stroke: active ? PAL.pembe : PAL.murekkep, line: active ? 3 : 2 });
    risoText(c.name, x + cw / 2, y + 50, 32, PAL.murekkep, { font: `900 32px ${TITLE_FONT}` });
    ctx.font = font(18); ctx.fillStyle = PAL.murekkep; ctx.textAlign = 'center';
    wrapText(c.desc, x + cw / 2, y + 100, cw - 48, 24);
    // yazilacak kelime
    ctx.font = font(30);
    const ww = ctx.measureText(word).width;
    let cx = x + cw / 2 - ww / 2;
    ctx.textAlign = 'left';
    for (let k = 0; k < word.length; k++) {
      const ch = word[k], chw = ctx.measureText(ch).width;
      const done = active && k < g.choiceTyped.length;
      ctx.fillStyle = done ? PAL.pembeYazi : PAL.lacivert;
      ctx.fillText(ch, cx, y + 200);
      cx += chw;
    }
    ctx.fillStyle = PAL.lacivert; ctx.globalAlpha = 0.3; ctx.fillRect(x + cw / 2 - ww / 2, y + 220, ww, 2); ctx.globalAlpha = 1;
    hitboxes.push({ x, y, w: cw, h: 250, fn: () => g.choose(c.id) && handleEvents() });
  });
  ctx.restore();
}

function wrapText(text, x, y, maxW, lh) {
  const words = Ortak.T(text).split(' ');
  let line = '', yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

function altEfekt() {   // efekt katmani yazinin ALTINDA: once lekeler, halkalar, noktalar
  ctx.drawImage(STAINS, 0, 0);
  for (const r of rings) {
    const k = r.life / r.max, e = 1 - Math.pow(1 - k, 3);
    ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = r.c; ctx.lineWidth = 4 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * e, 0, 6.283); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const p of parts) {
    if (p.type !== 'dot') continue;
    const k = p.life / p.max;
    ctx.globalAlpha = 1 - k; ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function mermiCiz() {
  for (const s of shots) {
    ctx.fillStyle = PAL.lacivert; ctx.beginPath(); ctx.arc(s.x + 1.5, s.y + 1.5, 4, 0, 6.283); ctx.fill();
    ctx.fillStyle = PAL.pembe; ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, 6.283); ctx.fill();
  }
}
function dunyaCiz() {
  const g = app.game;
  altEfekt();
  drawTurret();
  mermiCiz();
  // hedefler: kilitli en ustte
  const list = g.targets.slice().sort((a, b) => (a === g.lock) - (b === g.lock) || a.y - b.y);
  for (const t of list) { if (t.kind === 'patron') drawBoss(t, t === g.lock); }
  for (const t of list) { if (t.kind !== 'patron') drawTarget(t, t === g.lock); }
  drawChain(app.paused ? 0 : 1 / 60);
  ucanCiz();
}
function drawGame() {
  const g = app.game;
  dunyaCiz();
  drawHud();
  drawBanner();
  if (g.state === 'break') drawBreak();
  if (app.paused) {
    ctx.fillStyle = `rgba(${kagitRgb},0.82)`; ctx.fillRect(0, 0, W, H);
    risoText('Duraklatıldı', W / 2, 300, 48, PAL.murekkep, { font: `900 48px ${TITLE_FONT}`, shadow: PAL.pembe, off: 3 });
    ctx.font = font(22); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'center';
    ctx.fillText('Esc ya da "devam" yaz: sürdür  ·  "menü" yaz: ana menü', W / 2, 360);
    typedHint(400);
  }
  if (app.sayim > 0 && !app.paused) risoText(String(Math.ceil(app.sayim * 2)), W / 2, 330, 96, PAL.murekkep, { font: `900 96px ${TITLE_FONT}`, shadow: PAL.pembe, off: 4 });
}
function ucanCiz() {   // ucan harfler: kisa omurlu, kucuk; okunan hedeflerin ustunde ama hizla solar
  for (const p of parts) {
    if (p.type !== 'char') continue;
    const k = p.life / p.max;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - k * 1.25);
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.font = font(Math.round(p.size * (1 - k * 0.35)));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = p.c; ctx.fillText(p.ch, 0, 0);
    ctx.restore();
  }
}

function typedHint(y) {
  if (!app.menuTyped) return;
  ctx.font = font(22); ctx.fillStyle = PAL.pembeYazi; ctx.textAlign = 'center';
  ctx.fillText(app.menuTyped, W / 2, y);
}

// ------------------------------------------------------------------ cizim: menuler
function drawTitle(y, size, x = W / 2) {
  const t = 'DİZGİ';
  ctx.font = `900 ${size}px ${TITLE_FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const wob = Math.sin(app.t * 1.3) * 1.5;
  ctx.globalAlpha = 0.9; ctx.fillStyle = PAL.pembe; ctx.fillText(t, x - (5 - wob) * size / 120, y - 3 * size / 120);
  ctx.globalAlpha = 0.85; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = PAL.lacivert; ctx.fillText(t, x + (4 - wob) * size / 120, y + 4 * size / 120);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}

function menuList(items, x0, y0, labelFn, descFn, step, hh, buyukH) {   // buyukH: ilk öğe tek büyük düğme olur, altındakiler sakin durur
  items.forEach((it, i) => {
    const ana = buyukH && i === 0, y = y0 + i * (step || 66) + (buyukH && i ? buyukH + 14 - step : 0);
    const word = menuWord(it);
    const sel = i === app.menuSel;
    const typedOk = app.menuTyped && adlari(it).some(a => a.startsWith(app.menuTyped));
    const w = scale < 0.7 ? 700 : 520, h = ana ? buyukH : hh || 54, x = x0 - w / 2;   // küçük ekranda büyüyen açıklama sığsın
    if (ana) card(x, y, w, h, { fill: PAL.pembe, stroke: PAL.murekkep, line: sel || typedOk ? 4 : 2 });
    else card(x, y, w, h, { stroke: sel || typedOk ? PAL.pembe : buyukH ? SAKIN : PAL.murekkep, line: sel || typedOk ? 3 : buyukH ? 1.4 : 2, shade: sel ? DOT_PINK : buyukH ? 'transparent' : DOT_BLUE });
    ctx.font = ana ? `900 38px ${TITLE_FONT}` : font(buyukH ? 22 : 28); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    let cx = x + 24; const harf = typedOk && duzle(soz(it)).startsWith(app.menuTyped) ? app.menuTyped.length : 0;
    for (let k = 0; k < word.length; k++) {
      const ch = word[k];
      ctx.fillStyle = k < harf ? (ana ? PAL.kart : PAL.pembeYazi) : PAL.murekkep;
      ctx.fillText(ch, cx, y + h / 2 + 1);
      cx += ctx.measureText(ch).width;
    }
    ctx.font = font(ana ? 18 : buyukH ? 16 : 17, ana ? 'bold' : 'normal'); ctx.fillStyle = ana ? PAL.murekkep : PAL.lacivert; ctx.textAlign = 'right';
    ctx.fillText(descFn(it), x + w - 22, y + h / 2 + 1);
    hitboxes.push({ x, y, w, h, fn: () => labelFn(it) });
  });
}

function drawMenu() {
  drawTitle(126, 116);
  ctx.font = font(22); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'center';
  ctx.fillText('yaz · vur · dağıt', W / 2, 204);
  menuList(MENU, W / 2, 228, it => startMode(it.id), it => {
    if (it.id === 'market') return `${save.murekkep} mürekkep · ${save.altin} altın harf`;
    if (it.id === 'gunluk') { const k = String(D.dailySeed(new Date())); return save.daily[k] ? `bugün: ${save.daily[k].score.toLocaleString('tr-TR')} puan` : it.desc; }
    if (save.best[rekorAdi(it.id)]) return `${it.desc} · rekor ${save.best[rekorAdi(it.id)].toLocaleString('tr-TR')}`;
    return it.desc;
  }, 40, 34, 74);
  ctx.font = font(16, 'normal'); ctx.fillStyle = PAL.soluk; ctx.textAlign = 'center';
  ctx.fillText('Seçmek için kelimeyi yaz, oklarla gezin ya da tıkla.', W / 2, 618);
  ctx.fillText(kendiListe() ? `Kendi listen açık: ${kendiListe().length} kelime (günlük hariç)` : Ortak.en ? 'English words, any keyboard' : save.settings.ascii ? 'Türkçe karaktersiz kelimeler açık' : 'Türkçe Q klavye: ç ğ ı ö ş ü ve İ/ı ayrımı geçerli', W / 2, 642);
}

function drawSettings() {
  risoText('Ayarlar', W / 2, 120, 56, PAL.murekkep, { font: `900 56px ${TITLE_FONT}`, shadow: PAL.pembe, off: 3 });
  menuList(ayarlar(), W / 2, 186, it => toggleSetting(it.id), it => it.id === 'geri' ? it.label : it.id === 'liste' ? `${it.label}: ${kendiListe() ? kendiListe().length + ' kelime' : 'kapalı'}` : `${it.label}: ${save.settings[it.id] ? 'açık' : 'kapalı'}`, 61, 51);
  ctx.font = font(16, 'normal'); ctx.fillStyle = PAL.soluk; ctx.textAlign = 'center';
  ctx.fillText('Değiştirmek için kelimeyi yaz ya da tıkla. Esc: geri', W / 2, 622);
}

function statBlock(st, x, y, w, title, highlight) {
  card(x, y, w, 300, { stroke: highlight ? PAL.pembe : PAL.murekkep, line: highlight ? 3 : 2 });
  if (title) risoText(title, x + w / 2, y + 36, 28, PAL.murekkep, { font: `900 28px ${TITLE_FONT}` });
  const rows = [
    ['Puan', st.score.toLocaleString('tr-TR')],
    ['Hız', `${st.wpm} kelime/dk`],
    ['İsabet', `%${st.acc}`],
    ['En uzun seri', String(st.bestCombo)],
    ['Patlayan kelime', String(st.words)],
    ['Dalga', st.maxWave === Infinity ? String(st.wave) : `${st.wave} / ${st.maxWave}`],
  ];
  rows.forEach(([k, v], i) => {
    const yy = y + (title ? 84 : 46) + i * 36;
    ctx.font = font(19, 'normal'); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'left';
    ctx.fillText(k, x + 28, yy);
    ctx.font = font(22); ctx.fillStyle = i === 0 ? PAL.pembeYazi : PAL.murekkep; ctx.textAlign = 'right';
    ctx.fillText(v, x + w - 28, yy);
  });
}

function drawEnd() {
  const info = app.endInfo, st = info.st;
  const title = st.won ? (app.mode === 'sefer' || app.mode === 'gunluk' ? 'Sefer tamam!' : 'Bitti!') : 'Sayfa doldu';
  risoText(title, W / 2, 96, 56, PAL.murekkep, { font: `900 56px ${TITLE_FONT}`, shadow: PAL.pembe, off: 3 });
  ctx.font = font(20); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'center';
  const sub = info.isBest && info.prevBest > 0 && !DEV ? 'Yeni rekor!' : info.prevBest ? `Rekor: ${info.prevBest.toLocaleString('tr-TR')}` : '';
  ctx.fillText((app.mode === 'gunluk' ? `Günlük meydan okuma · ${app.dateStr}   ` : '') + sub, W / 2, 148);
  statBlock(st, W / 2 - 230, 178, 460, null, info.isBest);
  if (app.mode === 'sefer' && !st.won && st.wave >= 3) {
    ctx.font = font(16, 'normal'); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'center';
    ctx.fillText(`"sürdür" yaz: ${st.wave}. dalgadan 3 canla yeniden başla (rekora sayılmaz).`, W / 2, st.wave <= 3 && !save.settings.rahat ? 476 : 500);
  }
  if (app.game && app.game.resumed) {
    ctx.font = font(15, 'normal'); ctx.fillStyle = PAL.soluk; ctx.textAlign = 'center';
    ctx.fillText('Sürdürülen oyun: puan rekora sayılmadı.', W / 2, 168);
  }
  if (app.mode === 'esli' && app.coop) {
    const c = app.coop, pc = i => c.hit[i] + c.miss[i] ? Math.round(100 * c.hit[i] / (c.hit[i] + c.miss[i])) : 100;
    ctx.font = font(18); ctx.textAlign = 'center';
    ctx.fillStyle = PAL.lacivert; ctx.fillText(`Sol el: ${c.hit[0]} harf · %${pc(0)}`, W / 2 - 150, 500);
    ctx.fillStyle = PAL.pembeYazi; ctx.fillText(`Sağ el: ${c.hit[1]} harf · %${pc(1)}`, W / 2 + 150, 500);
  }
  if (!st.won && st.wave <= 3 && !save.settings.rahat && app.mode !== 'gunluk' && app.mode !== 'esli') {
    ctx.font = font(16, 'normal'); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'center';
    ctx.fillText('Hızlı mı geldi? Ayarlar › "rahat" yaz: kelimeler daha yavaş gelir.', W / 2, 500);
  }
  if (app.mode === 'gunluk') {
    ctx.font = font(15, 'normal'); ctx.fillStyle = PAL.soluk; ctx.textAlign = 'center';
    ctx.fillText(info.copied ? 'Sonuç panoda: arkadaşına yapıştır.' : 'Aynı kelimeler bugün herkese geliyor. Sonucunu paylaş.', W / 2, 500);
  }
  const kz = app.kazanc; if (kz && kz.tm) { ctx.font = font(18); ctx.fillStyle = PAL.pembeYazi; ctx.textAlign = 'center'; ctx.fillText(`+${kz.tm} mürekkep` + (kz.ta ? ` · +${kz.ta} altın harf` : ''), W / 2, 654); }
  endButtons(540);
}

function endButtons(y) {
  const items = endItems();
  const bw = 210, gap = 24, x0 = W / 2 - (bw * items.length + gap * (items.length - 1)) / 2;
  items.forEach((it, i) => {
    const x = x0 + i * (bw + gap);
    const typedOk = app.menuTyped && D.fold(soz(it)).startsWith(app.menuTyped);
    card(x, y, bw, 56, { stroke: typedOk ? PAL.pembe : PAL.murekkep, line: typedOk ? 3 : 2, shade: i === 0 ? DOT_PINK : DOT_BLUE });
    const word = menuWord(it);
    ctx.font = font(26); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    let cx = x + bw / 2 - ctx.measureText(word).width / 2;
    for (let k = 0; k < word.length; k++) {
      ctx.fillStyle = typedOk && k < app.menuTyped.length ? PAL.pembeYazi : PAL.murekkep;
      ctx.fillText(word[k], cx, y + 29); cx += ctx.measureText(word[k]).width;
    }
    hitboxes.push({ x, y, w: bw, h: 56, fn: () => endAction(it.id) });
  });
  ctx.font = font(15, 'normal'); ctx.fillStyle = PAL.soluk; ctx.textAlign = 'center';
  ctx.fillText('Kelimeyi yaz ya da tıkla  ·  Enter: tekrar  ·  Esc: menü', W / 2, y + 86);
}

function drawDuelGap() {
  const d = app.duel;
  risoText('Düello', W / 2, 110, 64, PAL.murekkep, { font: `900 64px ${TITLE_FONT}`, shadow: PAL.pembe, off: 3 });
  ctx.font = font(22); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'center';
  ctx.fillText('İki oyuncu sırayla aynı beş dalgayı oynar. Puanı yüksek olan kazanır.', W / 2, 178);
  if (d.turn === 0) {
    risoText('1. oyuncu klavyeye', W / 2, 320, 44, PAL.pembeYazi, { font: `900 44px ${TITLE_FONT}`, off: 3 });
  } else {
    statBlock(d.results[0], W / 2 - 230, 220, 460, '1. oyuncu', false);
    risoText('Sıra 2. oyuncuda', W / 2, 570, 40, PAL.pembeYazi, { font: `900 40px ${TITLE_FONT}`, off: 3 });
  }
  const blink = 0.55 + 0.45 * Math.sin(app.t * 4);
  ctx.globalAlpha = blink; ctx.font = font(22); ctx.fillStyle = PAL.murekkep; ctx.textAlign = 'center';
  ctx.fillText('Hazır olunca boşluk tuşuna bas', W / 2, d.turn === 0 ? 400 : 630);
  ctx.globalAlpha = 1;
  hitboxes.push({ x: 0, y: 0, w: W, h: H, fn: () => newGame('duello', d.seed) });
}

function drawDuelEnd() {
  const [a, b] = app.duel.results;
  const win = a.score === b.score ? (a.wpm === b.wpm ? 0 : a.wpm > b.wpm ? 1 : 2) : a.score > b.score ? 1 : 2;
  risoText(win ? `${win}. oyuncu kazandı!` : 'Berabere!', W / 2, 96, 56, PAL.murekkep, { font: `900 56px ${TITLE_FONT}`, shadow: PAL.pembe, off: 3 });
  statBlock(a, W / 2 - 490, 160, 460, '1. oyuncu', win === 1);
  statBlock(b, W / 2 + 30, 160, 460, '2. oyuncu', win === 2);
  endButtons(500);
}

// ------------------------------------------------------------------ tanitim gorselleri (yalniz ?baslik / ?sahne=ikon)
function drawPosterTitle() {
  const y = Number(params.get('baslik')) || 150;
  ctx.save();
  ctx.fillStyle = DOT_PINK; rr(ctx, W / 2 - 330 + 10, y - 96 + 12, 660, 210, 18); ctx.fill();
  ctx.fillStyle = PAL.kart; rr(ctx, W / 2 - 330, y - 96, 660, 210, 18); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = PAL.murekkep; rr(ctx, W / 2 - 330, y - 96, 660, 210, 18); ctx.stroke();
  ctx.restore();
  drawTitle(y - 8, 128);
  ctx.font = font(30); ctx.fillStyle = PAL.lacivert; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('yaz · vur · dağıt', W / 2, y + 78);
}
function drawIcon() {
  ctx.drawImage(PAPER, 0, 0);
  const cx = W / 2, cy = H / 2;
  ctx.save();
  ctx.globalAlpha = 0.5; ctx.fillStyle = DOT_BLUE; ctx.beginPath(); ctx.arc(cx + 14, cy + 18, 300, 0, 6.283); ctx.fill();
  ctx.globalAlpha = 1; ctx.fillStyle = PAL.kart; ctx.beginPath(); ctx.arc(cx, cy, 300, 0, 6.283); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = PAL.murekkep; ctx.stroke();
  ctx.restore();
  // patlayan harfler
  const bits = [['a', -210, -150, -0.6], ['z', 190, -170, 0.5], ['y', -230, 130, 0.4], ['ı', 220, 120, -0.5], ['ğ', 40, -235, 0.2]];
  for (const [ch, dx, dy, r] of bits) {
    ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.rotate(r);
    ctx.font = font(84); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = dx > 0 ? PAL.pembe : PAL.lacivert; ctx.fillText(ch, 0, 0); ctx.restore();
  }
  ctx.font = `900 400px ${TITLE_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.92; ctx.fillStyle = PAL.pembe; ctx.fillText('D', cx - 14, cy + 6);
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.88; ctx.fillStyle = PAL.lacivert; ctx.fillText('D', cx + 12, cy + 20);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ telefon ve tablet: ekran klavyesi ve yerleşim (ekran pikseliyle çizilir)
// Sistem klavyesi ekranın yarısını örtüyor ve kelime öneriyordu; oyunun kendi klavyesi her cihazda aynı durur, iki parmağı birden okur.
const klEl = document.getElementById('klavye'), balon = klEl.querySelector('.balon');
let tuslar = [], klAdi = '', klDurum = '';
const klavyeAcik = () => tam && Ortak.dok && app.screen === 'oyun' && !Sahne.acik;
const kisaEkran = () => EW > EH && EH < 560;   // yan tutulan telefon: üç sıra, boşluk ve düğmeler harflerin yanında
const siraBoy = () => Math.round(kisaEkran() ? kis(EH * 0.128, 42, 52) : kis(EH * 0.068, 46, 74));
function klavyeBoy() { return klavyeAcik() ? (kisaEkran() ? 3 : 4) * siraBoy() + 8 + pay.a : app.screen === 'oyun' ? pay.a : 0; }
function klavyeKur() {
  const acik = klavyeAcik(), sade = Ortak.en || save.settings.ascii, ad = acik ? [EW, EH, KL, pay.l, pay.s, sade].join() : '';
  klEl.style.display = acik ? 'block' : 'none'; if (!acik || ad === klAdi) return; klAdi = ad; klDurum = '';
  const uc = kisaEkran(), N = uc ? (sade ? 12 : 14) : sade ? 10 : 12, b = Math.min((EW - pay.l - pay.s - 8) / N, 88), x0 = pay.l + (EW - pay.l - pay.s - N * b) / 2, sb = siraBoy();
  const harf = (s, bas) => [...s].map((h, i) => [h, bas + i, 1]);
  const dz = sade ? [harf('qwertyuiop', 0), harf('asdfghjkl', 0.5), harf('zxcvbnm', uc ? 2.5 : 0.5)] : [harf('qwertyuıopğü', 0), harf('asdfghjklşi', uc ? 0.3 : 0.5), harf('zxcvbnmöç', uc ? 2.4 : 0.4)];
  if (uc) { dz[0].push(['Backspace', N - 1.9, 1.9]); dz[1].push([' ', sade ? 9.6 : 11.4, N - (sade ? 9.6 : 11.4)]); dz[2].unshift(['Enter', 0, sade ? 2.4 : 2.3]); dz[2].push(['Tab', sade ? 9.6 : 11.5, N - (sade ? 9.6 : 11.5)]); }
  else { dz[2].push(['Backspace', sade ? 7.6 : 9.5, sade ? 2.4 : 2.5]); dz.push([['Enter', 0, N * 0.27], [' ', N * 0.28, N * 0.44], ['Tab', N * 0.73, N * 0.27]]); }
  for (const t of tuslar) t.el.remove(); tuslar = [];
  klEl.style.height = KL + 'px';
  dz.forEach((sira, r) => sira.forEach(([h, bx, w]) => {
    const el = document.createElement('div'), t = { h, el, x: x0 + bx * b + 2, y: 6 + r * sb + 3, w: w * b - 4, b: sb - 6 }; el.className = 't' + (h.length > 1 || h === ' ' ? ' is' : ''); el.dataset.h = h;
    el.textContent = { Backspace: 'Bırak', Enter: 'Roket', Tab: 'Kum saati', ' ': '' }[h] ?? h;
    el.style.cssText = `left:${t.x}px;top:${t.y}px;width:${t.w}px;height:${t.b}px;font-size:${h.length > 1 ? kis(b * 0.42, 12, 19) : kis(b * 0.66, 19, 30)}px`;
    klEl.appendChild(el); tuslar.push(t);
  }));
}
function klavyeRenk() { for (const [k, v] of [['kart', PAL.kart], ['ink', PAL.murekkep], ['lac', PAL.lacivert], ['pem', PAL.pembe], ['tur', PAL.turkuaz], ['zem', kagitAlt]]) klEl.style.setProperty('--' + k, v); }
function klavyeGuncelle() {   // her karede: yalnız değişen yazılır
  const acik = klavyeAcik(); if ((klEl.style.display === 'block') !== acik) klavyeKur();
  if (!acik) return;
  const g = app.game, d = [app.paused, g.rockets, g.kum, g.link || '', !!g.lock, Ortak.en].join(); if (d === klDurum) return; klDurum = d;
  klEl.classList.toggle('sol', app.paused);
  for (const t of tuslar) {
    if (t.h === 'Enter') { t.el.textContent = g.rockets > 0 ? `Roket ×${g.rockets}` : 'Roket'; t.el.classList.toggle('yok', !(g.rockets > 0)); }
    else if (t.h === 'Tab') { t.el.textContent = g.kum > 0 ? `Kum saati ×${g.kum}` : 'Kum saati'; t.el.classList.toggle('yok', !(g.kum > 0)); }
    else if (t.h === 'Backspace') t.el.classList.toggle('yok', !g.lock);
    else t.el.classList.toggle('zin', !g.lock && t.h === g.link);   // zinciri sürdürecek harf
  }
}
const tusUzak = (t, x, y) => Math.hypot(Math.max(t.x - x, 0, x - t.x - t.w), Math.max(t.y - y, 0, y - t.y - t.b));
klEl.addEventListener('pointerdown', e => {
  e.preventDefault(); Audio.init(); if (!klavyeAcik() || app.paused) return;
  const r = klEl.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let t = null, u = 1e9;
  for (const q of tuslar) { const d = tusUzak(q, x, y); if (d < u) { u = d; t = q; } }
  if (!t || u > 24) return;
  // sınıra düşen dokunuş, kilitli kelimenin beklediği komşu harfe sayılır
  const g = app.game, bek = g.state === 'wave' && g.lock && g.lock.next; if (bek && t.h !== bek && t.h.length === 1) { const q = tuslar.find(q => q.h === bek); if (q && tusUzak(q, x, y) < Math.min(9, q.w * 0.25)) t = q; }
  const el = t.el; el.classList.add('bas'); clearTimeout(t.son); t.son = setTimeout(() => el.classList.remove('bas'), 130);
  if (t.h.length === 1 && t.h !== ' ' && UB < 1.15) { balon.textContent = t.h; balon.style.cssText = `display:block;left:${t.x + t.w / 2}px;top:${t.y}px`; clearTimeout(balon.son); balon.son = setTimeout(() => { balon.style.display = 'none'; }, 130); }
  routeKey({ key: t.h, code: '', shiftKey: false, getModifierState: () => false, preventDefault() { } }, t.h.length === 1 ? t.h : null);
});
klEl.addEventListener('contextmenu', e => e.preventDefault());

const yz = (px, w) => `${w || 'bold'} ${Math.round(px)}px ${FONT}`, byz = px => `900 ${Math.round(px)}px ${TITLE_FONT}`;
const olc = t => ctx.measureText(t).width, buyuk = s => (Ortak.en ? s[0].toUpperCase() : D.trUpper(s[0])) + s.slice(1);
function tYaz(t, x, y, f, c, al) { ctx.font = f; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }
function sigan(t, px, en, f) { ctx.font = f(px); const w = olc(t); return w > en ? Math.max(11, px * en / w) : px; }   // yazı ene sığana kadar küçülür
function baslik(t, x, y, px, en, c) { px = sigan(t, px, en, byz); risoText(t, x, y, px, c || PAL.murekkep, { font: byz(px), shadow: PAL.pembe, off: px > 30 ? 3 : 2 }); }
function bolum(t, x, y, en, px, c, al, w) {   // satırlara bölünen yazı: kapladığı yüksekliği döner
  ctx.font = yz(px, w); const l = []; let s = ''; for (const k of Ortak.T(t).split(' ')) { const d = s ? s + ' ' + k : k; if (s && olc(d) > en) { l.push(s); s = k; } else s = d; } if (s) l.push(s);
  l.forEach((q, i) => tYaz(q, x, y + px * 1.32 * i, yz(px, w), c, al || 'center')); return l.length * px * 1.32;
}
const SAKIN = 'rgba(31,33,64,.38)';
function oynaKutu(x, y, w, h, ad, alt, f) {      // menünün tek büyük düğmesi
  hitboxes.push({ x, y, w, h, fn: f, s: ad }); card(x, y, w, h, { fill: PAL.pembe, line: 2.5 });
  tYaz(ad, x + w / 2, y + h * 0.38, byz(Math.min(38 * UB, h * 0.44)), PAL.murekkep, 'center'); tYaz(alt, x + w / 2, y + h * 0.75, yz(sigan(alt, Math.min(16 * UB, h * 0.2), w - 24, yz)), PAL.murekkep, 'center');
}
function kutu(x, y, w, h, ad, f, o) {
  o = o || {}; hitboxes.push({ x, y, w, h, fn: f, s: ad });
  if (o.sakin) card(x, y, w, h, { stroke: SAKIN, line: 1.4, shade: 'transparent' }); else
  card(x, y, w, h, { stroke: o.ana ? PAL.pembe : PAL.murekkep, line: o.ana ? 3 : 2, shade: o.ana ? DOT_PINK : DOT_BLUE });
  const px = Math.min(22 * UB, h * 0.42), m = 14 * UB;
  if (!o.alt && !o.sag) return tYaz(ad, x + w / 2, y + h / 2 + 1, yz(sigan(ad, px, w - 16, yz)), PAL.murekkep, 'center');
  if (o.sag) { tYaz(ad, x + m, y + h / 2 + 1, yz(sigan(ad, px * 0.82, w * 0.66, yz)), PAL.murekkep); return tYaz(o.sag, x + w - m, y + h / 2 + 1, yz(px * 0.82), o.acik ? PAL.turkuaz : PAL.soluk, 'right'); }
  tYaz(ad, x + m, y + h * 0.34, yz(px), PAL.murekkep); tYaz(o.alt, x + m, y + h * 0.71, yz(sigan(o.alt, px * 0.66, w - 2 * m, yz), 'normal'), PAL.lacivert);
}
// n kutuyu verilen alana cols sütun hâlinde dizer
function dizi(n, x, y, w, h, cols, enBoy, f) {
  const g = 9 * UB, sat = Math.ceil(n / cols), kh = Math.min(enBoy, (h - g * (sat - 1)) / sat), kw = (w - g * (cols - 1)) / cols, y0 = y + Math.max(0, (h - sat * kh - (sat - 1) * g) / 2);
  for (let i = 0; i < n; i++) f(i, x + (i % cols) * (kw + g), y0 + Math.floor(i / cols) * (kh + g), kw, kh);
}
const ic = () => ({ x: pay.l + 14 * UB, s: EW - pay.s - 18 * UB, u: pay.u + 10 * UB, a: EH - pay.a - 14 * UB, yan: EW > EH, orta: (pay.l + EW - pay.s) / 2 });

function menuCiz() {
  const k = ic(), l = MENU.filter(m => m.id !== 'esli' && m.id !== 'sefer'), alt = m => {   // eşli kip tek fiziksel klavye ister
    if (m.id === 'market') return `${save.murekkep} mürekkep · ${save.altin} altın harf`;
    if (m.id === 'ayar') return kendiListe() ? `Kendi kelimelerin: ${kendiListe().length} kelime` : 'ses, müzik, kelimeler';
    if (m.id === 'gunluk') { const q = save.daily[String(D.dailySeed(new Date()))]; return q ? `bugün: ${q.score.toLocaleString('tr-TR')} puan` : m.desc; }
    const r = save.best[rekorAdi(m.id)]; return r ? `${m.desc} · rekor ${r.toLocaleString('tr-TR')}` : m.desc;
  };
  const x = k.yan ? pay.l + (EW - pay.l - pay.s) * 0.33 : k.x, ust = k.yan ? k.u + 52 : k.u + kis(EH * 0.2, 110, 230);
  const bx = k.yan ? (pay.l + x) / 2 : k.orta, by = k.yan ? EH * 0.44 : k.u + (ust - k.u) * 0.5, bp = k.yan ? Math.min(74 * UB, (x - pay.l) * 0.26) : Math.min(78 * UB, EW * 0.19);
  drawTitle(by, bp, bx); if (k.yan || by + bp * 0.8 + 14 * UB < ust) tYaz('yaz · vur · dağıt', bx, by + bp * 0.8, yz(16 * UB), PAL.lacivert, 'center');
  const cols = k.yan ? 2 : 1, sat = Math.ceil(l.length / cols), g = 9 * UB, ag = 15 * UB, en = k.s - x, boy = k.a - ust, kh = Math.min(62 * UB, (boy - ag - g * (sat - 1)) / (sat + 1.45)), ah = kh * 1.45, alan = sat * kh + g * (sat - 1), y0 = ust + Math.max(0, (boy - ah - ag - alan) / 2);
  oynaKutu(x, y0, en, ah, buyuk(soz(MENU[0])), alt(MENU[0]), () => startMode('sefer'));
  dizi(l.length, x, y0 + ah + ag, en, alan, cols, kh, (i, a, b, w, h) => kutu(a, b, w, h, buyuk(soz(l[i])), () => startMode(l[i].id), { alt: alt(l[i]), sakin: 1 }));
}
function ayarCiz() {
  const k = ic(), l = ayarlar(), ust = k.u + 62 * UB; baslik('Ayarlar', k.orta, k.u + 28 * UB, 34 * UB, EW * 0.5);
  dizi(l.length, k.x, ust, k.s - k.x, k.a - ust, k.yan ? 2 : 1, 58 * UB, (i, a, b, w, h) => {
    const s = l[i], on = save.settings[s.id]; if (s.id === 'geri') return kutu(a, b, w, h, 'Geri', () => toggleSetting('geri'), { ana: true });
    kutu(a, b, w, h, s.label, () => toggleSetting(s.id), s.id === 'liste' ? { sag: kendiListe() ? kendiListe().length + ' kelime' : 'kapalı', acik: !!kendiListe() } : { sag: on ? 'açık' : 'kapalı', acik: on });
  });
}
const satirSay = (st, ikili) => [['Puan', st.score.toLocaleString('tr-TR')], ikili ? ['Kelime/dk', String(st.wpm)] : ['Hız', `${st.wpm} kelime/dk`], ['İsabet', `%${st.acc}`], ['En uzun seri', String(st.bestCombo)], ['Patlayan kelime', String(st.words)], ['Dalga', st.maxWave === Infinity ? String(st.wave) : `${st.wave} / ${st.maxWave}`]];
function tablo(x, y, w, h, st, st2) {   // sonuç tablosu; düelloda iki sütun
  card(x, y, w, h, { stroke: PAL.murekkep }); const a = satirSay(st, !!st2), b = st2 && satirSay(st2, true), n = a.length + (b ? 1 : 0), sh = (h - 12) / n, px = Math.min(18 * UB, sh * 0.62), m = 14 * UB, s1 = b ? x + w * 0.7 : x + w - m;
  if (b) { tYaz('1. oyuncu', s1, y + 6 + sh / 2, yz(px * 0.9), PAL.lacivert, 'right'); tYaz('2. oyuncu', x + w - m, y + 6 + sh / 2, yz(px * 0.9), PAL.lacivert, 'right'); }
  a.forEach(([k, v], i) => { const yy = y + 6 + sh * (i + (b ? 1.5 : 0.5)); tYaz(k, x + m, yy, yz(px * 0.92, 'normal'), PAL.lacivert); tYaz(v, s1, yy, yz(px), i ? PAL.murekkep : PAL.pembeYazi, 'right'); if (b) tYaz(b[i][1], x + w - m, yy, yz(px), i ? PAL.murekkep : PAL.pembeYazi, 'right'); });
}
function sonCiz() {
  const k = ic(), ikili = app.screen === 'duello_son', d = app.duel, info = app.endInfo, st = ikili ? d.results[0] : info.st, st2 = ikili ? d.results[1] : null; let ad, alt = '';
  if (ikili) { const w = st.score === st2.score ? (st.wpm === st2.wpm ? 0 : st.wpm > st2.wpm ? 1 : 2) : st.score > st2.score ? 1 : 2; ad = w ? `${w}. oyuncu kazandı!` : 'Berabere!'; }
  else {
    ad = st.won ? (app.mode === 'sefer' || app.mode === 'gunluk' ? 'Sefer tamam!' : 'Bitti!') : 'Sayfa doldu';
    alt = app.game && app.game.resumed ? 'Sürdürülen oyun: puan rekora sayılmadı.' : info.isBest && info.prevBest > 0 ? 'Yeni rekor!' : info.prevBest ? `Rekor: ${info.prevBest.toLocaleString('tr-TR')}` : app.mode === 'gunluk' ? 'Günlük meydan okuma' : '';
  }
  const kz = app.kazanc, pr = kz && kz.tm ? `+${kz.tm} mürekkep` + (kz.ta ? ` · +${kz.ta} altın harf` : '') : '';
  const not = ikili ? '' : app.mode === 'sefer' && !st.won && st.wave >= 3 ? `Sürdür: ${st.wave}. dalgadan 3 canla yeniden başlarsın, rekora sayılmaz.` : !st.won && st.wave <= 3 && !save.settings.rahat && app.mode !== 'gunluk' ? 'Hızlı mı geldi? Ayarlardan rahat tempoyu aç: kelimeler daha yavaş gelir.' : app.mode === 'gunluk' ? 'Aynı kelimeler bugün herkese geliyor. Sonucunu paylaş.' : '';
  const l = endItems().filter(i => i.id !== 'kopyala'), alta = k.a - 60 * (UB > 1 ? 1.1 : 1);   // sağ altta paylaşma düğmesi durur
  const ox = k.yan ? pay.l + (EW - pay.l - pay.s) * 0.74 : k.orta, ew = k.yan ? (EW - pay.l - pay.s) * 0.44 : k.s - k.x;
  let y = k.u + (k.yan ? 24 : 34) * UB; baslik(ad, ox, y, (k.yan ? 30 : 38) * UB, ew - (k.yan ? 60 : 0)); y += (k.yan ? 26 : 34) * UB;
  if (alt) { tYaz(alt, ox, y, yz(sigan(alt, 16 * UB, ew, yz)), PAL.lacivert, 'center'); y += 22 * UB; }
  if (pr) { tYaz(pr, ox, y, yz(sigan(pr, 16 * UB, ew, yz)), PAL.pembeYazi, 'center'); y += 24 * UB; }
  if (k.yan) { const h = Math.min(k.a - k.u, 340 * UB); tablo(k.x, k.u + (k.a - k.u - h) / 2, (EW - pay.l - pay.s) * 0.46, h, st, st2); }
  else { const h = Math.min(250 * UB, (alta - y) * 0.46), w = Math.min(ew, 520 * UB); tablo(k.orta - w / 2, y, w, h, st, st2); y += h + 26 * UB; }
  if (not) y += bolum(not, ox, y, ew - 8, 14 * UB, PAL.lacivert, 'center', 'normal') + 6 * UB; y -= 6 * UB;
  const w = Math.min(ew, 520 * UB); dizi(l.length, ox - w / 2, y, w, alta - y, 2, 60 * UB, (i, a, b, c, h) => kutu(a, b, c, h, buyuk(soz(l[i])), () => { if (app.t - (info ? info.at : 0) >= 0.6) endAction(l[i].id); }, { ana: i === 0 }));
}
function duelloCiz() {
  const k = ic(), d = app.duel, ew = k.s - k.x, iki = d.turn > 0; let y = k.u + 30 * UB; baslik('Düello', k.orta, y, 40 * UB, EW * 0.5); y += 40 * UB;
  if (!iki || !k.yan) y += bolum('İki oyuncu sırayla aynı beş dalgayı oynar. Puanı yüksek olan kazanır.', k.orta, y, Math.min(ew - 8, 560 * UB), 16 * UB, PAL.lacivert, 'center', 'normal') + 8 * UB;
  const bh = 58 * UB, bw = Math.min(ew, 340 * UB), by = k.a - bh, yy = by - 34 * UB;
  if (iki) { const w = Math.min(ew, 480 * UB), h = Math.min(230 * UB, yy - 28 * UB - y); tablo(k.orta - w / 2, y + (yy - 28 * UB - y - h) / 2, w, h, d.results[0]); }
  baslik(iki ? 'Sıra 2. oyuncuda' : 'Önce 1. oyuncu', k.orta, iki ? yy : (y + by) / 2, 30 * UB, ew, PAL.pembeYazi);
  kutu(k.orta - bw / 2, by, bw, bh, 'Hazırım', () => { newGame('duello', d.seed); Audio.ui(); }, { ana: true });
}

function patronDizi(t) {   // atasözü dar ekranda satırlara bölünür: her harfin yeri, kutunun ortasına göre
  const ad = W + '|' + scale; if (t.dizi && t.dizi.ad === ad) return t.dizi;
  const px = 28, sh = 40, en = Math.min(W - 64, 720), sat = []; ctx.font = font(px); let l = [], x = 0;
  const kel = t.current.split(' '); kel.forEach((k, i) => { if (x && x + olc(k) > en) { sat.push({ l, w: x }); l = []; x = 0; } for (const ch of k + (i < kel.length - 1 ? ' ' : '')) { const w = olc(ch); l.push({ ch, x, w }); x += w; } }); sat.push({ l, w: x });
  const h = 36 + sat.length * sh, w = Math.max(280, ...sat.map(s => s.w + 40)); sat.forEach((s, i) => s.l.forEach(c => { c.x -= s.w / 2; c.y = -h / 2 + 31 + (i + 0.5) * sh; }));
  return t.dizi = { ad, px, w, h, harf: sat.flatMap(s => s.l) };
}
function patronTam(t, locked) {
  const z = patronDizi(t), v = viewOf(t.id), x = t.x - z.w / 2, y = t.y - z.h / 2; ctx.save(); ctx.globalAlpha = v.appear;
  ctx.fillStyle = DOT_PINK; rr(ctx, x + 7, y + 8, z.w, z.h, 14); ctx.fill(); ctx.fillStyle = PAL.kart; rr(ctx, x, y, z.w, z.h, 14); ctx.fill();
  ctx.fillStyle = PAL.sari; rr(ctx, x, y, z.w, 26, 14); ctx.fill(); ctx.fillRect(x, y + 14, z.w, 12);
  ctx.lineWidth = 3; ctx.strokeStyle = locked ? PAL.pembe : PAL.murekkep; rr(ctx, x, y, z.w, z.h, 14); ctx.stroke();
  tYaz('PATRON · ATASÖZÜ', x + 14, y + 14, font(14), PAL.murekkep); const p = Math.max(40, z.w - 230);
  ctx.fillStyle = 'rgba(31,33,64,0.15)'; ctx.fillRect(x + z.w - p - 14, y + 9, p, 9); ctx.fillStyle = PAL.pembe; ctx.fillRect(x + z.w - p - 14, y + 9, p * t.typed / t.current.length, 9);
  ctx.font = font(z.px); ctx.textAlign = 'left';
  z.harf.forEach((c, i) => {
    const cx = t.x + c.x, cy = t.y + c.y, on = i < t.typed; if (!on) { ctx.globalAlpha = 0.45 * v.appear; ctx.fillStyle = PAL.lacivert; ctx.fillText(c.ch, cx + 1.5, cy + 1.5); ctx.globalAlpha = v.appear; }
    ctx.fillStyle = on ? PAL.pembeYazi : PAL.murekkep; ctx.fillText(c.ch, cx, cy - (on ? (v.pop[i] || 0) * 7 : 0));
    if (c.ch === ' ' && !on) { ctx.fillStyle = 'rgba(48,86,168,0.35)'; ctx.fillRect(cx + 2, cy + 13, c.w - 4, 2); }
    if (i === t.typed && locked) { ctx.fillStyle = PAL.pembe; ctx.fillRect(cx, cy + 17, Math.max(c.w, 9), 3); }
  }); ctx.restore();
}

function hudTam() {
  const g = app.game, u = UB, h = UST - pay.u, l = pay.l + 12 * u, pw = Math.max(48, 44 * u), px = EW - pay.s - pw - 3, r = px - 10 * u, y1 = pay.u + h * 0.33, y2 = pay.u + h * 0.74;
  ctx.fillStyle = PAL.kart; ctx.fillRect(0, 0, EW, UST); ctx.fillStyle = PAL.murekkep; ctx.fillRect(0, UST - 2, EW, 2);
  tYaz(g.score.toLocaleString('tr-TR'), l, y1, byz(21 * u), PAL.murekkep); const m = g.mult(); tYaz(`seri ${g.combo}`, l, y2, yz(13 * u), PAL.soluk); if (m > 1) { ctx.font = yz(13 * u); const w = olc(`seri ${g.combo}`); tYaz('×' + m, l + w + 8 * u, y2, yz(15 * u), m >= 5 ? '#a86f00' : PAL.pembeYazi); }
  tYaz(`Dalga ${g.wave}${g.maxWave === Infinity ? '' : ' / ' + g.maxWave}`, r, y1, yz(16 * u), PAL.murekkep, 'right');
  for (let i = 0, n = Math.max(g.lives, 3); i < n; i++) inkDrop(r - 7 * u - i * 18 * u, y2, 5.4 * u, i < g.lives ? PAL.pembe : 'rgba(31,33,64,0.25)', i < g.lives);
  hitboxes.push({ x: px, y: pay.u, w: pw + 3, h, fn: () => routeKey({ key: 'Escape' }, null), s: 'Duraklat' });
  ctx.fillStyle = PAL.murekkep; const cx = px + pw / 2, cy = pay.u + h / 2 - 1; for (const s of [-1, 1]) ctx.fillRect(cx + s * 5 * u - 2.5 * u, cy - 9 * u, 5 * u, 18 * u);
}
function tamCiz() {
  hitboxes = []; const g = app.game, oy = app.screen === 'oyun', alt = EH - KL, u = UB;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(PAPER, 0, 0);
  if (!oy) {
    if (app.screen === 'menu') menuCiz(); else if (app.screen === 'ayar') ayarCiz(); else if (app.screen === 'duello_ara') duelloCiz(); else sonCiz();
    if (app.menuTyped) tYaz(app.menuTyped, pay.l + 12, EH - pay.a - 9, yz(14), PAL.pembeYazi);
  } else {
    ctx.save(); ctx.beginPath(); ctx.rect(0, UST, EW, alt - UST); ctx.clip(); ctx.translate(pay.l, UST); ctx.scale(scale, scale);
    if (app.shake > 0) ctx.translate((Math.random() - 0.5) * app.shake, (Math.random() - 0.5) * app.shake);
    dunyaCiz(); ctx.restore();
    const orta = ic().orta, ph = alt - UST, b = app.banner, en = EW - pay.l - pay.s;
    if (g.link && !app.paused && g.state === 'wave') { const L = g.en ? g.link.toUpperCase() : D.trUpper(g.link); tYaz(`zincir ×${g.chain}`, pay.l + 9 * u, alt - 32 * u, yz(13 * u), PAL.turkuaz); tYaz(`sıradaki harf ${L}`, pay.l + 9 * u, alt - 14 * u, yz(13 * u), PAL.turkuaz); }
    if (g.donuk > 0) tYaz(`Kum saati: ${Math.ceil(g.donuk)}`, EW - pay.s - 9 * u, alt - 14 * u, yz(14 * u), PAL.turkuaz, 'right');
    if (g.wave === 1 && g.correct < 12 && g.state === 'wave') { if (kisaEkran()) { if (!g.link) tYaz('İlk harfi yaz, kelimeyi bitir', pay.l + 12, alt - 16, yz(14), PAL.soluk); } else tYaz('İlk harfi yaz, kelimeyi bitir', orta, UST + ph * 0.6, yz(15 * u), PAL.soluk, 'center'); }
    if (b && g.state === 'wave') {
      const a = b.t < 0.25 ? b.t / 0.25 : b.t > 2.1 ? Math.max(0, (2.6 - b.t) / 0.5) : 1, h = Math.min(104 * u, ph * 0.56), y = UST + ph * 0.42 - h / 2; ctx.save(); ctx.globalAlpha = a * 0.94; ctx.fillStyle = PAL.kart; ctx.fillRect(0, y, EW, h); ctx.fillStyle = PAL.murekkep; ctx.fillRect(0, y, EW, 3); ctx.fillRect(0, y + h - 3, EW, 3); ctx.restore();
      if (a > 0.6) { baslik(b.title, orta, y + h * 0.33, 32 * u, en - 40); bolum(b.sub || '', orta, y + h * 0.63, en - 30, 15 * u, PAL.lacivert); }
    }
    if (app.toast && !app.paused && !(app.sayim > 0)) { const px = sigan(app.toast.text, 14 * u, en - 50, yz), w = olc(app.toast.text) * px / (14 * u) + 26, y = UST + 8; ctx.save(); ctx.font = yz(px); const w2 = olc(app.toast.text) + 26; card(orta - w2 / 2, y, w2, 32 * u, { line: 2, alpha: 0.95 }); ctx.restore(); tYaz(app.toast.text, orta, y + 17 * u, yz(px), PAL.murekkep, 'center'); }
    hudTam();
    if (g.state === 'break') araCiz(orta, en);
    if (app.sayim > 0 && !app.paused) baslik(String(Math.ceil(app.sayim * 2)), orta, UST + ph * 0.4, Math.min(84 * u, ph * 0.4), 200);
    if (app.paused) {
      hitboxes = []; ctx.fillStyle = `rgba(${kagitRgb},0.9)`; ctx.fillRect(0, 0, EW, alt); const w = Math.min(en - 32, 420 * u), bh = 56 * u, y = Math.max(pay.u + 40, alt * 0.42 - bh / 2);
      baslik('Duraklatıldı', orta, y - 6 * u, 36 * u, en - 40); dizi(2, orta - w / 2, y + 30 * u, w, bh, 2, bh, (i, a, c, q, h) => kutu(a, c, q, h, i ? 'Menü' : 'Devam', i ? () => { anaMenu(); Audio.ui(); } : () => { surdur(); Audio.ui(); }, { ana: !i }));
    }
  }
  if (app.flash > 0) { ctx.fillStyle = `rgba(255,79,123,${app.flash * 0.35})`; ctx.fillRect(0, 0, EW, EH); }
}
function araCiz(orta, en) {   // dalga arası: güçlendirme kartları; dokun ya da kelimesini yaz
  const g = app.game, u = UB, alt = EH - KL, st = g.stats(), yan = kisaEkran() || EW > EH; hitboxes = hitboxes.filter(h => h.s === 'Duraklat');
  ctx.fillStyle = `rgba(${kagitRgb},0.86)`; ctx.fillRect(0, UST, EW, alt - UST); let y = UST + (kisaEkran() ? 16 : 28) * u;
  const oz = `${st.wpm} k/dk  ·  %${st.acc} isabet`, ne = 'Bir güçlendirme seç: dokun ya da kelimesini yaz.';
  if (kisaEkran()) { baslik(`Dalga ${g.wave} bitti`, pay.l + en * 0.17, y, 20, en * 0.3); tYaz(ne, pay.l + en * 0.67, y, yz(sigan(ne, 14, en * 0.6, yz)), PAL.lacivert, 'center'); y += 20; }
  else { baslik(`Dalga ${g.wave} bitti`, orta, y, 30 * u, en - 40); y += 30 * u; tYaz(oz, orta, y, yz(15 * u), PAL.lacivert, 'center'); y += 23 * u; tYaz(ne, orta, y, yz(sigan(ne, 14 * u, en - 24, yz)), PAL.murekkep, 'center'); y += 18 * u; }
  const x = pay.l + 12 * u, w = en - 28 * u, n = g.choices.length, cols = yan ? n : 1;
  dizi(n, x, y, w, alt - y - 14, cols, (yan ? 190 : 118) * u, (i, a, b, cw, ch) => {
    const c = g.choices[i], word = g.soz(c), t = g.choiceTyped && D.fold(word).startsWith(D.fold(g.choiceTyped)) ? g.choiceTyped.length : 0;
    hitboxes.push({ x: a, y: b, w: cw, h: ch, s: c.name, fn: () => g.choose(c.id) && handleEvents() }); card(a, b, cw, ch, { stroke: t ? PAL.pembe : PAL.murekkep, line: t ? 3 : 2 });
    const m = 13 * u, kp = Math.min(20 * u, ch * 0.24), harf = (hx, hy, px) => { let q = hx; ctx.font = yz(px); for (let k = 0; k < word.length; k++) { tYaz(word[k], q, hy, yz(px), k < t ? PAL.pembeYazi : PAL.lacivert); q += olc(word[k]); } };
    if (yan) { tYaz(c.name, a + cw / 2, b + ch * 0.17, byz(kp), PAL.murekkep, 'center'); bolum(c.desc, a + cw / 2, b + ch * 0.4, cw - 2 * m, Math.min(14 * u, ch * 0.135), PAL.murekkep, 'center', 'normal'); ctx.font = yz(kp); harf(a + cw / 2 - olc(word) / 2, b + ch * 0.86, kp); }
    else { tYaz(c.name, a + m, b + ch * 0.27, byz(kp), PAL.murekkep); ctx.font = yz(kp); harf(a + cw - m - olc(word), b + ch * 0.27, kp); bolum(c.desc, a + m, b + ch * 0.58, cw - 2 * m, 15 * u, PAL.murekkep, 'left', 'normal'); }
  });
}

// ------------------------------------------------------------------ ana dongu
function render() {
  if (sonDok !== Ortak.dok || (tam && KL !== klavyeBoy())) resize();
  if (tam) return tamCiz();
  hitboxes = [];
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  ctx.save();
  if (app.shake > 0) ctx.translate((Math.random() - 0.5) * app.shake, (Math.random() - 0.5) * app.shake);
  ctx.drawImage(PAPER, 0, 0);
  if (app.screen === 'oyun') drawGame();
  else if (app.screen === 'menu') drawMenu();
  else if (app.screen === 'ayar') drawSettings();
  else if (app.screen === 'son') drawEnd();
  else if (app.screen === 'duello_ara') drawDuelGap();
  else if (app.screen === 'duello_son') drawDuelEnd();
  if (app.screen !== 'oyun') typedHint(H - 40);
  if (params.has('baslik')) drawPosterTitle();
  if (params.get('sahne') === 'ikon') drawIcon();
  if (app.flash > 0) { ctx.fillStyle = `rgba(255,79,123,${app.flash * 0.35})`; ctx.fillRect(0, 0, W, H); }
  if (app.toast) {
    const a = app.toast.t < app.toast.dur - 0.4 ? 1 : (app.toast.dur - app.toast.t) / 0.4;
    ctx.globalAlpha = Math.max(0, a);
    ctx.font = font(19);
    const tw = ctx.measureText(app.toast.text).width + 40;
    // sag alt kose: kelimelerin yolunda ve yazilarin ustunde degil
    card(W - 28 - tw, H - 70, tw, 42, { line: 2 });
    ctx.fillStyle = PAL.murekkep; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(app.toast.text, W - 28 - tw / 2, H - 48);
    ctx.globalAlpha = 1;
  }
  if (params.has('fps')) { ctx.font = font(14); ctx.fillStyle = PAL.murekkep; ctx.textAlign = 'left'; ctx.fillText(`${app.fps} FPS`, 8, H - 10); }
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  let dt = (now - last) / 1000; last = now;
  if (dt > 0.1) dt = 0.1;
  app.fpsAcc.push(dt);
  if (app.fpsAcc.length >= 30) { const s = app.fpsAcc.reduce((a, b) => a + b, 0); app.fps = Math.round(app.fpsAcc.length / s); app.fpsAcc.length = 0; }
  sahneBaslat();
  if (!Sahne.acik) { update(dt); sahneBaslat(); }   // bitişte sonuç ekranı sahneden önce bir an görünmesin
  if (!Sahne.kare(dt)) render();
  klavyeGuncelle();
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ ara sahneler: oyunun kendi sayfası, topu ve kelimeleri; yalnız kamera ayrı
const yumus = k => k * k * (3 - 2 * k), ara = (a, b, k) => a + (b - a) * k, oran = v => Math.max(0, Math.min(1, v));
const dikMi = () => window.innerWidth < window.innerHeight, soyle = (tr, en) => Ortak.en ? en : save.settings.ascii ? D.fold(tr) : tr;
let sahneSira = null, sahneBitti = -1e9, tutulu = false, patronMetni = '', kelNo = 0;   // tutulu: sahneyi geçen tuş basılı kalırsa yinelemesi harf sayılmaz
const kel = (text, kind, x, y, o) => Object.assign({ id: 's' + (++kelNo), text, kind, x, y, typed: 0, shield: null, get current() { return this.text; }, get display() { return this.kind === 'ters' ? [...this.text].reverse().join('') : this.text; } }, o);
function sahneBoyut() {   // sahnede tuval bütün pencereyi kaplar; oyunun alanı sahneden sonra geri gelir
  alanKur(D.ALAN);
  dpr = Math.min(window.devicePixelRatio || 1, 2); const sw = window.innerWidth, sh = window.innerHeight;
  cv.style.left = cv.style.top = '0px'; cv.style.width = sw + 'px'; cv.style.height = sh + 'px'; cv.width = Math.round(sw * dpr); cv.height = Math.round(sh * dpr);
}
// kamera: (cx, cy) çevresindeki en az gw x gh'lik alan üst bantla alt yazının arasına sığar; sayfanın dışında masa görünür
function kam(cx, cy, gw, gh, aci) {
  const sw = window.innerWidth, sh = window.innerHeight, b = Math.max(30, sh * 0.09), ic = sh - 2 * b;
  scale = Math.min(sw / gw, ic * 0.76 / gh);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#cdbd9c'; ctx.fillRect(0, 0, sw, sh);
  ctx.translate(sw / 2, b + ic * 0.41); ctx.rotate(aci || 0); ctx.scale(scale, scale); ctx.translate((Math.random() - 0.5) * app.shake - cx, (Math.random() - 0.5) * app.shake - cy);
}
function sayfaCiz(temiz) {
  for (const [x, y, r] of [[26, 22, 0.012], [-14, 14, -0.008]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = 'rgba(60,45,25,.16)'; ctx.fillRect(6, 8, W, H); ctx.fillStyle = PAL.kagitKoyu; ctx.fillRect(0, 0, W, H); ctx.restore(); }   // alttaki yedek sayfalar
  ctx.fillStyle = 'rgba(60,45,25,.2)'; ctx.fillRect(8, 10, W, H); ctx.drawImage(PAPER, 0, 0);
  if (!temiz) altEfekt();
}
function ilerle(dt) { app.t += dt; Audio.music(false, 0, dt); efektIlerle(dt); }
function sahneYaz(t) {   // oyundaki gibi: tuş sesi, mermi, son harfte patlama
  const g = app.game, i = t.typed; if (i >= t.text.length) return;
  g.lock = t; g.combo++; viewOf(t.id).pop[i] = 1; Audio.key(i, g.combo); fireShot(letterPos(t, i)); t.typed++;
  if (t.typed >= t.text.length) { g.lock = null; t.bitti = true; explode({ id: t.id, kind: t.kind, text: t.display, x: t.x, y: t.y, from: { x: P.x, y: P.y } }); }
}
const carp = (x, y, r) => { Audio.hurt(); ringAt(x, y, PAL.sari, r); if (save.settings.sarsinti) app.shake = 14; };
const sahneBaslat = () => { const f = sahneSira; sahneSira = null; if (f) f(); };
function sahneAc(l, bitti, koru) {
  const oyun = app.game, mod = app.mode, zaman = app.t, iz = makeCanvas(W, H); iz.getContext('2d').drawImage(STAINS, 0, 0);
  const temizle = () => { views.clear(); parts.length = shots.length = rings.length = bolts.length = labels.length = 0; app.shake = app.flash = 0; sctx.clearRect(0, 0, W, H); turret = { ang: -Math.PI / 2, recoil: 0 }; };
  temizle(); app.game = { link: null, combo: 0, lock: null, targets: [], upgrades: {}, mult: () => 1 }; app.mode = 'sefer';   // sahnenin kendi boş oyunu
  Sahne.oyna(l, { koru, bitti: () => {
    temizle(); sctx.drawImage(iz, 0, 0, W, H); app.game = oyun; app.mode = mod; app.t = zaman; resize(); sahneBitti = performance.now(); tutulu = true; focusInput(); bitti();
  } });
  sahneBoyut();
}

function girisSahnesi(bitti) {
  let l = [], a, b, son = 0, damla = [], indi = false;
  sahneAc([
    { sure: 3.8, yazi: 'Sayfa boştu. Sonra kelimeler dökülmeye başladı.', gir() {
      const tr = ['kelebek', 'çay', 'yıldız', 'gemi', 'mektup', 'elma', 'fırtına', 'saat', 'uçurtma'], en = ['butterfly', 'tea', 'star', 'ship', 'letter', 'apple', 'storm', 'clock', 'kite'];
      l = tr.map((w, i) => kel(soyle(w, en[i]), i % 4 === 1 ? 'hizli' : 'normal', [640, 400, 880, 520, 760, 280, 1000, 160, 1120][i], -50, { t0: 0.9 + i * 0.19, v: 130 + i * 37 % 90 }));
    }, kare(k, t, dt) {
      ilerle(dt); for (const q of l) if (t > q.t0) { if (!q.ses) { q.ses = true; Audio.lock(); } q.y += q.v * dt; }
      const y = yumus(k); kam(640, ara(400, 250, y), dikMi() ? ara(1050, 640, y) : ara(1640, 1000, y), ara(860, 445, y), ara(-0.09, 0.02, y));
      sayfaCiz(); drawTurret(); for (const q of l) if (q.ses) drawTarget(q, false); } },
    { sure: 3.5, yazi: 'Ortada bir mürekkep topu, üç damla da canın var.', gir() { damla = []; }, kare(k, t, dt) {
      ilerle(dt); turret.ang = -Math.PI / 2 + Math.sin(t * 2.2) * 0.8; kam(640, 612, 330, 250, ara(0.08, -0.05, yumus(k))); sayfaCiz(); drawTurret();
      for (let i = 0; i < 3; i++) { const u = oran((t - 0.8 - i * 0.5) / 0.38), x = 640 + (i - 1) * 64; if (!u) continue; if (u === 1 && !damla[i]) { damla[i] = true; Audio.link(i); ringAt(x, 548, PAL.pembe, 44); burst(x, 552, 6, [PAL.pembe], 90); } inkDrop(x, ara(380, 548, u * u), 15, PAL.pembe, true); } } },
    { sure: 4.2, yazi: 'Her harf bir mermi. Kelime bitince dağılır.', gir() { son = 0.7; a = kel(soyle('kelebek', 'butterfly'), 'normal', 735, 440); b = kel(soyle('çay', 'tea'), 'hizli', 530, 500); }, kare(k, t, dt) {
      ilerle(dt); a.y += 9 * dt; b.y += 6 * dt; const h = a.bitti ? b : a; if (t > son && !h.bitti) { sahneYaz(h); son = t + (h.bitti ? 0.5 : 0.2); }
      const y = yumus(k); kam(ara(680, 625, y), 560, 380, ara(370, 310, y), ara(0.06, -0.04, k)); sayfaCiz(); drawTurret(); mermiCiz();
      for (const q of [b, a]) if (!q.bitti) drawTarget(q, app.game.lock === q); ucanCiz(); } },
    { sure: 3.6, yazi: 'Onuncu dalgada koca bir atasözü bekliyor.', gir() { indi = false; a = kel(soyle('damlaya damlaya göl olur', 'practice makes perfect'), 'patron', 640, -160); Audio.wave(); }, kare(k, t, dt) {
      ilerle(dt); const u = oran(t / 1.6); a.y = ara(-160, 190, u * u); if (u === 1 && !indi) { indi = true; carp(640, 190, 340); }
      kam(640, ara(470, 270, yumus(u)), 600, 440, ara(-0.05, 0.03, k)); sayfaCiz(); golge(a.y + 95, u); drawTurret(); drawBoss(a, false); } },
  ], bitti, 0.5);
}
function golge(y, u) { ctx.globalAlpha = 0.55 * u; ctx.fillStyle = DOT_BLUE; ctx.beginPath(); ctx.ellipse(640, y, 400, 70, 0, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }

// 5. dalga (ters kelimeler) ve 10. dalga (patron): yalnız sefer ve sonsuzda, birer kez, dalga daha başlamadan
function tersSahnesi(bitti) {
  let l, son;
  sahneAc([{ sure: 4.6, yazi: 'Kelimeler ters basılıyor. Sen yine düz yaz.', gir() {
    son = 2.1; l = [['gölge', 'shadow', 640, 500, 0.7], ['fener', 'lantern', 480, 425, 0.95], ['sandal', 'boat', 800, 405, 1.15], ['mum', 'candle', 650, 335, 1.35]].map(([w, e, x, y, t0]) => kel(soyle(w, e), 'normal', x, y, { t0 }));
  }, kare(k, t, dt) {
    ilerle(dt); if (t > son && !l[0].bitti) { sahneYaz(l[0]); son = t + 0.26; }
    kam(ara(625, 645, yumus(k)), 503, dikMi() ? 530 : 450, ara(360, 410, k), ara(-0.1, 0.05, k)); sayfaCiz(); drawTurret(); mermiCiz();
    for (const q of l.slice().reverse()) {
      const u = oran((t - q.t0) / 0.6); if (u > 0.5 && q.kind === 'normal') { q.kind = 'ters'; Audio.shield(); } if (q.bitti) continue;
      ctx.save(); ctx.translate(q.x, 0); ctx.scale(Math.max(0.04, Math.abs(Math.cos(u * Math.PI))), 1); ctx.translate(-q.x, 0); drawTarget(q, app.game.lock === q); ctx.restore();   // kart kendi çevresinde döner, yazısı tersine çıkar
    }
    ucanCiz(); } }], bitti, 0.7);
}
function patronSahnesi(bitti) {
  const metin = app.game && app.game.boss ? app.game.boss.current : soyle('damlaya damlaya göl olur', 'practice makes perfect');
  let a = kel(metin, 'patron', 640, -200), l, indi = false, son = 0; const gen = Math.max(chipMetrics(a).w + 60, 520);
  sahneAc([
    { sure: 3.6, yazi: 'Onuncu dalga: sayfaya koca bir atasözü indi.', gir() { l = [['masa', 'table', 420, 250], ['kitap', 'lamp', 860, 270], ['kuş', 'bird', 560, 380], ['defter', 'paper', 760, 390]].map(([w, e, x, y]) => kel(soyle(w, e), 'normal', x, y)); }, kare(k, t, dt) {
      ilerle(dt); const u = oran((t - 0.5) / 0.75); a.y = ara(-200, 240, u * u * u); if (u === 1 && !indi) { indi = true; carp(640, 240, 420); Audio.kill(5, 0); burst(640, 280, 26, [PAL.lacivert, PAL.sari, PAL.pembe], 460); }
      if (indi) for (const q of l) { q.x += (q.x - 640) * dt * 5; q.y += (q.y - 160) * dt * 3; }   // çevredeki kelimeler savrulur
      kam(640, ara(300, 260, k), dikMi() ? gen + 60 : gen + 320, ara(420, 330, yumus(k)), ara(0.1, 0.02, k)); sayfaCiz(); if (u) golge(330, u); drawTurret(); for (const q of l) drawTarget(q, false); drawBoss(a, false); } },
    { sure: 3.6, yazi: 'Harf harf sök. Topa değerse sayfa biter.', gir() { a = kel(metin, 'patron', 640, 440); son = 0.9; }, kare(k, t, dt) {
      ilerle(dt); a.y += 26 * dt; if (t > son && a.typed < Math.min(9, metin.length - 1)) { sahneYaz(a); son = t + 0.24; }
      kam(640, 555, gen + ara(20, 60, k), ara(350, 400, yumus(k)), ara(-0.08, 0.02, k)); sayfaCiz(); golge(a.y + 90, 0.8); drawTurret(); mermiCiz(); drawBoss(a, app.game.lock === a); } },
  ], bitti, 0.7);
}

// kapanış: sefer her kazanıldığında; sayfa ilk kez dolduğunda. Sonuç ve rekor sahneden önce yazılmıştır.
function kapanis(kazandi, kalan, bitti) {
  if (kazandi) {
    const metin = patronMetni || soyle('damlaya damlaya göl olur', 'practice makes perfect'), px = 54, yazi = `900 ${px}px ${TITLE_FONT}`; let a, l = [], gen = 0, bas = 0;
    sahneAc([
      { sure: 3.3, yazi: 'Son harf de düştü, atasözü dağıldı.', gir() { a = kel(metin, 'patron', 640, 250, { typed: metin.length - 1 }); app.game.lock = a; }, kare(k, t, dt) {
        ilerle(t > 0.85 ? dt * 0.4 : dt); if (t > 0.7 && !a.bitti) sahneYaz(a); const g = Math.max(chipMetrics(a).w + 60, 520), y = yumus(oran((t - 0.7) / 2.4));
        kam(640, ara(280, 260, y), g + ara(40, 160, y), ara(300, 480, y), ara(-0.03, 0.07, y)); sayfaCiz(); drawTurret(); mermiCiz(); if (!a.bitti) drawBoss(a, true); ucanCiz(); } },
      { sure: 4, yazi: 'Sonra her harf yerine oturdu: sefer tamam.', gir() {   // dağılan harfler satır satır dizilir
        ctx.font = yazi; const satir = [], sinir = dikMi() ? 13 : 20; for (const w of metin.split(' ')) { const s = satir[satir.length - 1]; if (s && (s + ' ' + w).length <= sinir) satir[satir.length - 1] = s + ' ' + w; else satir.push(w); }
        l = []; gen = 0; satir.forEach((s, j) => { const w = ctx.measureText(s).width; let x = 640 - w / 2; gen = Math.max(gen, w); for (const h of s) { const c = ctx.measureText(h).width; if (h !== ' ') l.push({ h, x: x + c / 2, y: 330 + (j - (satir.length - 1) / 2) * px * 1.35, x0: Math.random() * W, y0: 60 + Math.random() * 600, r: (Math.random() - 0.5) * 5 }); x += c; } });
        l.alt = 330 + satir.length * px * 0.675 + 14; bas = Math.min(0.075, 2 / l.length);
      }, kare(k, t, dt) {
        ilerle(dt); const y = yumus(k); kam(640, 340, gen + ara(320, 110, y), ara(520, 330, y), ara(0.07, 0, y)); sayfaCiz();
        ctx.font = yazi; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        l.forEach((q, i) => { const u = oran((t - 0.3 - i * bas) / 0.5), e = 1 - Math.pow(1 - u, 3); if (u === 1 && !q.ses) { q.ses = true; if (i % 2 === 0) Audio.key(i % 8, i); }
          ctx.save(); ctx.translate(ara(q.x0, q.x, e), ara(q.y0, q.y, e)); ctx.rotate(q.r * (1 - e)); ctx.globalAlpha = 0.85; ctx.fillStyle = PAL.pembe; ctx.fillText(q.h, -2, -1.5); ctx.globalAlpha = 1; ctx.fillStyle = PAL.murekkep; ctx.fillText(q.h, 2, 2); ctx.restore(); });
        const c = oran((t - 2.95) / 0.35); if (c) { if (!l.cizgi) { l.cizgi = true; Audio.pick(); } ctx.fillStyle = PAL.pembe; ctx.fillRect(640 - gen / 2, l.alt, gen * yumus(c), 7); } } },
    ], bitti, 0.6);
    return;
  }
  const hv = Ortak.en ? D.BUCKETS_EN : D.BUCKETS, l = []; let son = 0;
  for (let i = 0; i < 34; i++) { const w = i < kalan.length ? kalan[i] : soyle(D.BUCKETS.o[i * 7 % D.BUCKETS.o.length], hv.o[i * 7 % hv.o.length]), h = i * 2.4, r = 60 + Math.sqrt(i / 34) * 560; l.push(kel(w, i % 6 === 3 ? 'hizli' : 'normal', 640 + Math.cos(h) * r * 0.92, 560 - Math.abs(Math.sin(h)) * r * 0.9 + (i % 3) * 30, { t0: 0.35 + i * 0.075, don: Math.sin(i * 5.1) * 0.35 })); }
  const yigin = t => { for (const q of l) { const u = oran((t - q.t0) / 0.22); if (!u) continue; if (u === 1 && !q.ses) { q.ses = true; if (performance.now() - son > 90) { son = performance.now(); Audio.key(3, 0); } } ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.don * u); const b = ara(2.1, 1.15, u); ctx.scale(b, b); ctx.translate(-q.x, -q.y); drawTarget(q, false); ctx.restore(); } };
  sahneAc([
    { sure: 3.6, yazi: 'Sayfa doldu: kelimeler üst üste yığıldı.', gir() { Audio.hurt(); }, kare(k, t, dt) {
      ilerle(dt); const y = yumus(k); kam(640, ara(600, 400, y), dikMi() ? ara(330, 760, y) : ara(520, 1400, y), ara(260, 760, y), ara(-0.06, 0.05, y)); sayfaCiz(); drawTurret(); yigin(t); } },
    { sure: 3.8, yazi: 'Olsun. Altından tertemiz bir sayfa çıkar.', kare(k, t, dt) {
      ilerle(dt); const u = yumus(oran((t - 0.5) / 1.5)), y = yumus(k); if (u && !l.cekti) { l.cekti = true; Audio.wave(); } if (u === 1 && !l.temiz) { l.temiz = true; Audio.pick(); }
      kam(640, ara(420, 560, y), dikMi() ? ara(760, 420, y) : ara(1400, 700, y), ara(780, 400, y), 0.05 * (1 - y)); sayfaCiz(true); drawTurret();
      if (u < 1) { ctx.save(); ctx.translate(-2300 * u, 160 * u); ctx.rotate(-0.22 * u); ctx.fillStyle = 'rgba(60,45,25,.25)'; ctx.fillRect(14, 18, W, H); ctx.drawImage(PAPER, 0, 0); drawTurret(); yigin(99); ctx.restore(); }
      if (t > 2.2) { if (!l.yeni) { l.yeni = kel(soyle('tekrar', 'again'), 'normal', 640, 300); Audio.lock(); } l.yeni.y = ara(300, 490, yumus(oran((t - 2.2) / 1.3))); drawTarget(l.yeni, false); } } },
  ], bitti, 0.6);
}
const tekKisi = () => !DEV && (app.mode === 'sefer' || app.mode === 'sonsuz');   // günlük, düello ve eşlide sahne çıkmaz
window.__sahne = { giris: () => girisSahnesi(() => { }), ters: () => tersSahnesi(() => { }), patron: () => patronSahnesi(() => { }), son: k => kapanis(k, [], () => { }) };

// ------------------------------------------------------------------ market: mürekkep ve altın harf. Donanım yalnız sefer ve sonsuzda; günlük, düello ve eşlide herkes eşit.
const PAKET = {
  deniz: ['dalga martı liman yelken pusula fener kaptan balina yunus ahtapot midye mercan yosun kumsal kürek çapa rıhtım tekne vapur denizci denizkızı korsan hazine fırtına poyraz lodos köpük istiridye vatoz karides ıstakoz levrek palamut hamsi olta güverte dümen dalgıç yakamoz sandal iskele batık girdap körfez',
    'wave gull harbor sail compass lantern captain whale dolphin octopus mussel coral seaweed beach paddle anchor pier boat ferry sailor mermaid pirate treasure storm breeze tide foam oyster stingray shrimp lobster salmon tuna herring hook deck rudder diver shipwreck raft dock whirlpool bay lagoon'],
  uzay: ['yıldız gezegen roket uydu kuyruklu galaksi yörünge meteor krater astronot teleskop kapsül mekik güneş dünya merkür venüs satürn jüpiter neptün plüton ay tutulma karadelik nebula ışıkyılı evren kozmos rasathane robot sinyal anten yerçekimi atmosfer kutup ufuk göktaşı istasyon fırlatma keşif gezgin',
    'star planet rocket satellite comet galaxy orbit meteor crater astronaut telescope capsule shuttle sun earth mercury venus saturn jupiter neptune pluto moon eclipse blackhole nebula lightyear universe cosmos observatory robot signal antenna gravity atmosphere pole horizon asteroid station launch explore rover'],
  mutfak: ['mercimek pilav börek baklava lahmacun pide köfte dolma sarma mantı simit peynir zeytin yoğurt ayran turşu bulgur nohut fasulye patlıcan domates biber soğan sarımsak maydanoz nane kekik tarçın karanfil tencere tava kepçe oklava fırın hamur çorba reçel helva lokum kadayıf künefe menemen çaydanlık',
    'lentil rice pastry baklava pizza bread meatball dolma noodle dumpling bagel cheese olive yogurt butter pickle wheat chickpea bean eggplant tomato pepper onion garlic parsley mint thyme cinnamon clove saucepan skillet ladle roller oven dough soup jam pudding candy muffin pancake omelette teapot'],
};
function paketListe() { const p = Market.takili('paket'); if (!p) return null; const l = PAKET[p.id][Ortak.en ? 1 : 0].split(' '); return [].concat(Ortak.en ? D.WORDS_EN : D.WORDS, l, l, l, l, l, l); }   // ortak kelimelerin arasına sık sık karışır
function donanim(mode) {
  if (mode !== 'sefer' && mode !== 'sonsuz') return null; const h = id => Market.hazir(id) ? 1 : 0;
  return { can: Market.sahip('kalin'), yavas: Market.sahip('yay') * 0.04, silgi: Market.sahip('silgi'), roket: h('roket'), kum: h('kum'), yedek: h('yedek') };
}
function yaridaYaz() {   // oyun yarıda kalırsa kazanılan mürekkep ve geçilen rekor kaybolmaz
  const g = app.game, k = rekorAdi(app.mode); if (DEV || app.screen !== 'oyun' || !g) return;
  if (!g.resumed && app.mode !== 'duello' && g.score > (save.best[k] || 0)) save.best[k] = g.score;
  kazancYaz(); persist();
}
function kazancYaz() {
  const k = app.kazanc; if (!k || DEV || app.mode === 'duello') return;
  save.murekkep += k.m; save.basilan += k.m; save.altin += k.a; k.tm += k.m; k.ta += k.a; k.m = k.a = 0; persist();
}
if (!Number.isFinite(save.murekkep)) { const b = Object.values(save.best).filter(Number.isFinite); save.murekkep = save.basilan = Math.min(300, Math.round(b.reduce((a, c) => a + c, 0) / 300)); save.altin = Math.min(4, b.length); }   // eski kayıt: rekorlar sayılır
save.market = Market.kayit(save.market);
const PAL0 = Object.assign({}, PAL);
function gorunumKur() {
  const m = Market.takili('murekkep'), k = Market.takili('kagit'), t = Market.takili('uc'), ad = (m ? m.id : '') + '|' + (k ? k.id : '');
  topAdi = t ? t.id : ''; if (ad === gorunumAdi) return; gorunumAdi = ad;
  Object.assign(PAL, PAL0, m ? m.pal : null); [kagitUst, kagitAlt] = k ? k.kagit : ['#f6eedd', '#ece0c7'];
  kagitRgb = [1, 3, 5].map(i => parseInt(kagitUst.substr(i, 2), 16)).join(); document.body.style.background = document.documentElement.style.background = k ? k.kagit[2] : '';
  noktaKur(); kagitKur(); klavyeRenk();
}
const ikiRenk = p => `linear-gradient(120deg,${p.pembe} 50%,${p.lacivert} 50%)`;
const MUREKKEP = { bahce: { lacivert: '#1f6b4a', pembe: '#ff7f45', pembeYazi: '#ab3f14' }, uzum: { lacivert: '#5b3a9c', pembe: '#f29a1f', pembeYazi: '#8f4c00' }, gazete: { lacivert: '#40424c', pembe: '#e23b32', pembeYazi: '#b3201a' } };
Market.kur({
  adim: 40, seviyeAd: ['Usta derecesi', 'Printer rank'], paralar: [{ id: 'murekkep', ad: ['mürekkep', 'ink'], renk: '#3056a8', gorsel: 'market/p-murekkep.webp' }, { id: 'altin', ad: ['altın harf', 'gold letters'], renk: '#d9961a', gorsel: 'market/p-altin.webp' }],
  renk: { perde: 'rgba(31,33,64,.6)', zemin: '#fffaf0', kart: 'rgba(227,213,184,.38)', cizgi: 'rgba(31,33,64,.3)', metin: '#1f2140', vurgu: '#ff7d9d', vurguYazi: '#1f2140', uyari: '#b3243f' },
  gruplar: [{ id: 'makine', ad: ['Baskı makinesi', 'Printing press'], not: ['Kalıcıdır; sefer ve sonsuzda çalışır. Günlük, düello ve eşlide herkes eşittir.', 'Permanent; works in campaign and endless. Daily, duel and coop stay equal.'] }, { id: 'cekmece', ad: ['Harf çekmecesi', 'Type drawer'], not: ['Oyun başına her birinden en çok bir tane, sefer ve sonsuzda.', 'At most one of each per run, in campaign and endless.'] }, { id: 'paket', ad: ['Kelime paketleri', 'Word packs'], not: ['Paketin kelimeleri sık sık karşına çıkar. Günlükte ve kendi listende kapalıdır.', 'Pack words show up often. Off in the daily run and with your own list.'] }, { id: 'murekkep', ad: ['Mürekkep renkleri', 'Ink colours'] }, { id: 'kagit', ad: ['Kâğıtlar', 'Papers'] }, { id: 'uc', ad: ['Kalem uçları', 'Pen nibs'] }],
  nasil: ['Her kelime 1, sekiz harf ve üstü 2 mürekkep verir; biten her dalga 3 ekler. Altın harf 3. dalgadan sonra hatasız biten dalgadan (1) ve patrondan (2) gelir. Kendi listenle yalnız mürekkep kazanılır, düelloda kazanç yoktur.', 'Each word gives 1 ink, words of eight letters or more give 2; every finished wave adds 3. Gold letters come from flawless waves from wave 3 on (1) and from the boss (2). Your own list earns ink only, duels earn nothing.'],
  urunler: [
    { id: 'yay', grup: 'makine', kd: 'n', tur: 'kademe', ikon: 'saat', ad: ['Gevşek yay', 'Loose spring'], acik: ['Kelimeler her kademede %4 yavaş gelir.', 'Words come 4% slower per tier.'], fiyat: [{ murekkep: 50 }, { murekkep: 130 }, { murekkep: 260 }], sv: [1, 4, 7] },
    { id: 'silgi', grup: 'makine', kd: 'n', tur: 'kademe', ikon: 'tas', ad: ['Silgi', 'Eraser'], acik: ['Her dalgada kademe başına bir yanlış tuş seriyi bozmaz.', 'One wrong key per tier does not break your streak each wave.'], fiyat: [{ murekkep: 40 }, { murekkep: 120 }], sv: [2, 5] },
    { id: 'kalin', grup: 'makine', kd: 'n', tur: 'kademe', ikon: 'kitap', ad: ['Kalın kâğıt', 'Thick paper'], acik: ['Oyuna kademe başına bir can fazlasıyla başlarsın.', 'Start with one extra life per tier.'], fiyat: [{ murekkep: 80 }, { murekkep: 220, altin: 3 }], sv: [3, 6] },
    { id: 'roket', grup: 'cekmece', tur: 'stok', max: 3, ikon: 'alev', ad: ['Mürekkep roketi', 'Ink rocket'], acik: ['Enter: en yakın üç kelimeyi patlatır.', 'Enter: blows up the three nearest words.'], fiyat: [{ murekkep: 35 }], sv: [2] },
    { id: 'kum', grup: 'cekmece', kd: 'n', tur: 'stok', max: 3, ikon: 'saat', ad: ['Kum saati', 'Hourglass'], acik: ['Tab ya da ekrandaki düğme: kelimeler 5 saniye durur, sen yazmaya devam edersin.', 'Tab or the on-screen button: words stop for 5 seconds while you keep typing.'], fiyat: [{ altin: 2 }], sv: [3] },
    { id: 'yedek', grup: 'cekmece', kd: 'n', tur: 'stok', max: 2, ikon: 'kalp', ad: ['Yedek sayfa', 'Spare page'], acik: ['Son canın gidince sayfa temizlenir, bir canla sürersin.', 'When your last life goes the page is cleared and you go on with one life.'], fiyat: [{ altin: 4 }], sv: [5] },
    { id: 'deniz', grup: 'paket', yer: 'paket', ikon: 'kutu', ad: ['Deniz paketi', 'Sea pack'], acik: ['martı, pusula, yakamoz…', 'gull, compass, lagoon…'], fiyat: [{ murekkep: 70 }], sv: [2] },
    { id: 'uzay', grup: 'paket', kd: 'n', yer: 'paket', ikon: 'yildiz', ad: ['Uzay paketi', 'Space pack'], acik: ['yörünge, karadelik, gezgin…', 'orbit, blackhole, rover…'], fiyat: [{ murekkep: 120 }], sv: [4] },
    { id: 'mutfak', grup: 'paket', kd: 'a', yer: 'paket', ikon: 'alev', ad: ['Mutfak paketi', 'Kitchen pack'], acik: ['mantı, oklava, künefe…', 'dumpling, ladle, teapot…'], fiyat: [{ altin: 5 }], sv: [5] },
    { id: 'bahce', grup: 'murekkep', yer: 'murekkep', pal: MUREKKEP.bahce, renk: ikiRenk(MUREKKEP.bahce), ad: ['Bahçe', 'Garden'], acik: ['Yaprak yeşili ve portakal.', 'Leaf green and orange.'], fiyat: [{ murekkep: 60 }], sv: [2] },
    { id: 'uzum', grup: 'murekkep', kd: 'n', yer: 'murekkep', pal: MUREKKEP.uzum, renk: ikiRenk(MUREKKEP.uzum), ad: ['Üzüm', 'Grape'], acik: ['Mor ve kehribar.', 'Purple and amber.'], fiyat: [{ murekkep: 110 }], sv: [4] },
    { id: 'gazete', grup: 'murekkep', kd: 'a', yer: 'murekkep', pal: MUREKKEP.gazete, renk: ikiRenk(MUREKKEP.gazete), ad: ['Gazete', 'Newspaper'], acik: ['Kurşun grisi ve manşet kırmızısı.', 'Lead grey and headline red.'], fiyat: [{ murekkep: 160, altin: 1 }], sv: [6] },
    { id: 'nane', grup: 'kagit', yer: 'kagit', kagit: ['#ecf4e6', '#d6e5cc', '#bccdb2'], renk: '#d6e5cc', ad: ['Nane kâğıdı', 'Mint paper'], acik: ['Gözü dinlendirir.', 'Easy on the eyes.'], fiyat: [{ murekkep: 50 }], sv: [1] },
    { id: 'gok', grup: 'kagit', kd: 'n', yer: 'kagit', kagit: ['#e9f1f8', '#cfdeec', '#b3c4d4'], renk: '#cfdeec', ad: ['Mektup kâğıdı', 'Airmail paper'], acik: ['Uçakla gelmiş gibi mavi.', 'Blue as if it came by air.'], fiyat: [{ murekkep: 90 }], sv: [3] },
    { id: 'gul', grup: 'kagit', kd: 'a', yer: 'kagit', kagit: ['#fbeae4', '#efd5cb', '#d8b9ae'], renk: '#efd5cb', ad: ['Gül kâğıdı', 'Rose paper'], acik: ['Eski defterlerin arka sayfası.', 'The last page of an old notebook.'], fiyat: [{ murekkep: 130 }], sv: [5] },
    { id: 'dolma', grup: 'uc', kd: 'n', yer: 'uc', ikon: 'firca', ad: ['Dolma kalem', 'Fountain pen'], acik: ['Namlunun yerine kalem ucu.', 'A nib instead of the barrel.'], fiyat: [{ murekkep: 100 }], sv: [3] },
    { id: 'altin', grup: 'uc', kd: 'e', yer: 'uc', ikon: 'yildiz', ad: ['Altın uç', 'Golden nib'], acik: ['Son atasözünü bitirenin kalemi.', 'The pen of those who finished the last proverb.'], fiyat: [{}], sv: [1], kosul: () => save.seferBitti > 0 ? null : ['Önce seferi bitir', 'Finish the campaign first'] },
  ].map(u => ({ ...u, gorsel: 'market/' + u.id + '.webp' })),   // her ürünün oyunun kendi çizimiyle resmi
  kayit: () => save.market, kaydet: persist, xp: () => save.basilan, cuzdan: () => ({ murekkep: save.murekkep, altin: save.altin }), ode: f => { save.murekkep -= f.murekkep || 0; save.altin -= f.altin || 0; },
  ses: t => { Audio.init(); if (t === 'al') Audio.pick(); else Audio.ui(); }, degisti: gorunumKur, acildi: () => { app.menuTyped = ''; inputBox.blur(); }, kapandi: focusInput,
});

// ------------------------------------------------------------------ gelistirici: demo oyuncu ve sahneler
// ?demo=60 -> dakikada ~60 kelime hizinda, gercek key() yolundan yazan oyuncu (ekran goruntusu ve olcum icin)
let demo = null;
function makeDemo(wpm, acc) {
  const cps = wpm * 5 / 60;
  let t = 0.5;
  return {
    update(dt) {
      const g = app.game;
      if (!g) return;
      if (g.state === 'break') { if (params.get('secme') === '0') return; t -= dt; if (t <= 0) { const c = g.choices[0]; for (const ch of g.soz(c)) g.key(ch); handleEvents(); t = 0.8; } return; }
      if (g.state !== 'wave') return;
      t -= dt;
      while (t <= 0) {
        t += 1 / cps * (0.7 + Math.random() * 0.6);
        let tgt = g.lock;
        if (!tgt) {
          const list = g.targets.filter(x => x.kind !== 'patron' || g.targets.length === 1).sort((a, b) => b.y - a.y);
          tgt = list[0] || g.boss;
          if (!tgt || tgt.age < 0.35) return;
        }
        const ch = Math.random() < acc ? tgt.next : 'q';
        gameKey({ key: ch, code: '', shiftKey: false, getModifierState: () => false }, ch);   // oyuncu tuşuyla aynı yol
      }
    },
  };
}
window.__dizgi = { app, D, newGame, startMode, save, get fps() { return app.fps; } };
window.__durum = () => app.screen === 'oyun' ? (app.paused ? 'pause' : 'play') : app.screen === 'son' || app.screen === 'duello_son' ? 'result' : app.screen; window.__ses = () => Audio.durum(); window.__kutular = () => tam ? hitboxes.filter(k => k.s).map(k => ({ s: Ortak.T(k.s), x: k.x + k.w / 2, y: k.y + k.h / 2, w: k.w, h: k.h })) : []; window.__sahne = { giris: () => girisSahnesi(() => { }) };
if (params.has('demo')) {
  const wpm = Number(params.get('demo')) || 55;
  demo = makeDemo(wpm, Number(params.get('isabet') || 0.97));
  Audio.apply();
  newGame(params.get('mod') || 'sefer', Number(params.get('tohum') || 7));
  const startWave = Number(params.get('dalga') || 1);
  if (startWave > 1) { app.game.state = 'break'; app.game.wave = startWave - 1; app.game.choices = [D.UPGRADES[0]]; app.game.choose('sakin'); handleEvents(); }
}
if (params.get('sahne') === 'ayar') app.screen = 'ayar';
if (params.get('sahne') === 'duello') startMode('duello');
if (params.has('ileri')) {         // ?ileri=12 -> acilista 12 sn ileri sar (ekran goruntusu icin)
  const n = Math.round(Number(params.get('ileri')) * 60);
  for (let i = 0; i < n; i++) update(1 / 60);
}
// dil, ses seviyesi, paylaşma
Ortak.kur({ adres: 'https://furkiozknn.github.io/dizgi/', kaynak: ['Abstraction · FREE Music Loop Bundle · tallbeard.itch.io · CC0', 'Work With Sounds / Konrad Gutkowski · Typewriter · commons.wikimedia.org · CC BY 4.0', 'Work With Sounds / Technical Museum of Slovenia · Printing machine Tiegel · commons.wikimedia.org · CC BY 4.0', '_stubb · Typewriter ding · freesound.org · CC0', 'ci · 400 Sounds Pack · ci.itch.io · CC0', 'Mak · Camera Sounds Pack · makvocc.itch.io · CC0', 'Kenney · Splat Pack · kenney-assets.itch.io · CC0'], menude: () => !Sahne.acik && !Market.acik && (app.screen === 'menu' || app.screen === 'ayar'),
  ana: () => app.screen === 'menu' && !listeAcikMi, oyunda: () => app.screen === 'oyun' && !app.paused, geri: () => { if (app.screen === 'oyun' && app.paused) { anaMenu(); Audio.ui(); return true; } return false; }, gizlilik: window.GIZLILIK,
  paylas: () => !Sahne.acik && !Market.acik && app.screen === 'son' && app.endInfo ? shareString() : '' });
Ortak.degisti = () => { app.menuTyped = ''; app.menuSel = 0; for (const t of app.game && app.game.targets || []) t.dizi = null; };
gorunumKur(); resize(); kagitKur(); klavyeRenk();
requestAnimationFrame(frame);
focusInput();
window.addEventListener('focus', focusInput);
})();
