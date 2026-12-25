// Dizgi mantik testleri: node tests/test.js
'use strict';
const D = require('../mantik.js');
let passed = 0, failed = 0;
function ok(c, what) { if (c) passed++; else { failed++; console.log('  BASARISIZ: ' + what); } }
function test(name, fn) {
  const f0 = failed;
  try { fn(); } catch (e) { failed++; console.log('  HATA: ' + (e.stack || e)); }
  console.log((failed === f0 ? 'GECTI  ' : 'KALDI  ') + name);
}

// Yardimci: hedefin kalanini dogru yaz
function finish(g, t) {
  let guard = 0;
  while (g.targets.includes(t) && t.typed < t.current.length && guard++ < 300) { if (g.lock !== t) g.lock = t; g.key(t.next); }
}

test('turkce_harf', () => {
  ok(D.trLower('I') === 'ı' && D.trLower('İ') === 'i', 'I->ı, İ->i');
  ok(D.trUpper('i') === 'İ' && D.trUpper('ı') === 'I', 'i->İ, ı->I');
  ok(D.trLower('ÇĞÖŞÜ') === 'çğöşü', 'buyuk Turkce harfler');
  ok(D.fold('çağrışım ötüş') === 'cagrisim otus', 'Turkce karaktersiz donusum');
  ok(D.hasTr('ışık') && !D.hasTr('kalem'), 'Turkce harf algilama');
});

test('kelime_listesi', () => {
  ok(D.WORDS.length >= 300, 'en az 300 kelime: ' + D.WORDS.length);
  ok(D.WORDS.every(w => w === D.trLower(w) && /^[a-zçğıöşü ]+$/.test(w)), 'hepsi kucuk harf, yalniz Turkce alfabe');
  for (const k of ['k', 'o', 'u', 'c']) ok(D.BUCKETS[k].length >= 25, 'kova dolu: ' + k + ' ' + D.BUCKETS[k].length);
  ok(D.WORDS.filter(D.hasTr).length > 100, 'Turkce harfli kelime cok');
  ok(D.WORDS_EN.length >= 400 && D.WORDS_EN.every(w => /^[a-z]+$/.test(w)), 'İngilizce kelimeler: ' + D.WORDS_EN.length);
  ok(Object.values(D.BUCKETS_EN).every(b => b.length >= 60), 'her uzunlukta yeterince İngilizce kelime');
  ok(D.SENTENCES_EN.length >= 12 && D.SHORT_EN.length >= 4 && D.SENTENCES_EN.every(s => /^[a-z ]+$/.test(s)), 'İngilizce atasözleri');
  ok(new Set(D.UPGRADES.map(u => u.en)).size === D.UPGRADES.length, 'güçlendirmelerin İngilizcesi var');
  { const g = new D.Game({ mode: 'sefer', seed: 7, dil: 'en' }); g.start(); for (let i = 0; i < 400; i++) g.update(1 / 60);
    ok(g.targets.length > 0 && g.targets.every(t => D.WORDS_EN.includes(t.text)), 'İngilizce oyunda İngilizce kelime gelir');
    const h = g.targets[0].text[0].toUpperCase(); ok(g.key(h), 'büyük harf de tutar: ' + h); }
  ok(D.SENTENCES.length >= 12 && D.SHORT_SENTENCES.length >= 4, 'patron cumleleri');
  ok(D.UPGRADES.every(u => !D.hasTr(u.word)), 'yukseltme kelimeleri her klavyede yazilir');
});

test('tohum_ayni_dizi', () => {
  const run = seed => {
    const g = new D.Game({ mode: 'sefer', seed });
    g.start();
    const seen = [];
    for (let i = 0; i < 600; i++) { g.update(0.05); for (const t of g.targets) if (!seen.includes(t.text)) seen.push(t.text); g.targets.slice().forEach(t => g.remove(t)); }
    return seen.join(',');
  };
  ok(run(42) === run(42), 'ayni tohum ayni kelimeler');
  ok(run(42) !== run(43), 'farkli tohum farkli kelimeler');
  ok(D.dailySeed({ y: 2026, m: 12, d: 18 }) === 20261218, 'gunluk tohum');
});

