# Dizgi

*English:* free browser game, [play it here](https://furkiozknn.github.io/dizgi/). The menu has a Türkçe/English button.

Türkçe yazarak ateş etme oyunu. Kelimeler sayfaya doğru gelir; ilk harfi yazınca kelimeye kilitlenirsin, her harf bir
vuruştur, kelime bitince harfleri iki yana saçılarak patlar.

A Turkish typing shooter for the browser: type the words to hit them, finish a word and its letters burst apart.

**Oyna / Play:** https://furkiozknn.github.io/dizgi/ · [itch.io](https://furkiozknn.itch.io/dizgi)

![Dizgi](yayin-gorsel/afis.png)

## Nasıl oynanır

| Eylem | Tuş |
|---|---|
| Kelimeye kilitlen ve vur | Kelimenin harflerini yaz |
| Kilidi bırak | Geri Al (Backspace) |
| Roket (varsa) | Enter |
| Kum saati (varsa) | Tab |
| Duraklat | Esc |
| Menüde seçim | Seçeneğin adını yaz, ya da ok tuşları + Enter, ya da tıkla |

Bilgisayarda Türkçe klavye gerekir (ç ğ ı ö ş ü). Klavyende bu harfler yoksa Ayarlar'dan **Türkçe karaktersiz kelimeler** seçeneğini aç.

**Telefon ve tablet:** dik de yan da oynanır. Oyunun kendi klavyesi alttadır, sistem klavyesi açılmaz; iki parmakla yazılabilir. Bırak, Roket ve Kum saati düğmeleri aynı klavyededir. Kelimeler dokunmatikte biraz daha yavaş gelir. Eşli mod tek fiziksel klavye istediği için dokunmatikte gizlidir.

**Kelime zinciri:** bitirdiğin kelimenin son harfiyle başlayan kelimeyi yazarsan zincir uzar; her üçüncü halkada yıldırım en yakın kelimeyi yok eder.

## Modlar

- **Oyna (sefer):** 10 dalga, sonunda atasözü patron. 3. dalgadan sonra kaybedersen kaldığın dalgadan sürdürebilirsin (rekora sayılmaz).
- **Sonsuz:** dalgalar bitmez, hız artar.
- **Günlük:** o gün herkese aynı kelimeler; sonucu metin olarak kopyalayıp paylaşabilirsin.
- **Düello:** iki kişi sırayla, aynı dalgalar; sonuçlar yan yana.
- **Eşli:** iki kişi tek klavyede; sol yarı 1. oyuncu, sağ yarı 2. oyuncu. Her kelime birlikte yazılır, can ve seri ortaktır.

## Market

Menüde ya da oyun sonunda "market" yazınca açılır. Gerçek parayla satış yoktur.
Ürünler standart, nadir, altın ve efsane diye ayrılır; efsane parayla alınmaz, yalnız oyundaki bir başarıyla açılır.

- **Mürekkep**: her kelime 1, sekiz harf ve üstü 2, biten her dalga 3 mürekkep verir.
- **Altın harf**: 3. dalgadan sonra hatasız biten dalga 1, patron 2 altın harf verir. Kendi listenle yalnız mürekkep kazanılır, düelloda kazanç yoktur.
- **Usta derecesi**: kazanılan toplam mürekkeple yükselir; ürünler belli derecelerde açılır.
- Baskı makinesi (Gevşek yay, Silgi, Kalın kâğıt), harf çekmecesi (Mürekkep roketi, Kum saati, Yedek sayfa; oyun başına birer tane, stok sınırlı), kelime paketleri (deniz, uzay, mutfak), mürekkep renkleri, kâğıtlar ve kalem uçları.
- Altın uç seferi bitirmiş olmayı ister.
- Makine ve çekmece yalnız sefer ve sonsuzda çalışır; günlük, düello ve eşlide herkes eşittir.

## Özellikler

- Beş hedef türü: normal, hızlı, kalkanlı, ters yazılmış, patron
- Dalga aralarında yazarak seçilen altı güçlendirme
- Seri çarpanı, rekorlar, rahat tempo ayarı
- Türkçe büyük/küçük harf kuralları (i/İ, ı/I)
- 690 kelimelik havuz
- Görseller ve ses efektlerinin çoğu kodla üretilir; müzik, daktilo, baskı ve kâğıt sesleri hazır kayıt (CC0 ve CC BY 4.0). Bağımlılık yok
- Reklam ve satın alma yok

## Yerelde çalıştırma

Kurulum gerekmez. Klasörde bir yerel sunucu aç:

```
python -m http.server 8766 --bind 127.0.0.1
```

Sonra tarayıcıda `http://127.0.0.1:8766/` adresine git.

Testler: `node tests/test.js`. Otomatik oyuncu profilleri: `node tools/profiller.js 8 sefer`.

## Yapı

- `index.html`: sayfa
- `mantik.js`: oyun kuralları (görüntüden bağımsız, Node'da da çalışır)
- `oyun.js`: çizim, ses, girdi
- `tests/`, `tools/`: testler ve ölçüm araçları
- `DURUM.md`: durum

## Sürüm

- `v0.16.2`: ilk üç dalga yazma hızına uyar. Hızlı yazan artık boş ekrana bakıp beklemez, yavaş yazana eskisi gibi gelir. Yan tutulan telefonda kelimeler ekranın dışından ağır ağır girmek yerine okunacak yerde belirir. Günlük sınav, düello ve eşli oyun aynı.
- `v0.16.1`: patronun cümlesini yarıda bırakınca boşlukla geri dönebilirsin, artık yenilemez hâle gelmez. İkinci Kalkan da bir yanlışı bağışlar, oyun sonu iki kez yazılmaz, ayarlarda Enter hata vermez. Ses kapalıyken efektler bellekte birikmez.
- `v0.16.0`: marketteki her ürünün artık resmi var. Baskı makinesinin, harf çekmecesinin, kelime paketlerinin, mürekkeplerin ve kâğıtların ne yaptığı okumadan anlaşılır; kilit, kademe ve stok resmin üstünde görünür.
- `v0.15.0`: ana menüde en üstte tek büyük Oyna düğmesi var, öteki kipler ve ayarlar altında daha sakin durur; oyna yazmak da sefer yazmak da başlatır. Can giden dalga artık hatasız sayılmaz. Markette ürün alınca düğme yerinden oynamaz.
- `v0.14.1`: en büyük yazı boyunda market başlığındaki sayı kapatma düğmesinin altında kalmaz.
- `v0.14.0`: telefon ve tablet için oyunun kendi ekran klavyesi: sistem klavyesi açılmaz, iki parmakla yazılır, dik de yan da oynanır; dokunmatikte kelimeler biraz daha yavaş gelir. Yarıda bırakılan oyunun mürekkebi ve rekoru kaydedilir, devam edince üçten geri sayar. Müzik dosyası küçüldü, İngilizcede kalan yazılar çevrildi.
- `v0.13.0`: market ürünleri standart, nadir, altın ve efsane diye ayrıldı; her kademenin kendi rozeti ve çerçevesi var. Altın uç artık parayla değil, seferi bitirince açılır.
- `v0.12.0`: oyun içi market: mürekkep ve altın harfle baskı makinesi, kum saati, yedek sayfa, kelime paketleri, mürekkep renkleri, kâğıtlar ve kalem uçları; seviye, stok ve başarı kilitleriyle. Patrona yenilince galibiyet yazması düzeldi.
- `v0.11.0`: patlayan kelimeler kâğıda gerçek mürekkep sıçraması bırakır.
- `v0.10.0`: gerçek kayıt sesler: harfler daktilo tuşu, biten kelime baskı makinesi, yeni dalga satır zili, kaçan kelime yırtılan kâğıt sesi çıkarır.
- `v0.9.0`: kısa ara sahneler: kelimelerin döküldüğü boş sayfa, ters basılan kelimeler, atasözü patronu ve seferin iki sonu. Dokunuş ya da tuş hemen geçer; girişi menüdeki Hikâye düğmesi yeniden oynatır.
- `v0.8.0`: harflerde mekanik tıkırtı, yeni dalga sesi. Menüdeki sürüm yazısına dokununca hazır varlıkların kaynakları açılır.
- `v0.7.2`: tablette hızlı yazınca harf kaybolmaz; dokunmatikte ı ğ ü ş ö ç yerine düz harf de geçer; Bırak, Roket ve Duraklat düğmeleri topu örtmez. Android geri tuşu oyunu duraklatır, sayfadan çıkarmaz; duraklatınca dil ve ses düğmeleri skoru örtmez, menüde sürüm yazar.
- `v0.7.1`: telefonda ilk ipucu ekran düğmelerinin arkasında kalmıyor.
- `v0.7.0`: kendi kelime listen: Ayarlar'dan yaz, yapıştır ya da dosyadan al; liste yalnız cihazında kalır, günlük oyun herkese aynı kalır.
- `v0.6.2`: telefonda dik tutunca yan çevirme uyarısı; telefonda dokunmatik anlatım ve yerleşim, İngilizce arayüzde kalan Türkçeler, ses düzeyi dengesi.
- `v0.6.1`: itch.io tam ekran düğmesi sağ alttaki ses ve paylaş düğmelerini örtmüyor.
- `v0.6.0`: İngilizce arayüz (menüdeki düğme, kelimeler ve atasözleri de İngilizce), genel ses seviyesi ve oyun sonunda skor paylaşma.
- `v0.5.0`: telefonda klavyeyle yazarak oynama; Bırak, Roket ve Duraklat düğmeleri; oyun alanı açık klavyeye göre küçülür.
- `v0.4.0`: kelime zinciri ve yıldırım, yaklaşık 300 yeni kelime, yeni müzik.
- `v0.3.1`: küçük pencere düzeni (960x540 ve 640x360): küçük yazılar büyüyor, menü kartları genişliyor.
- `v0.3.0`: eşli mod (iki kişi tek klavye).
- `v0.2.0`: ilk yayın.

## Lisans

Kod MIT. Bkz. [LICENSE](LICENSE).

Mürekkep lekesi biçimleri: Kenney, [Splat Pack](https://kenney-assets.itch.io/splat-pack), CC0 (`lekeler.js`).

Müzik: "Sketchbook 2024-09-25", Abstraction (Tallbeard Studios), [FREE Music Loop Bundle](https://tallbeard.itch.io/music-loop-bundle), CC0. Ayrıntı: `muzik/KAYNAK.txt`.

Daktilo ve baskı makinesi sesleri: Work With Sounds ([Konrad Gutkowski](https://commons.wikimedia.org/wiki/File:WWS_Typewriter.ogg) ve [Technical Museum of Slovenia](https://commons.wikimedia.org/wiki/File:WWS_PrintingmachineTiegel.ogg)), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), kesilerek kullanıldı. Satır zili: _stubb, kâğıt: ci, [400 Sounds Pack](https://ci.itch.io/400-sounds-pack), dalga: Mak, [Camera Sounds Pack](https://makvocc.itch.io/camera-sounds-pack), CC0. Ayrıntı: `ses/KAYNAK.txt`.
