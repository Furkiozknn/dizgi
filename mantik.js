/* Dizgi — oyun mantigi. Cizim, ses ve tarayici girdisi yok; hem tarayicida hem node testlerinde calisir.
   Durum (Game) ile girdi (key) ayridir: ileride cevrimici mod ayni key() cagrilarini aga tasiyabilir. */
(function (root) {
'use strict';

const W = 1280, H = 720;
const RELAX_SPEED = 0.72, RELAX_GAP = 1.4;   // "rahat tempo" ayari
const PLAYER = { x: 640, y: 664 };
// oyun alanı: masaüstünde 1280x720. Telefon ve tablette görünüm kendi alanını verir: dar olur, hız yolun boyuna göre ölçeklenir (varış süresi aynı kalır)
const ALAN = { w: W, h: H, x: PLAYER.x, y: PLAYER.y, hiz: 1, patron: 96, sinir: PLAYER.y - 120, dar: false };
const CANLI_DALGA = 3, TEZ_SINIR = 0.125;   // ilk dalgaların canlılığı: kaç dalga, kelime ekranın ne kadarında biterse hızlı sayılır
const DOK_HIZ = 0.85, DOK_ARA = 1.18;   // ekran klavyesiyle yazmak yavaştır: kelimeler biraz yavaş ve seyrek gelir
const HURT_DIST = 64;            // hedef oyuncuya bu kadar yaklasinca can gider

// Gunluk Turkce, elle secilmis. Uzunluga gore otomatik kovalara ayrilir.
const WORD_TEXT = `
ada ağaç akşam alan anahtar araba arı armut aslan at ateş avuç ayak ayna ayva bahçe balık balon bardak bayrak
bulut buz cam cadde ceket çadır çanta çatal çay çekiç çiçek çimen çorap çorba dalga damla defter deniz dere dilek
dolap dost duvar düğme ekmek elma erik eşya fare fener fidan fincan fırın fırtına gemi gece gölge güneş gözlük
halı harita hava hediye ırmak ışık ilaç incir kapı kalem kaplan karınca kaşık kavak kayık kazak kedi kelebek
kepçe kiraz kitap köprü köpek kule kum kuzu lamba limon makas mangal mantar masa mektup merdiven mısır minder mum
nehir oda orman otobüs oyun ördek palto pamuk pencere peynir pırasa portakal radyo rüzgar saat sabun sandal sepet
simit soba sokak sopa şapka şehir şeker şemsiye şimşek tabak tahta tarla tava tepe tilki top tren tuz uçak
uçurtma üzüm vapur yağmur yaprak yastık yelken yıldız yorgan yumurta zeytin zil el göz yol su ev ay gün kuş süt
bal kar dağ göl taş yaz kış koş atla oku gel git dur bak sor bul kır tut çiz boya dök sil ara topla taşı sakla
uyan hızlı yavaş sıcak soğuk derin yüksek alçak parlak sessiz cesur neşeli tatlı acı ekşi taze temiz kırmızı
mavi yeşil sarı mor turuncu beyaz siyah gri bilgisayar televizyon buzdolabı kütüphane hastane ayakkabı çamaşır
gökkuşağı penguen zürafa kaplumbağa sincap baykuş yengeç ahtapot kahvaltı sonbahar ilkbahar yolculuk arkadaşlık
mahalle istasyon fotoğraf bisiklet helikopter denizaltı kumbara kırtasiye çikolata karpuz kavun maydanoz domates
patlıcan salatalık havuç ıspanak mercimek nohut fasulye pilav köfte börek baklava lokum dondurma oyuncak salıncak
kaydırak kartopu heyecanlı gökyüzü yeryüzü ayçiçeği karanfil papatya menekşe lale gelincik leylak sabırsızlık
yardımlaşma unutulmaz pazar bakkal fırıncı manav kasap terzi berber çiftçi balıkçı öğretmen doktor hemşire
şoför pilot aşçı ressam şarkı türkü masal bilmece oyunbaz kahkaha gülümseme merak hayal umut sevinç cesaret
sabah öğle ikindi yatsı hafta mevsim yıl takvim saniye dakika telefon kulaklık klavye ekran fare kablo pil
mıknatıs pusula dürbün harman değirmen kuyu çeşme havuz bahçıvan tırmık kürek
karnabahar teleferik oyuncakçı gazeteci marangoz kuyumcu postacı itfaiyeci mühendis astronot
dalgıç pastırma mandalina greyfurt avokado ananas böğürtlen ahududu kestane fıstıkçı muhallebi
sütlaç güllaç kadayıf aşure gezegen takımyıldızı meteor çiftlik samanlık tavukçu kapıcı apartman
gökdelen otoyol kavşak trafik kaptan dümenci adacık kumsal pazartesi cumartesi
çarşamba perşembe sinema tiyatro konservatuvar orkestra davulcu bağlama kemençe zurnacı
çaydanlık semaver tencere tereyağı reçelli simitçi bisikletçi kırlangıç bülbül leylekler
abajur acele adres adım ağıl ahır alfabe altın amca anne asma avcı avlu ayran azim badem bağ baharat bakır balkon balta
banyo baraj baston battaniye bavul belge beşik bıyık bilet bilye boncuk bora bostan boynuz bozkır buğday buhar burun
büyüteç cezve ciğer cirit civciv coğrafya çakıl çalı çamur çark çayır çekirge çember çığ çınar çilek çivi çoban çömlek
damat damla dantel davet dede defne demet demir demlik dikiş direk doğa dolmuş dolunay dümen dürüm düşünce düzen
ebru eldiven elek emek engin erişte etek evren eyer ezgi fasıl fındık fıçı file firkete fide fren gaga galeta gardırop
gemici gerdan geyik gömlek görev gurbet gümüş güreş güvercin halat halka hamak hamur hamsi hasır haşhaş helva horoz hurma
ıhlamur ızgara ibrik iğde iğne ikiz imece imza ipek iplik iskele iskemle izci jeton kabak kabuk kahve kaldırım kalay
kamış kamyon kanat kandil kanepe karpit kartal kayısı kaymak kaynak kazan kemer kervan kıyı kıvılcım kilim kiremit
koltuk komşu koridor kova koyun köşe kumaş kurbağa kuşak kuzey lahana lapa lastik lavanta lehim levrek liman lodos
makara mandal manzara martı mavna mayıs melodi merkez mermer meyve mızrak misket motor mutfak nakış nane nar nefes nisan
nöbet ocak ocakbaşı oklava olta omuz orak oluk otağ oya öğün öğüt ödül ökçe ömür örgü örtü özlem pancar pano papağan
parmak pasta patika pekmez pelerin pervane pide pirinç poyraz püskül raf rehber reçete renk roman saksı salça salep
salkım saman sandık sarnıç saz serçe sevgi sır sırma sini soğan söğüt sürahi süpürge şafak şalgam şehriye şelale şerbet
şerit şölen tablo tahin tarak tarhana tekne tencere tespih teyze tohum tokmak toprak torba tuğla tulum turna turşu tütsü
uğur ulak ufuk usta uyku ütü ülke üzengi vadi vagon vişne volkan yakamoz yamaç yanardağ yarış yayla yelek yemiş yengeç
yorgan yosun yörük yumak yufka yuva yüzük zambak zarf zeybek zıpkın zincir zümrüt
uğurböceği karıncalar tırtıl solucan örümcek yusufçuk ateşböceği gelincikler sarmaşık
`;

// İngilizce kelime listesi (arayüz İngilizceyken).
const WORD_TEXT_EN = `
ant arm art axe bag bat bay bed bee box bus cat cow cup day dog ear egg elf eye fan fig fir fog fox gem hat hen
hill hive hook horn ice ink ivy jam jar jaw jet joy key kite lamp leaf lens lime lion lute map mint moon moss moth
nest net note nut oak oar oat oven owl pan peak pear pen pie pine pond pot rain ring road rock roof rope rose rug
sail salt sand seed ship shoe silk sky snow soap sock soup star stew sun swan tap tea tent tide toad tray tree tub
vase vine wave well wind wolf wood wool yak yarn zoo jump run sing walk read write draw dig cook help hide ride
apple arrow bacon badge baker beach beard berry bison blade blanket bottle branch bread brick bridge broom brush
bucket butter button cabin cactus camel camera candle canoe carpet carrot castle cedar cello chain chair chalk
cheese cherry circle citrus clock cloud clover cocoa coffee copper coral cotton cradle crane cream crown dance
desert dinner donkey dragon drawer drum eagle earth easel elbow ember engine fabric falcon farmer feather fence
ferry field finger flame flour flower flute forest fossil fridge frost fruit garden garlic ginger glass globe
glove grape grass guitar hammer harbor helmet heron honey horse house igloo indigo island jacket jaguar jelly
jewel jungle kettle kitten knight ladder lagoon lantern lemon letter lily lizard lobster locket maple marble
market meadow melon mirror mitten monkey mosaic mountain muffin museum napkin needle nephew ocean olive onion
orange orbit orchid otter oyster paddle palace panda paper parrot pebble pencil pepper piano pickle pigeon pillow
pirate planet plate pocket potato puzzle quartz queen quilt rabbit radio raven ribbon river robin rocket saddle
salad salmon school season shadow sheep shell shovel silver sister spider spoon spring squid stone storm summer
sunset sweater table teapot temple ticket tiger timber tomato towel tower train tulip tunnel turtle umbrella
urchin valley velvet violet violin walnut walrus water whale wheel whistle window winter wizard yellow yogurt
zebra zigzag alley anchor autumn bubble canyon comet dolphin emerald garage hazel iron juice koala laundry
airport acrobat almond avocado backpack balcony balloon bakery bicycle biscuit blossom cabbage calendar captain
caravan chimney chicken compass concert cricket curtain cushion daisy diamond doorbell driftwood dumpling evening
elephant envelope eyebrow festival firefly fireplace fishing flamingo football fountain gallery gardener giraffe
goldfish hallway hammock harvest haystack hedgehog holiday icicle insect journey kangaroo keyboard kitchen
ladybug landmark laughter leopard library lightning magazine magician mailbox mandarin meadowlark medicine
midnight morning mushroom necklace neighbor notebook nightfall octopus orchard origami ostrich outdoors package
painter pancake peacock pelican penguin pinecone platform popcorn postcard pumpkin pyramid quarter railway
rainbow raincoat raspberry reindeer rooster sailboat sandwich satellite seahorse shepherd sidewalk snowball
snowflake sparrow spinach squirrel starfish station suitcase sunlight sunshine swallow teacher telephone theater
thunder tractor treasure triangle trumpet twilight unicorn vacation village vinegar volcano waffle waterfall
weather windmill woodland workshop yesterday zeppelin
adventure astronaut alphabet blackberry blacksmith blueberry breakfast butterfly carpenter caterpillar celebration
chameleon champion chandelier chocolate cinnamon classroom clockwork conductor constellation crocodile dandelion
detective dragonfly drawbridge earthquake electrician evergreen explorer fisherman gingerbread grandmother
grasshopper greenhouse hairdresser handwriting helicopter honeycomb hurricane imagination incredible instrument
invention jellyfish lighthouse locomotive marmalade marshmallow masterpiece metropolis microscope moonlight
musician nightingale observatory orchestra passenger peppermint photograph pineapple planetarium playground
porcupine questionnaire refrigerator restaurant riverbank sandcastle saxophone schoolyard scientist snowstorm
storyteller strawberry submarine sunflower television thunderstorm tournament typewriter underground understand
vegetable watchmaker watermelon wheelbarrow wilderness woodpecker wonderful xylophone
`;
const SENTENCES_EN = [
  'practice makes perfect', 'better late than never', 'look before you leap', 'haste makes waste',
  'every cloud has a silver lining', 'the early bird catches the worm', 'actions speak louder than words',
  'a stitch in time saves nine', 'slow and steady wins the race', 'many hands make light work',
  'no smoke without fire', 'still waters run deep', 'all that glitters is not gold', 'a rolling stone gathers no moss',
  'strike while the iron is hot', 'where there is a will there is a way',
];
const SHORT_EN = SENTENCES_EN.filter(s => s.length <= 26);

// Patron cumleleri: halk atasozleri (anonim, herkesin malı).
const SENTENCES = [
  'damlaya damlaya göl olur', 'sakla samanı gelir zamanı', 'ağaç yaşken eğilir',
  'bir elin nesi var iki elin sesi var', 'üzüm üzüme baka baka kararır', 'gülü seven dikenine katlanır',
  'ayağını yorganına göre uzat', 'işleyen demir pas tutmaz', 'tatlı dil yılanı deliğinden çıkarır',
  'dost kara günde belli olur', 'bugünün işini yarına bırakma', 'az olsun öz olsun',
  'rüzgar eken fırtına biçer', 'denize düşen yılana sarılır', 'acele işe şeytan karışır',
  'emek olmadan yemek olmaz', 'gülme komşuna gelir başına', 'bin bilsen de bir bilene danış',
];
const SHORT_SENTENCES = SENTENCES.filter(s => s.length <= 26);

const TR_MAP = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u' };

function trLower(s) { return String(s).toLocaleLowerCase('tr-TR'); }
function trUpper(s) { return String(s).toLocaleUpperCase('tr-TR'); }
function fold(s) { return String(s).replace(/[çğıöşü]/g, c => TR_MAP[c]); }
function endLetter(s) { return fold(s[s.length - 1]); }
function hasTr(s) { return /[çğıöşü]/.test(s); }

function uniqueWords(text) {
  const seen = new Set(), out = [];
  for (const w of text.split(/\s+/)) {
    if (w && !seen.has(w)) { seen.add(w); out.push(w); }
  }
  return out;
}
const WORDS = uniqueWords(WORD_TEXT), WORDS_EN = uniqueWords(WORD_TEXT_EN);
function kovala(words) {
  const b = { k: [], o: [], u: [], c: [] };
  for (const w of words) { const n = w.length; b[n <= 4 ? 'k' : n <= 6 ? 'o' : n <= 8 ? 'u' : 'c'].push(w); }
  return b;
}
// Oyuncunun kendi listesi: her ayraçla bölünür; yalnız harf, 2-14 harf, tekrarsız, en çok 600 kelime.
const LISTE_EN_AZ = 12;
function listeOku(text) {
  const out = uniqueWords(trLower(String(text).slice(0, 60000)).normalize('NFC').replace(/[^\p{L}]+/gu, ' ')).filter(w => /^[a-zçğıöşü]{2,14}$/.test(w));
  return out.slice(0, 600);
}
// Boş ya da çok küçük kova, uzunluğu en yakın kelimelerle dolar: her dalga oynanabilir kalır.
function listeKova(words) {
  const b = kovala(words), hedef = { k: 4, o: 6, u: 8, c: 10 };
  for (const k in b) if (b[k].length < 6) b[k] = words.slice().sort((x, y) => Math.abs(x.length - hedef[k]) - Math.abs(y.length - hedef[k])).slice(0, 8);
  return b;
}
const BUCKETS = kovala(WORDS), BUCKETS_EN = kovala(WORDS_EN);

function rng(seed) {                       // mulberry32: kucuk, hizli, tohumlu
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.int = n => Math.floor(f() * n);
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.range = (a0, b0) => a0 + (b0 - a0) * f();
  return f;
}

function dailySeed(d) {                     // d: Date ya da {y,m,d}
  const y = d.getFullYear ? d.getFullYear() : d.y;
  const m = d.getMonth ? d.getMonth() + 1 : d.m;
  const day = d.getDate ? d.getDate() : d.d;
  return y * 10000 + m * 100 + day;
}

// ------------------------------------------------------------------ dalgalar
// kinds: hedef turu agirliklari. len: kelime kovalari. speed px/sn, gap: dogma araligi sn.
const SEFER = [
  { count: 10, len: 'k',   kinds: { normal: 1 },                          speed: 26, gap: 3.0, intro: 'İlk harfi yaz: o kelimeye kilitlenirsin.' },
  { count: 14, len: 'ko',  kinds: { normal: 3, hizli: 1 },                speed: 30, gap: 2.5, intro: 'Küçük hızlı hedefler: kısa ama çabuk gelir.' },
  { count: 16, len: 'o',   kinds: { normal: 1 },                          speed: 33, gap: 2.0, intro: 'Kelimeler uzuyor.' },
  { count: 16, len: 'ko',  kinds: { normal: 3, kalkan: 1 },               speed: 34, gap: 1.9, intro: 'Kalkanlı hedef: önce kalkanı kır, sonra kelimeyi yaz.' },
  { count: 16, len: 'ko',  kinds: { normal: 3, ters: 1 },                 speed: 35, gap: 1.9, intro: 'Ters kelime: sağdan sola okunur, sen düz yaz.' },
  { count: 20, len: 'kou', kinds: { normal: 4, hizli: 1, kalkan: 1 },     speed: 39, gap: 1.6, intro: 'Tempo artıyor.' },
  { count: 14, len: 'uc',  kinds: { normal: 1 },                          speed: 31, gap: 2.3, intro: 'Uzun kelimeler: acele etme, akışı bozma.' },
  { count: 26, len: 'k',   kinds: { normal: 1, hizli: 2, kalkan: 1 },     speed: 40, gap: 1.1, intro: 'Sürü geliyor!' },
  { count: 24, len: 'kou', kinds: { normal: 4, hizli: 2, kalkan: 1, ters: 1 }, speed: 46, gap: 1.25, intro: 'Son hazırlık: her şey bir arada.' },
  { count: 0,  len: 'k',   kinds: { normal: 1 },                          speed: 38, gap: 2.6, boss: true, intro: 'Patron: atasözünü bitir!' },
];

function waveSpec(mode, n) {               // n: 1'den baslar
  if (mode === 'duello') {
    const base = [SEFER[0], SEFER[1], SEFER[3], SEFER[5], SEFER[9]][n - 1];
    return base ? Object.assign({}, base, { short: n === 5 }) : null;
  }
  if (mode === 'sonsuz') {
    const i = (n - 1) % 10, loop = Math.floor((n - 1) / 10);
    const s = Object.assign({}, SEFER[i]);
    s.speed *= 1 + 0.7 * loop;
    s.gap /= 1 + 0.7 * loop;
    if (s.count) s.count += 3 * loop;
    if (loop > 0 && i === 0) s.intro = `${loop + 1}. tur: her şey biraz daha hızlı.`;
    return s;
  }
  return n >= 1 && n <= SEFER.length ? Object.assign({}, SEFER[n - 1]) : null;   // sefer, gunluk
}

function waveCount(mode) { return mode === 'sonsuz' ? Infinity : mode === 'duello' ? 5 : SEFER.length; }

// ------------------------------------------------------------------ yukseltmeler (dalga arasi secim)
const UPGRADES = [
  { id: 'sakin',  word: 'sakin', en: 'calm',  name: 'Sakin',  desc: 'Kelimeler %12 yavaş gelir.', max: 3 },
  { id: 'nefes',  word: 'nefes', en: 'breath',  name: 'Nefes',  desc: 'Bir can kazan (en çok 5).' },
  { id: 'dalga',  word: 'dalga', en: 'wave',  name: 'Dalga',  desc: 'Patlama, yakındaki kelimeleri geri iter.', max: 2 },
  { id: 'kalkan', word: 'kalkan', en: 'shield', name: 'Kalkan', desc: 'Her dalgada ilk yanlış tuş seriyi bozmaz.', max: 2 },
  { id: 'roket',  word: 'roket', en: 'rocket',  name: 'Roket',  desc: 'Enter: en yakın üç kelimeyi patlat (1 hak).' },
  { id: 'ritim',  word: 'ritim', en: 'rhythm',  name: 'Ritim',  desc: 'Seri çarpanı daha çabuk büyür.', max: 1 },
];

// ------------------------------------------------------------------ hedef
let NEXT_ID = 1;
class Target {
  constructor(text, kind, x, y, speed, extra) {
    this.id = NEXT_ID++;
    this.text = text;          // yazilacak metin (kucuk harf)
    this.kind = kind;          // normal | hizli | kalkan | ters | patron
    this.typed = 0;
    this.x = x; this.y = y;
    this.speed = speed;
    this.age = 0;
    this.shield = extra && extra.shield ? extra.shield : null;   // kalkan: once bu yazilir
    this.phase = extra && extra.phase !== undefined ? extra.phase : 0;
    this.hp = 1;
  }
  get current() { return this.shield !== null ? this.shield : this.text; }
  get next() { return this.current[this.typed]; }
  get done() { return this.typed >= this.current.length; }
  get display() { return this.kind === 'ters' ? [...this.current].reverse().join('') : this.current; }
}

// ------------------------------------------------------------------ oyun
class Game {
  constructor(opts) {
    opts = opts || {};
    this.mode = opts.mode || 'sefer';
    this.seed = (opts.seed === undefined ? 12345 : opts.seed) >>> 0;
    this.en = opts.dil === 'en';
    this.ascii = !!opts.ascii || this.en;   // İngilizcede I/ı ayrımı olmaz
    this.liste = opts.liste && opts.liste.length >= LISTE_EN_AZ && this.mode !== 'gunluk' ? opts.liste : null;   // günlük herkese aynı kalır
    this.kova = this.liste ? listeKova(this.liste) : this.en ? BUCKETS_EN : BUCKETS;
    this.tazele = this.liste ? Math.min(120, Math.floor(this.liste.length * 0.6)) : 120;
    this.relaxed = !!opts.relaxed;   // rahat tempo: yeni baslayanlar icin
    this.r = rng(this.seed);
    this.wave = 0;
    this.maxWave = waveCount(this.mode);
    this.A = opts.alan || ALAN; this.dokun = !!opts.dokun;
    this.state = 'ready';      // ready | wave | break | over | won
    this.targets = [];
    this.queue = [];           // dogacak hedef tarifleri
    this.spawnT = 0;
    this.lock = null;
    this.lives = 3;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.correct = 0;
    this.wrong = 0;
    this.words = 0;
    this.activeTime = 0;       // yalniz dalga icinde gecen sure (k/dk hesabi icin)
    this.time = 0;
    this.events = [];          // gorunum icin: {t:'hit'|'miss'|'kill'|...}
    this.upgrades = {};
    this.choices = [];
    this.choiceTyped = '';
    this.rockets = 0;
    this.forgive = 0;
    this.boss = null;
    this.minionT = 0;
    this.waveMisses = 0;
    this.waveHurt = false;     // bu dalgada can gitti mi
    this.waveTime = 0;
    this.foldMiss = 0;
    this.duz = false;      // dokunmatik: Türkçe harfin yerine düz harf de geçer (tam eşleşme önce)
    this.spec = null;
    this.tez = 0;              // art arda ekranın üst bölümünde biten kelime (ilk dalgaların temposu)
    this.used = new Set();
    this.link = null;          // kelime zinciri: son biten kelimenin son harfi (ğ → g)
    this.chain = 0; this.bestChain = 0; this.linkPos = null;
    // market donanımı: yalnız görünüm tarafı verirse (sefer ve sonsuz); günlük, düello ve eşlide boştur
    const ek = opts.ek || {};
    this.lives += ek.can | 0; this.ekYavas = ek.yavas || 0; this.silgi = ek.silgi | 0;
    this.rockets = this.ekRoket = ek.roket | 0; this.kum = ek.kum | 0; this.yedek = ek.yedek | 0; this.donuk = 0;
  }

  // --- metin yardimcilari
  norm(s) { return this.ascii ? fold(s) : s; }
  soz(u) { return this.norm(this.en ? u.en : u.word); }   // güçlendirmenin yazılacak kelimesi
  speedMul() { return Math.pow(0.88, this.upgrades.sakin || 0) * (1 - this.ekYavas) * (this.relaxed ? RELAX_SPEED : 1) * (this.dokun ? DOK_HIZ : 1); }
  // görünüm alanı değiştirdi (ekran döndü): hedefler yeni alana taşınır
  alanKur(a) {
    const o = this.A; this.A = a; if (o.w === a.w && o.h === a.h) return;
    for (const t of this.targets) { t.x *= a.w / o.w; t.y = t.kind === 'patron' ? a.patron + (t.y - o.patron) * (a.sinir - a.patron) / (o.sinir - o.patron) : t.y * a.y / o.y; }
    if (this.linkPos) this.linkPos = { x: this.linkPos.x * a.w / o.w, y: this.linkPos.y * a.y / o.y };
  }
  yari(t) { return t.current.length * 7.5 + 21; }   // kelime kutusunun yarı eni (yaklaşık)
  mult() { return 1 + Math.min(4, Math.floor(this.combo / (this.upgrades.ritim ? 10 : 15))); }

  // zincir kurulabilsin diye yeni kelimelerin bir kısmı ekrandaki bir kelimenin son harfiyle başlar
  linkLetter() {
    const l = this.targets.filter(t => t !== this.boss).map(t => endLetter(t.text)); if (this.link) l.push(this.link, this.link);
    return l.length ? this.r.pick(l) : null;
  }
  pickWord(len, want) {
    const keys = len.split('');
    if (want) {
      const list = keys.flatMap(k => this.kova[k]).filter(w => fold(w[0]) === want && !this.used.has(this.norm(w)));
      if (list.length) { const t = this.norm(this.r.pick(list)); this.used.add(t); return t; }
    }
    for (let tries = 0; tries < 30; tries++) {
      const w = this.r.pick(this.kova[this.r.pick(keys)]);
      if (w.includes(' ')) continue;
      const t = this.norm(w);
      if (this.used.has(t) && tries < 25) continue;
      // ayni ilk harfle ekranda kelime varsa baskasini dene (kilit karisikligini azaltir)
      if (tries < 20 && this.targets.some(x => x.current[0] === t[0] && x !== this.boss)) continue;
      this.used.add(t);
      if (this.used.size > this.tazele) this.used.clear();
      return t;
    }
    return this.norm(this.r.pick(this.kova.k));
  }

  pickKind(kinds) {
    let sum = 0;
    for (const k in kinds) sum += kinds[k];
    let v = this.r() * sum;
    for (const k in kinds) { v -= kinds[k]; if (v <= 0) return k; }
    return 'normal';
  }

  // yalnız sefer ve sonsuzun ilk üç dalgası; günlük ve düello herkese aynı aralıkla gelir, eşli rahat kalır
  canli() { return this.wave <= CANLI_DALGA && (this.mode === 'sefer' || this.mode === 'sonsuz') && !this.relaxed; }

  // --- akis
  // from > 1: seferi kaldigi dalgadan surdurme (rekora sayilmaz, gorunum tarafi isaretler)
  start(from) { if (this.state === 'ready') { this.resumed = (from || 1) > 1; this.startWave(Math.max(1, Math.min(from || 1, this.maxWave))); } }

  startWave(n) {
    this.wave = n;
    this.spec = waveSpec(this.mode, n);
    if (this.relaxed) this.spec.gap *= RELAX_GAP;
    if (this.dokun) this.spec.gap *= DOK_ARA;
    this.state = 'wave';
    this.queue = [];
    this.spawnT = 1.8;         // dalga basligi okunurken ekran bos kalsin
    this.waveMisses = 0;
    this.waveHurt = false;
    this.waveTime = 0;
    this.forgive = (this.upgrades.kalkan || 0) + this.silgi;
    for (let i = 0; i < this.spec.count; i++) this.queue.push(this.pickKind(this.spec.kinds));
    if (this.spec.boss) this.spawnBoss();
    this.events.push({ t: 'wave', n, intro: this.spec.intro, boss: !!this.spec.boss });
  }

  spawnBoss() {
    const list = this.spec.short ? (this.en ? SHORT_EN : SHORT_SENTENCES) : this.en ? SENTENCES_EN : SENTENCES;
    const text = this.norm(this.r.pick(list));
    const b = new Target(text, 'patron', this.A.w / 2, this.A.patron, 7 * this.speedMul());
    this.boss = b;
    this.targets.push(b);
    this.minionT = 2.0;
  }

  spawn(kind) {
    const s = this.spec;
    let len = s.len;
    if (kind === 'hizli') len = 'k';
    const text = this.pickWord(len, this.r() < 0.5 ? this.linkLetter() : null);
    const A = this.A, pay = A.dar ? Math.min(A.w / 2, text.length * 7.5 + 26) : 220, x = pay + this.r() * (A.w - 2 * pay);   // ust koselerdeki puan/dalga yazisina binmesin
    const lenF = Math.max(0.62, Math.min(1.12, 1.25 - 0.055 * text.length));
    let sp = s.speed * lenF * this.speedMul() * this.r.range(0.92, 1.08);
    const extra = { phase: this.r() * 6.28 };
    if (kind === 'hizli') sp *= 1.65;
    if (kind === 'kalkan') extra.shield = this.pickWord('k');
    let y = -24; if (A.dar && this.boss) { y = this.boss.y + A.yarim; sp *= Math.max(0.25, (A.y - 40 - y) / (A.y - 40)); }   // dar alanda kelimeler atasözünü örtmez, kutunun altından çıkar
    const t = new Target(text, kind, x, y, sp, extra);
    this.targets.push(t);
    this.events.push({ t: 'spawn', id: t.id, kind });
    return t;
  }

  update(dt) {
    this.time += dt;
    if (this.state !== 'wave') return;
    this.activeTime += dt;
    if (this.donuk > 0) { this.donuk = Math.max(0, this.donuk - dt); return; }   // kum saati: kelimeler durur, yazmak sürer
    // dogma
    this.spawnT -= dt;
    // ilk dalgalar oyuncuya uyar: hızlı yazana ekranda en az üç kelime tutulur, yavaş yazana eski aralık kalır
    const az = this.canli() ? (this.tez >= 2 ? 3 : this.tez || this.wave === 1 ? 2 : 1) : 0;
    if (this.queue.length && this.targets.length < az && this.spawnT > 0.35 && this.waveTime > 1.2) this.spawnT = 0.35;
    // ekran bosaldiysa siradakini bekletme: hizli yazan bos beklemesin
    this.waveTime += dt;
    if (this.queue.length && this.targets.length === 0 && this.spawnT > 0.5 && this.waveTime > 2.5) this.spawnT = 0.5;
    if (this.queue.length && this.spawnT <= 0) {
      const seyrek = this.targets.length < az, yeni = this.spawn(this.queue.shift());
      if (seyrek && this.A.hiz < 0.5) yeni.y = 14;   // yan tutulan telefonda üst kenardan girmek beş saniye sürüyordu: okunur yerde belirir
      this.spawnT = this.spec.gap * this.r.range(0.8, 1.2);
    }
    if (this.boss) {
      this.minionT -= dt;
      if (this.minionT <= 0) {
        this.spawn(this.r() < 0.25 ? 'hizli' : 'normal');
        this.minionT = this.spec.gap * this.r.range(0.85, 1.15);
      }
    }
    // hareket: oyuncuya dogru
    const A = this.A;
    for (const t of this.targets.slice()) {
      if (this.state !== 'wave') break;
      if (!this.targets.includes(t)) continue;   // ayni karede ikinci kelime bitmis oyunu bir daha bitirmesin
      t.age += dt;
      const dx = A.x - t.x, dy = A.y - t.y;
      const d = Math.hypot(dx, dy) || 1;
      let vx = dx / d * t.speed * A.hiz, vy = dy / d * t.speed * A.hiz;
      if (t.kind === 'hizli') vx += Math.sin(t.age * 3 + t.phase) * 40 * A.hiz;
      if (t.kind === 'patron') { vx = 0; vy = t.speed * (A.sinir - A.patron) / (ALAN.sinir - ALAN.patron); }
      t.x += vx * dt; t.y += vy * dt;
      const pay = A.dar && t.kind !== 'patron' ? Math.min(A.w / 2, this.yari(t)) : 40; t.x = Math.max(pay, Math.min(A.w - pay, t.x));
      if (d < HURT_DIST || (t.kind === 'patron' && t.y > A.sinir)) this.hurt(t);
    }
    if (this.state !== 'wave') return;   // oyun bu karede bittiyse dalga da bitmiş sayılmasın (kayıp, galibiyete dönüyordu)
    this.separate(dt);
    // dalga bitti mi
    if (!this.queue.length && !this.boss && this.targets.length === 0) this.endWave();
  }

  // ust uste binen kelimeleri yatayda ayir (okunurluk: rakip yorumlarinda en sik sikayetlerden)
  separate(dt) {
    const ts = this.targets;
    for (let i = 0; i < ts.length; i++) {
      const a = ts[i];
      if (a.kind === 'patron') continue;
      for (let j = i + 1; j < ts.length; j++) {
        const b = ts[j];
        if (b.kind === 'patron') continue;
        const minDx = (a.current.length + b.current.length) * 7.5 + 34;
        const dx = b.x - a.x, dy = b.y - a.y;
        if (Math.abs(dy) < 46 && Math.abs(dx) < minDx) {
          const push = (minDx - Math.abs(dx)) * Math.min(1, dt * 6) * 0.5;
          const s = dx >= 0 ? 1 : -1;
          a.x -= s * push; b.x += s * push;
          if (Math.abs(dx) < 4) { a.y -= push * 0.5; }
          if (this.A.dar && Math.min(a.x, b.x) - minDx / 2 < 24 && Math.max(a.x, b.x) + minDx / 2 > this.A.w - 24) (a.y < b.y ? a : b).y -= push * 0.7;   // dar alanda yana yer yoksa üstteki bekler
        }
      }
    }
  }

  hurt(t) {
    this.waveHurt = true;
    if (this.yedek > 0 && (t === this.boss || this.lives <= 1)) {   // yedek sayfa: bir kez, sayfa temizlenir ve bir canla sürer
      this.yedek--; this.lives = 1; this.combo = 0; this.link = null; this.chain = 0; this.lock = null;
      this.targets.slice().forEach(x => { if (x !== this.boss) this.remove(x); }); if (this.boss) this.boss.y = this.A.patron;
      this.events.push({ t: 'yedek', x: t.x, y: t.y }); return;
    }
    this.remove(t);
    if (t === this.boss) { this.boss = null; this.targets.slice().forEach(x => this.remove(x)); this.lives = 0; }
    else this.lives -= 1;
    this.combo = 0; this.link = null; this.chain = 0;
    this.events.push({ t: 'hurt', x: t.x, y: t.y, id: t.id });
    if (this.lives <= 0) { this.lives = 0; this.finish('over'); }
  }

  remove(t) {
    const i = this.targets.indexOf(t);
    if (i >= 0) this.targets.splice(i, 1);
    if (this.lock === t) this.lock = null;
  }

  endWave() {
    if (this.waveMisses === 0 && !this.waveHurt && this.spec.count > 0) {
      const bonus = 200 * this.wave;
      this.score += bonus;
      this.events.push({ t: 'clean', bonus });
    }
    if (this.wave >= this.maxWave) { this.finish('won'); return; }
    this.state = 'break';
    this.choiceTyped = '';
    // birikme siniri: sonsuz modda yukseltmeler zorlugu silmesin
    const pool = UPGRADES.filter(u => !(u.id === 'nefes' && this.lives >= 5) && !(u.max && (this.upgrades[u.id] || 0) >= u.max));
    const picks = [];
    while (picks.length < 3 && pool.length) picks.push(pool.splice(this.r.int(pool.length), 1)[0]);
    this.choices = picks;
    this.events.push({ t: 'break', n: this.wave });
  }

  choose(id) {
    if (this.state !== 'break') return false;
    const u = this.choices.find(c => c.id === id);
    if (!u) return false;
    this.upgrades[id] = (this.upgrades[id] || 0) + 1;
    if (id === 'nefes') this.lives = Math.min(5, this.lives + 1);
    if (id === 'roket') this.rockets += 1;
    this.events.push({ t: 'upgrade', id });
    this.startWave(this.wave + 1);
    return true;
  }

  finish(kind) {
    this.state = kind;
    this.lock = null;
    this.events.push({ t: kind });
  }

  // --- girdi: tek karakter (tarayicidan Turkce kurala gore kucultulmus gelir)
  key(raw, alt) {
    if (!raw || raw.length !== 1) return false;
    let ch = this.norm(trLower(raw));
    const altCh = alt ? this.norm(trLower(alt)) : null;
    if (this.state === 'break') return this.typeChoice(ch);
    if (this.state !== 'wave') return false;
    if (ch === ' ' && !(this.lock ? this.lock.next === ' ' : this.targets.some(t => t.next === ' '))) return false;   // bosluk yalniz cumlede; kilit birakildiysa cumleye boslukla da donulur
    const match = c => t => t.next === c;
    if (!this.lock) {
      let cands = this.targets.filter(match(ch));
      if (!cands.length && altCh) { cands = this.targets.filter(match(altCh)); if (cands.length) ch = altCh; }
      if (!cands.length && this.duz) cands = this.targets.filter(t => fold(t.next) === ch);
      if (!cands.length) return this.miss(ch, null);
      // en tehlikeli: oyuncuya en yakin (patron en sona)
      cands.sort((a, b) => (a.kind === 'patron') - (b.kind === 'patron') || b.y - a.y);
      this.lock = cands[0];
      this.events.push({ t: 'lock', id: this.lock.id });
    }
    const t = this.lock;
    if (t.next !== ch && altCh && t.next === altCh) ch = altCh;
    if (this.duz && fold(t.next) === ch) ch = t.next;
    if (t.next !== ch) return this.miss(ch, t);
    t.typed += 1;
    this.correct += 1;
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.score += 10 * this.mult();
    this.events.push({ t: 'hit', id: t.id, i: t.typed - 1, x: t.x, y: t.y, kind: t.kind });
    if (t.done) this.complete(t);
    return true;
  }

  miss(ch, t) {
    this.wrong += 1;
    this.waveMisses += 1;
    // klavyesinde Turkce harf olmayan oyuncu: ç yerine c yaziyor -> bir kez ayar onerisi
    if (t && !this.ascii && hasTr(t.next) && fold(t.next) === ch) {
      this.foldMiss += 1;
      if (this.foldMiss === 3) this.events.push({ t: 'foldhint' });
    }
    if (this.forgive > 0) { this.forgive -= 1; this.events.push({ t: 'forgive' }); }
    else this.combo = 0;
    this.events.push({ t: 'miss', id: t ? t.id : 0, ch });
    return false;
  }

  complete(t) {
    if (t.shield !== null) {               // kalkan kirildi, asil kelime ortaya cikar
      t.shield = null;
      t.typed = 0;
      t.y = Math.max(-10, t.y - 30);
      this.lock = null;
      this.score += 30 * this.mult();
      this.events.push({ t: 'shield', id: t.id, x: t.x, y: t.y });
      return;
    }
    const len = t.text.length;
    this.score += len * 20 * this.mult();
    this.words += 1;
    this.lock = null;
    this.remove(t);
    this.tez = t.y < 10 + this.A.y * TEZ_SINIR ? this.tez + 1 : 0;
    this.events.push({ t: 'kill', id: t.id, x: t.x, y: t.y, text: t.display, kind: t.kind, from: { x: this.A.x, y: this.A.y } });
    if (t !== this.boss) this.chainUp(t);
    if (t === this.boss) {
      this.boss = null;
      this.score += 1500;
      for (const x of this.targets.slice()) {
        this.remove(x);
        this.events.push({ t: 'kill', id: x.id, x: x.x, y: x.y, text: x.display, kind: x.kind, chain: true, from: { x: t.x, y: t.y } });
      }
      this.queue = [];
    } else if (this.upgrades.dalga) {
      for (const x of this.targets) {
        if (x.kind === 'patron') continue;
        const d = Math.hypot(x.x - t.x, x.y - t.y);
        if (d < 170) { x.y -= 40 * this.upgrades.dalga; x.x += Math.sign(x.x - t.x) * 20; }
      }
    }
  }

  // kelime zinciri: biten kelimenin son harfiyle başlayan kelimeyi yazarsan zincir uzar; her üçüncü halka yıldırım çaktırır
  chainUp(t) {
    const linked = this.link !== null && fold(t.text[0]) === this.link, from = this.linkPos;
    this.chain = linked ? this.chain + 1 : 1;
    this.bestChain = Math.max(this.bestChain, this.chain);
    this.link = endLetter(t.text); this.linkPos = { x: t.x, y: t.y };
    if (!linked) return;
    const bonus = 50 * (this.chain - 1);
    this.score += bonus;
    this.events.push({ t: 'link', n: this.chain, bonus, x: t.x, y: t.y, from });
    if (this.chain % 3) return;
    const z = this.targets.filter(x => x.kind !== 'patron').sort((a, b) => b.y - a.y)[0];
    if (!z) return;
    this.remove(z); this.words += 1; this.score += z.text.length * 20;
    this.events.push({ t: 'bolt', x: z.x, y: z.y, from: { x: t.x, y: t.y } });
    this.events.push({ t: 'kill', id: z.id, x: z.x, y: z.y, text: z.display, kind: z.kind, chain: true, from: { x: t.x, y: t.y } });
  }

  kumSaati() {
    if (this.state !== 'wave' || this.kum <= 0 || this.donuk > 0) return false;
    this.kum--; this.donuk = 5; this.events.push({ t: 'kum' }); return true;
  }

  rocket() {
    if (this.state !== 'wave' || this.rockets <= 0) return false;
    const list = this.targets.filter(t => t.kind !== 'patron').sort((a, b) => b.y - a.y).slice(0, 3);
    if (!list.length) return false;
    this.rockets -= 1; if (this.ekRoket > 0) { this.ekRoket--; this.events.push({ t: 'ekroket' }); }
    for (const t of list) {
      this.remove(t);
      this.words += 1;
      this.score += t.text.length * 10;
      this.events.push({ t: 'kill', id: t.id, x: t.x, y: t.y, text: t.display, kind: t.kind, rocket: true, from: { x: this.A.x, y: this.A.y } });
    }
    return true;
  }

  unlock() {
    if (!this.lock) return false;
    this.lock = null;
    this.events.push({ t: 'unlock' });
    return true;
  }

  // dalga arasi: yukseltmenin kelimesini yazarak sec
  typeChoice(ch) {
    const n = s => this.duz ? fold(s) : s, want = n(this.choiceTyped + ch);
    const ok = this.choices.filter(c => n(this.soz(c)).startsWith(want));
    if (!ok.length) { this.choiceTyped = ''; this.events.push({ t: 'miss', id: 0, ch }); return false; }
    this.choiceTyped = want;
    this.events.push({ t: 'choicehit' });
    const full = ok.find(c => n(this.soz(c)) === want);
    if (full) this.choose(full.id);
    return true;
  }

  stats() {
    const min = Math.max(this.activeTime, 1) / 60;
    const total = this.correct + this.wrong;
    return {
      score: this.score,
      wave: this.wave,
      maxWave: this.maxWave,
      wpm: Math.round(this.correct / 5 / min),
      acc: total ? Math.round(100 * this.correct / total) : 100,
      bestCombo: this.bestCombo,
      bestChain: this.bestChain,
      words: this.words,
      minutes: this.activeTime / 60,
      won: this.state === 'won',
    };
  }

  drain() { const e = this.events; this.events = []; return e; }
}

// Eşli mod: tek klavyede iki oyuncu. Fiziksel tuş konumu (KeyboardEvent.code) düzenden bağımsızdır;
// kod yoksa (sanal klavye, metin girişi) Türkçe Q düzenine göre harften karar verilir. 0 = sol, 1 = sağ.
const LEFT_CODES = new Set(['Backquote', 'IntlBackslash', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5',
  'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB']);
const LEFT_CHARS = new Set('"<>12345qwertasdfgzxcvb');
function keySide(code, ch) {
  if (code && /^(Key|Digit|Backquote|IntlBackslash|Bracket|Semicolon|Quote|Comma|Period|Slash|Backslash|Minus|Equal)/.test(code)) return LEFT_CODES.has(code) ? 0 : 1;
  return LEFT_CHARS.has(trLower(ch || '')) ? 0 : 1;
}

function shareText(modeName, dateStr, st) {
  const bar = st.maxWave === Infinity ? '' : '\n' + '■'.repeat(Math.min(st.wave, st.maxWave)) + '□'.repeat(Math.max(0, st.maxWave - st.wave));
  return `Dizgi · ${modeName} ${dateStr}\n${st.won ? 'Tamamlandı' : 'Dalga ' + st.wave}` +
    ` · ${st.score.toLocaleString('tr-TR')} puan\n${st.wpm} k/dk · %${st.acc} isabet · en uzun seri ${st.bestCombo} · zincir ${st.bestChain || 0}${bar}`;
}

const API = { ALAN, listeOku, LISTE_EN_AZ, W, H, PLAYER, HURT_DIST, WORDS_EN, BUCKETS_EN, SENTENCES_EN, SHORT_EN, WORDS, BUCKETS, SENTENCES, SHORT_SENTENCES, SEFER, UPGRADES,
  trLower, trUpper, fold, endLetter, hasTr, rng, dailySeed, waveSpec, waveCount, Target, Game, shareText, keySide };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
else root.DIZGI = API;
})(typeof window !== 'undefined' ? window : globalThis);