test('kilit_ve_vurus', () => {
  const g = new D.Game({ seed: 1 });
  g.start();
  g.targets.length = 0; g.queue = [];
  const a = new D.Target('elma', 'normal', 300, 100, 10);
  const b = new D.Target('ekmek', 'normal', 600, 300, 10);   // ayni ilk harf, daha yakin
  g.targets.push(a, b);
  ok(g.key('e') && g.lock === b, 'ilk harf en yakin hedefe kilitlendi');
  ok(!g.key('x') && g.lock === b && g.combo === 0, 'yanlis tus: kilit kalir, seri bozulur');
  ok(g.key('K') && b.typed === 2, 'buyuk harf de kabul');
  g.key('m'); g.key('e'); g.key('k');
  ok(!g.targets.includes(b) && g.lock === null && g.words === 1, 'kelime bitti, patladi, kilit acildi');
  ok(g.key('e') && g.lock === a, 'siradaki hedefe gecis');
  ok(g.unlock() && g.lock === null, 'geri al ile kilit birakilir');
  const ev = g.drain().map(e => e.t);
  ok(ev.includes('hit') && ev.includes('kill') && ev.includes('miss') && ev.includes('lock'), 'olaylar uretildi');
});

test('turkce_kelime_yazimi', () => {
  const g = new D.Game({ seed: 2 });
  g.start(); g.targets.length = 0; g.queue = [];
  const t = new D.Target('ışık', 'normal', 500, 200, 10);
  g.targets.push(t);
  ok(g.key('I'), 'Turkce klavyede Shift+ı = I -> ı olarak eslesti');
  ok(g.key('ş') && g.key('ı') && g.key('k') && g.words === 1, 'ş ı k yazildi');
  const t2 = new D.Target('incir', 'normal', 500, 200, 10);
  g.targets.push(t2);
  ok(!g.key('ı'), 'ı ile i karismaz');
  ok(g.key('İ') && g.lock === t2, 'İ -> i');
  // Ingilizce klavye + CapsLock: I gelir, alternatif i kabul
  const g2 = new D.Game({ seed: 3 });
  g2.start(); g2.targets.length = 0; g2.queue = [];
  g2.targets.push(new D.Target('il', 'normal', 500, 200, 10));
  ok(g2.key('I', 'i') && g2.lock && g2.lock.typed === 1, 'CapsLock alternatifi');
});

test('turkce_karaktersiz', () => {
  const g = new D.Game({ seed: 4, ascii: true });
  g.start();
  for (let i = 0; i < 400; i++) g.update(0.1);
  ok(g.targets.every(t => !D.hasTr(t.current)), 'ekranda Turkce harf yok');
  g.targets.length = 0; g.queue = []; g.state = 'wave'; g.lives = 3;
  const t = new D.Target(g.norm('çiçek'), 'normal', 500, 200, 10);
  g.targets.push(t);
  ok(t.text === 'cicek', 'kelime donustu');
  ok(g.key('ç') && g.key('i') && g.key('c'), 'Turkce harf yazan da dogru sayilir');
});

test('kalkan_ve_ters', () => {
  const g = new D.Game({ seed: 5 });
  g.start(); g.targets.length = 0; g.queue = [];
  const t = new D.Target('kalem', 'kalkan', 500, 200, 10, { shield: 'top' });
  g.targets.push(t);
  ok(t.current === 'top', 'once kalkan yazilir');
  g.key('t'); g.key('o'); g.key('p');
  ok(g.targets.includes(t) && t.shield === null && t.current === 'kalem' && t.typed === 0, 'kalkan kirildi, kelime acildi');
  finish(g, t);
  ok(!g.targets.includes(t), 'kalkanli hedef patladi');
  const r = new D.Target('deniz', 'ters', 500, 200, 10);
  ok(r.display === 'zined' && r.current === 'deniz', 'ters gosterilir, duz yazilir');
});

