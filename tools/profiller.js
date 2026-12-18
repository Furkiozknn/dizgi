// Dizgi oyuncu profilleri: node tools/profiller.js [tohum_sayisi]
// Her profil gercek key() yolundan yazar: hedef secme gecikmesi, harf araligi (k/dk), hata olasiligi.
'use strict';
const D = require('../mantik.js');

const PROFILES = {
  acemi:      { wpm: 18, acc: 0.88, react: 0.9, trErr: 0.10, desc: 'yeni başlayan, iki parmak' },
  ortalama:   { wpm: 35, acc: 0.93, react: 0.6, trErr: 0.04, desc: 'gündelik yazan' },
  hizli:      { wpm: 60, acc: 0.95, react: 0.4, trErr: 0.02, desc: 'on parmak, hızlı' },
  usta:       { wpm: 95, acc: 0.98, react: 0.3, trErr: 0.01, desc: 'yarışmacı' },
  dikkatsiz:  { wpm: 70, acc: 0.84, react: 0.3, trErr: 0.05, desc: 'hızlı ama çok hata' },
  titiz:      { wpm: 25, acc: 0.995, react: 0.8, trErr: 0.0, desc: 'yavaş, hatasız' },
  yabanci:    { wpm: 45, acc: 0.95, react: 0.5, trErr: 0.45, desc: 'Türkçe Q olmayan klavye, karaktersiz kapalı' },
  yabanci_tk: { wpm: 45, acc: 0.95, react: 0.5, trErr: 0.45, ascii: true, desc: 'aynı oyuncu, karaktersiz kelimeler açık' },
  acemi_rahat: { wpm: 18, acc: 0.88, react: 0.9, trErr: 0.10, relaxed: true, desc: 'acemi, rahat tempo açık' },
  titiz_rahat: { wpm: 25, acc: 0.995, react: 0.8, trErr: 0.0, relaxed: true, desc: 'titiz, rahat tempo açık' },
};

function play(name, prof, seed, mode) {
  const g = new D.Game({ mode: mode || 'sefer', seed, ascii: !!prof.ascii, relaxed: !!prof.relaxed });
  const r = D.rng(seed * 31 + 7);
  const cps = prof.wpm * 5 / 60;
  g.start();
  // 2b varsayimsal harcama (yalniz test): boost = baslangic guclendirmesi, revive = devam hakki sayisi
  if (prof.boost) for (const id of prof.boost) g.upgrades[id] = (g.upgrades[id] || 0) + 1;
  let revives = prof.revive || 0, revUsed = 0;
  const dt = 1 / 30;
  let wait = prof.react, lockAge = 0;
  let maxQuiet = 0, quiet = 0, lastEventT = 0;
  const waveTimes = [];
  let waveStart = 0;
  while (g.state !== 'won' && g.state !== 'over' && g.time < 1800) {
    g.update(dt);
    if (g.state === 'over' && revives > 0) {   // devam hakki: ekran temizlenir, 1 canla surer
      revives--; revUsed++; g.state = 'wave'; g.lives = 1; g.targets = g.targets.filter(t => t.kind === 'patron'); g.lock = null;
    }
    for (const e of g.drain()) {
      if (e.t === 'wave') waveStart = g.time;
      if (e.t === 'break' || e.t === 'won') waveTimes.push(g.time - waveStart);
      if (e.t === 'kill' || e.t === 'spawn' || e.t === 'wave') { quiet = 0; }
    }
    quiet += dt; maxQuiet = Math.max(maxQuiet, quiet);
    if (g.state === 'break') { // yukseltme: rastgele birini yazar
      const c = g.choices[r.int(g.choices.length)];
      for (const ch of g.norm(c.word)) g.key(ch);
      wait = prof.react;
      continue;
    }
    if (g.state !== 'wave') continue;
    wait -= dt;
    while (wait <= 0) {
      let t = g.lock;
      if (!t) {
        const vis = g.targets.filter(x => x.y > 10 && (x.kind !== 'patron' || g.targets.length === 1 || r() < 0.08));
        vis.sort((a, b) => b.y - a.y);
        t = vis[0];
        if (!t) { wait = 0.1; break; }
        wait += prof.react * 0.5;           // goz hedefi bulur
      }
      const want = t.next;
      let ch = want;
      const trChar = /[çğıöşü]/.test(want);
      if (r() > prof.acc || (trChar && r() < prof.trErr)) ch = trChar ? D.fold(want) : 'qwxz'[r.int(4)];
      if (trChar && prof.trErr > 0.3 && !prof.ascii) ch = D.fold(want);   // klavyesinde o harf yok
      g.key(ch);
      wait += 1 / cps * (0.6 + r() * 0.8);
      if (g.state !== 'wave') break;
    }
  }
  const st = g.stats();
  return Object.assign(st, { time: g.time, maxQuiet, revUsed, avgWave: waveTimes.length ? waveTimes.reduce((a, b) => a + b, 0) / waveTimes.length : 0 });
}

const N = Number(process.argv[2] || 8);
const mode = process.argv[3] || 'sefer';
// node tools/profiller.js 8 sefer harcama -> ayni beceri (ortalama), uc harcama duzeyi (2b, varsayimsal)
const LIST = process.argv[4] === 'harcama' ? {
  bedava: Object.assign({}, PROFILES.ortalama),
  az: Object.assign({}, PROFILES.ortalama, { revive: 1 }),
  bol: Object.assign({}, PROFILES.ortalama, { revive: 99, boost: ['sakin', 'sakin', 'kalkan', 'ritim'] }),
} : PROFILES;
console.log(`mod=${mode} tohum=${N}`);
console.log('profil      | bitiren | ort.dalga | k/dk | isabet | puan    | sure dk | en uzun bos sn | dalga sn | devam');
for (const [name, prof] of Object.entries(LIST)) {
  const res = [];
  for (let s = 1; s <= N; s++) res.push(play(name, prof, 1000 + s, mode));
  const avg = k => res.reduce((a, b) => a + b[k], 0) / res.length;
  const won = res.filter(x => x.won).length;
  console.log(`${name.padEnd(11)} | ${String(won).padStart(3)}/${N}   | ${avg('wave').toFixed(1).padStart(9)} | ${avg('wpm').toFixed(0).padStart(4)} | ${avg('acc').toFixed(0).padStart(5)}% | ${avg('score').toFixed(0).padStart(7)} | ${(avg('time') / 60).toFixed(1).padStart(7)} | ${avg('maxQuiet').toFixed(1).padStart(14)} | ${avg('avgWave').toFixed(0).padStart(5)} | ${avg('revUsed').toFixed(1)}`);
}