test('dalga_akisi', () => {
  const g = new D.Game({ mode: 'sefer', seed: 9 });
  g.start();
  ok(g.state === 'wave' && g.wave === 1, 'ilk dalga basladi');
  // botsuz: her hedefi dogdugu an yaz
  let guard = 0;
  while (g.state === 'wave' && guard++ < 20000) { g.update(0.05); for (const t of g.targets.slice()) finish(g, t); }
  ok(g.state === 'break' && g.choices.length === 3, 'dalga arasi uc secenek');
  const c = g.choices[0];
  for (const ch of c.word) g.key(ch);
  ok(g.state === 'wave' && g.wave === 2 && g.upgrades[c.id] === 1, 'kelime yazilarak secildi: ' + c.id);
  // tum seferi bitir
  guard = 0;
  while (g.state !== 'won' && g.state !== 'over' && guard++ < 200000) {
    g.update(0.05);
    if (g.state === 'break') { for (const ch of g.choices[0].word) g.key(ch); continue; }
    for (const t of g.targets.slice()) if (t.kind !== 'patron' || g.targets.length === 1) finish(g, t);
    if (g.boss && g.targets.length) finish(g, g.boss);
  }
  ok(g.state === 'won' && g.wave === 10, 'sefer bitti: ' + g.state + ' dalga ' + g.wave);
  const st = g.stats();
  ok(st.acc === 100 && st.words > 100 && st.score > 0, 'istatistik: ' + JSON.stringify(st));
});

test('can_kaybi', () => {
  const g = new D.Game({ seed: 11 });
  g.start();
  let guard = 0;
  while (g.state === 'wave' && guard++ < 50000) g.update(0.05);
  ok(g.state === 'over' && g.lives === 0, 'hic yazmayan oyuncu kaybeder');
  ok(g.drain().some(e => e.t === 'hurt'), 'hasar olayi');
});

test('patron', () => {
  const g = new D.Game({ mode: 'duello', seed: 12 });
  g.start();
  for (const n of [2, 3, 4, 5]) { g.state = 'break'; g.choices = [D.UPGRADES[0]]; g.wave = n - 1; g.choose('sakin'); }
  ok(g.wave === 5 && g.boss && g.boss.text.length <= 26, 'duelloda kisa cumleli patron');
  ok(g.boss.text.includes(' '), 'cumlede bosluk var');
  for (let i = 0; i < 200; i++) g.update(0.05);
  ok(g.targets.length > 1, 'patron yardimci cagiriyor');
  ok(!g.key(' '), 'kilitsiz bosluk yok sayilir (ceza yok)');
  const before = g.wrong;
  g.targets.filter(t => t !== g.boss).forEach(t => g.remove(t));
  g.lock = g.boss;
  let guard = 0;
  while (g.boss && guard++ < 200) g.key(g.boss.next);
  g.update(0.05);
  ok(g.state === 'won' && g.wrong === before, 'patron bitince dalga ve duello biter');
});

test('roket_ve_yukseltmeler', () => {
  const g = new D.Game({ seed: 13 });
  g.start(); g.targets.length = 0; g.queue = [];
  g.rockets = 1;
  for (const w of ['ab', 'cd', 'ef', 'gh']) g.targets.push(new D.Target(w, 'normal', 300, 100 + w.charCodeAt(0), 10));
  ok(g.rocket() && g.targets.length === 1 && g.rockets === 0, 'roket uc hedef patlatti');
  ok(!g.rocket(), 'hak yoksa roket yok');
  g.upgrades.kalkan = 1; g.forgive = 1; g.combo = 7;
  g.key('z');
  ok(g.combo === 7, 'kalkan ilk yanlisi affetti');
  g.key('z');
  ok(g.combo === 0, 'ikinci yanlis seriyi bozdu');
  g.upgrades.sakin = 2;
  ok(Math.abs(g.speedMul() - 0.7744) < 1e-6, 'sakin carpani');
  g.combo = 10; g.upgrades.ritim = 1;
  ok(g.mult() === 2, 'ritim carpani');
});

test('paylasim_metni', () => {
  const s = D.shareText('Günlük', '18.12.2026', { score: 12340, wave: 7, maxWave: 10, wpm: 52, acc: 96, bestCombo: 81, won: false });
  ok(s.includes('Dizgi') && s.includes('12.340') && s.includes('52 k/dk') && s.includes('%96'), 'metin alanlari');
  ok(s.includes('■■■■■■■□□□'), 'dalga cubugu');
});

test('surdurme_ve_birikme_siniri', () => {
  const g = new D.Game({ seed: 21 });
  g.start(7);
  ok(g.wave === 7 && g.state === 'wave' && g.resumed === true && g.lives === 3, 'seferi 7. dalgadan surdurur');
  const h = new D.Game({ seed: 21 }); h.start();
  ok(h.wave === 1 && !h.resumed, 'normal baslangic surdurulmus sayilmaz');
  const k = new D.Game({ seed: 22 }); k.start(99);
  ok(k.wave === 10, 'dalga siniri asilmaz');
  // birikme siniri: sakin 3, dalga 2, kalkan 2, ritim 1 kez; roket hep secilebilir
  const m = new D.Game({ seed: 23, mode: 'sonsuz' }); m.start();
  m.upgrades = { sakin: 3, dalga: 2, kalkan: 2, ritim: 1 }; m.lives = 5;
  for (let i = 0; i < 20; i++) {
    m.targets.length = 0; m.queue = []; m.boss = null; m.state = 'wave';
    m.endWave();
    ok(m.choices.length >= 1 && m.choices.every(c => c.id === 'roket'), 'sinirdaki yukseltmeler sunulmaz');
  }
});

test('esli_klavye_yarilari', () => {
  // fiziksel tus kodu: duzenden bagimsiz
  ok(D.keySide('KeyQ', 'q') === 0 && D.keySide('KeyB', 'b') === 0 && D.keySide('Digit5', '5') === 0, 'sol kodlar');
  ok(D.keySide('KeyY', 'y') === 1 && D.keySide('KeyN', 'n') === 1 && D.keySide('Semicolon', 'ş') === 1 && D.keySide('Quote', 'i') === 1, 'sag kodlar');
  // kod yoksa Turkce Q harf tablosu
  ok(D.keySide('', 'c') === 0 && D.keySide('', 'ç') === 1 && D.keySide('', 'İ') === 1 && D.keySide(undefined, 'ı') === 1 && D.keySide('', 'G') === 0, 'harften karar');
  // esli mod sefer dalgalarini kullanir
  const g = new D.Game({ mode: 'esli', seed: 5, relaxed: true }); g.start();
  ok(g.maxWave === 10 && g.spec && g.spec.count === D.SEFER[0].count, 'esli 10 dalga');
});

test('kelime_zinciri', () => {
  const g = new D.Game({ seed: 3 }); g.start(); g.queue = ['normal'];
  const ekle = (s, y) => { const t = new D.Target(s, 'normal', 400, y, 1); g.targets.push(t); return t; };
  const yaz = s => { for (const c of s) g.key(c); };
  ekle('kitap', 300); ekle('pencere', 200); ekle('elma', 250); ekle('masa', 100); ekle('zil', 400);
  yaz('kitap'); ok(g.chain === 1 && g.link === 'p', 'ilk halka');
  yaz('pencere'); ok(g.chain === 2 && g.link === 'e', 'ikinci halka');
  yaz('elma'); ok(g.chain === 3, 'ucuncu halka');
  ok(!g.targets.some(t => t.text === 'zil') && g.targets.length === 1, 'yildirim en yakini patlatir');
  yaz('masa'); ok(g.chain === 1 && g.bestChain === 3, 'uymayan kelime zinciri bastan baslatir');
  g.link = D.endLetter('dağ'); ok(g.link === 'g', 'yumusak g zinciri g ile surer');
});
test('zincir_kurulabilir_kelimeler_gelir', () => {
  let bag = 0, n = 0;
  for (let s = 1; s < 30; s++) { const g = new D.Game({ seed: s }); g.start(2); for (let i = 0; i < 8; i++) { const uc = g.targets.map(t => D.endLetter(t.text)); const t = g.spawn('normal'); if (i) { n++; if (uc.includes(D.fold(t.text[0]))) bag++; } } }
  ok(bag / n > 0.45, 'uyan kelime orani ' + (bag / n).toFixed(2));
});

test('kendi_kelime_listesi', () => {
  const metin = 'Elma, ARMUT;kiraz\nIŞIK İncir x 123 elma çok-güzel dut üzüm şeftali karpuz kavun muz nar ayva <b>';
  const l = D.listeOku(metin);
  ok(l.includes('ışık') && l.includes('incir') && l.includes('güzel') && !l.includes('x') && l.filter(w => w === 'elma').length === 1, 'ayikla: ' + l.join(' '));
  for (const mode of ['sefer', 'duello', 'sonsuz', 'esli']) {
    const g = new D.Game({ seed: 4, mode, liste: l }); g.start();
    for (const w of [1, 3, 7, 8]) { g.targets.length = 0; g.spec = Object.assign({}, D.SEFER[w - 1]); for (let i = 0; i < 25; i++) { const t = g.spawn('normal'); ok(l.includes(t.text), mode + ' yalniz listeden: ' + t.text); g.targets.length = Math.min(g.targets.length, 4); } }
  }
  const a = new D.Game({ seed: 9, mode: 'gunluk', liste: l }), b = new D.Game({ seed: 9, mode: 'gunluk' }); a.start(); b.start();
  ok(a.spawn('normal').text === b.spawn('normal').text, 'gunluk listeden etkilenmez');
  ok(!new D.Game({ liste: ['bir', 'iki'] }).liste, 'kisa liste kullanilmaz');
});

test('dokunmatik_duz_harf', () => {
  const g = new D.Game({ seed: 3 }); g.start(); g.targets.length = 0;
  const koy = (w, y) => { const t = g.spawn('normal'); t.text = w; t.kind = 'normal'; t.shield = null; t.y = y; return t; };
  const i1 = koy('ışık', 300), i2 = koy('incir', 100);
  ok(!g.key('s'), 'kapaliyken duz harf gecmez'); g.duz = true;
  g.key('i'); ok(g.lock === i2, 'tam eslesme once gelir'); g.unlock();
  g.targets.splice(g.targets.indexOf(i2), 1);
  for (const c of 'isik') g.key(c);
  ok(!g.targets.includes(i1), 'isik yazinca ışık biter');
  g.state = 'break'; g.choices = [{ id: 'x' }]; g.soz = () => 'çığ'; let sec = ''; g.choose = id => { sec = id; };
  for (const c of 'cig') g.key(c); ok(sec === 'x', 'secim duz harfle');
});

test('patron_kilidi_birakilinca_boslukla_donulur', () => {
  const g = new D.Game({ seed: 5 }); g.start(10); g.update(1 / 60); const b = g.boss;
  while (b.next !== ' ') g.key(b.next); g.unlock();
  ok(g.key(' ') && g.lock === b, 'cumledeki bosluga donulemedi'); g.unlock(); const n = b.typed; ok(b.next !== ' ' && !g.key(' ') && b.typed === n, 'bosluk yersiz sayildi');
});
test('market_donanimi', () => {
  const sade = new D.Game({ seed: 5 }), g = new D.Game({ seed: 5, ek: { can: 2, yavas: 0.12, silgi: 2, roket: 1, kum: 1, yedek: 1 } }); sade.start(); g.start();
  ok(sade.lives === 3 && g.lives === 5 && g.rockets === 1 && sade.rockets === 0, 'can ya da roket'); ok(Math.abs(g.speedMul() - 0.88) < 1e-9 && sade.speedMul() === 1, 'hiz');
  g.targets.length = 0; const t = g.spawn('normal'); t.y = 200; g.combo = 9; g.key('9'); g.key('9'); ok(g.combo === 9, 'silgi seriyi korumadi'); g.key('9'); ok(g.combo === 0, 'silgi bitmedi');
  ok(g.kumSaati() && !g.kumSaati(), 'kum saati bir kez'); const y = t.y, n = g.targets.length; for (let i = 0; i < 60 * 4; i++) g.update(1 / 60); ok(t.y === y && g.targets.length === n, 'kelimeler durmadi');
  for (let i = 0; i < 60 * 2; i++) g.update(1 / 60); ok(t.y > y, 'sure bitince yurumedi');
  ok(g.rocket() && g.drain().some(e => e.t === 'ekroket'), 'roket olayi');
  g.lives = 1; const u = g.spawn('normal'); g.hurt(u); ok(g.state === 'wave' && g.lives === 1 && g.targets.length === 0 && g.yedek === 0, 'yedek sayfa'); g.hurt(g.spawn('normal')); ok(g.state === 'over', 'ikinci kez dirildi');
});
test('son_kelimeyle_kaybedince_galibiyet_sayilmaz', () => {
  const g = new D.Game({ seed: 8 }); g.start(10); g.boss.y = 640; g.update(1 / 60); ok(g.state === 'over' && !g.stats().won, 'patrona yenilmek kazandi sayildi: ' + g.state);
  const h = new D.Game({ seed: 8 }); h.start(1); h.queue.length = 0; h.lives = 1; const t = h.spawn('normal'); t.x = D.PLAYER.x; t.y = D.PLAYER.y - 10; h.update(1 / 60); ok(h.state === 'over', 'son canda dalga bitti sayildi: ' + h.state);
});
test('yedek_sayfa_patronda_da_tutar', () => {
  const g = new D.Game({ seed: 8, ek: { yedek: 1 } }); g.start(10); const b = g.boss; b.y = 640; g.update(1 / 60); ok(g.state === 'wave' && g.boss === b && b.y < 120, 'patron geri donmedi'); b.y = 640; g.update(1 / 60); ok(g.state === 'over', 'bitmedi');
});
test('can_giden_dalga_hatasiz_sayilmaz', () => {
  const bitir = can => { const g = new D.Game({ seed: 3 }); g.start(); g.queue.length = 0; g.targets.length = 0; if (can) g.hurt(g.spawn('normal')); g.drain(); g.endWave(); return g.drain().some(e => e.t === 'clean'); };
  ok(bitir(false), 'temiz dalga odulsuz kaldi'); ok(!bitir(true), 'can giden dalga hatasiz sayildi');
  const g = new D.Game({ seed: 3 }); g.start(); g.hurt(g.spawn('normal')); g.startWave(2); ok(!g.waveHurt, 'yeni dalgada sifirlanmadi');
});

test('ilk_dalgalar_hizli_yazana_dolu_gelir_sonrakiler_ayni', () => {
  // her kelimeyi ekrana girer girmez bitiren oyuncu: ekranda aynı anda en çok kaç kelime olduğu ve dalganın süresi
  const oyna = (mode, dalga, bekle) => {
    const g = new D.Game({ mode, seed: 21 }); g.start(); if (dalga > 1) g.startWave(dalga);
    let sn = 0, cok = 0, son = 0;
    for (; g.state === 'wave' && sn < 200; sn += 1 / 60) {
      g.update(1 / 60); cok = Math.max(cok, g.targets.length); const t = g.targets.find(x => x.y > (bekle ? 300 : 10));
      if (t && sn - son > 0.7) { son = sn; let n = 0; while (g.targets.includes(t) && n++ < 40) { g.lock = t; g.key(t.next); } }
    }
    return { sn, cok, dogan: g.words };
  };
  for (const d of [1, 2, 3]) { const s = oyna('sefer', d), gun = oyna('gunluk', d); ok(s.dogan === gun.dogan && s.sn < gun.sn * 0.75 && s.cok >= 2 && s.cok <= 4, d + '. dalga ' + JSON.stringify([s, gun])); }
  for (const d of [4, 6, 8]) { const s = oyna('sefer', d), gun = oyna('gunluk', d); ok(Math.abs(s.sn - gun.sn) < 1e-9, d + '. dalga degisti'); }
  const kisa = m => { const g = new D.Game({ mode: m, seed: 21, dokun: true, alan: { w: 1050, h: 259, x: 525, y: 209, hiz: 0.28, patron: 48, sinir: 113, yarim: 62, dar: true } }); g.start(); while (!g.targets.length) g.update(1 / 60); return g.targets[0].y; };
  ok(kisa('sefer') > 10 && kisa('gunluk') < -20, 'kisa ekranda ilk kelime ' + kisa('sefer') + ' ' + kisa('gunluk'));
  const y = oyna('sefer', 2, true), yg = oyna('gunluk', 2, true); ok(Math.abs(y.sn - yg.sn) < 1.5, 'yavas yazana hizlandi ' + y.sn + ' ' + yg.sn);
});

console.log(`SONUC: ${passed} gecti, ${failed} kaldi`);
process.exit(failed ? 1 : 0);
