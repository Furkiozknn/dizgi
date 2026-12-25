# Dizgi — durum

- **Sürüm:** 0.4 (2026-12-22): kelime zinciri (`link`, `chain`, `chainUp`; ğ yerine g sayılır), havuz 690, müzik `muzik/matbaa.ogg` (CC0; açılamazsa eski üretilen döngü). 0.3 (2026-12-18): eşli mod (iki kişi tek klavye). 0.2: değerlendirme düzeltmeleri (sürdür, birikme sınırları, kontrast).
- **Ne:** Türkçe yazma nişancısı. Kelimeler gelir, ilk harf kilitler, kelime bitince harfler iki yana saçılarak patlar.
- **Teknoloji:** düz HTML5 Canvas + JavaScript. Kurulum ve bağımlılık yok.
  - `index.html` → `mantik.js` (saf oyun mantığı, node'da da çalışır) + `oyun.js` (görünüm, ses, girdi).
- **Çalıştırma:** klasörde `python -m http.server 8766 --bind 127.0.0.1`, sonra `http://127.0.0.1:8766/`.
  - itch.io'ya HTML olarak klasörün zip'i yüklenir. Çıkış düğmesi yok, tarayıcıya uygun.
- **Modlar:**
  - sefer: 10 dalga, sonunda atasözü patron.
  - sonsuz.
  - günlük: herkese aynı dizi, paylaşılabilir sonuç metni.
  - düello: iki kişi sırayla, aynı tohum, yan yana sonuç.
  - eşli: iki kişi tek klavyede, sol yarı (Q–T, A–G, Z–B) 1. oyuncu, sağ yarı 2. oyuncu. Her kelimeyi birlikte yazarlar; can ve seri ortak, sıradaki harfin altı sahibinin renginde. Katkı fiziksel tuş konumuyla sayılır; harf rengi ipucu Türkçe Q düzenine göredir (F klavyede ipucu yanıltabilir). Ekran görüntüsü headless Chrome ile alındı (yayin-gorsel/ekran-5.png); gerçek klavyeyle iki kişi denenmedi (Chrome uzantısı bağlı değildi). Rahat tempoda başlar.
- **Ayarlar:** ses, müzik, sarsıntı, Türkçe karaktersiz kelimeler, rahat tempo. localStorage `dizgi_v1` anahtarında saklanır.
- **Testler:** `node tests/test.js` → 90 geçti, 0 kaldı.
- **Profiller:**
  - `node tools/profiller.js 8 sefer` (ya da `sonsuz`, `duello`).
  - Harcama senaryosu: `node tools/profiller.js 8 sefer harcama`.
- **Kontrast:** `node tools/kontrast.js`.
- **Ekran görüntüsü:** `bash tools/cek.sh <cikti.png> "<sorgu>"` (başsız Chrome). Önce yerel sunucu açılmalı.
  - Geliştirici parametreleri:
    - `?demo=k/dk&isabet=&mod=&tohum=&dalga=`: otomatik oyuncu, kayıt yapmaz.
    - `?ileri=sn`: açılışta ileri sarar.
    - `?fps=1`
    - `?sahne=ayar|duello|ikon`
    - `?baslik=y`: afiş başlığı.
    - `?secme=0`: seçim ekranında bekler.
- **Değerlendirme yapıldı:** 2026-12-18. Rekabet incelemesi de yapıldı.
- **Yayın görselleri:** `yayin-gorsel/` (kapak 630×500, ikon 512, afiş 1280×640, ekran-1..4 1280×720).
- **Son yedek:** `_yedek\yazma-oyunu_20261218-175155_degerlendirme-sonrasi.zip` (önceki: `..._20261218-173512_ilk-surum.zip`).

## Çevrim içi oyun nasıl eklenir

Mantık (`DIZGI.Game`) girdiden ayrı. Tohum ve tuş dizisi aynıysa sonuç da aynı (`tohum_ayni_dizi` testi). Bu yüzden eşzamanlı düello için iki istemci aynı tohumu alıp yalnız kendi tuşlarını yerelde oynatır; birbirine yalnız puan ve dalga özetini (saniyede bir) bir WebSocket aktarıcısıyla yollar.

Günlük meydan okumada da sunucuya sonuç metni ve tuş kaydı gönderilir. Sunucu aynı tohumla tuşları yeniden oynatıp skoru doğrular.

## Bekleyen

- Acemi için "çok rahat" kademesi.
- Müziği kulakla denemek.
- Intel UHD'de, fiziksel klavyelerde ve mobilde deneme.

## v0.3.1 (2026-12-19): küçük ekran

- Tuval oranı korunarak küçülür; 960x540 ve 640x360'ta hiçbir şey kesilmez.
- Küçük yazılar (24 px altı) en az ~11 ekran pikseli olacak kadar büyür (en çok 1,6 kat). 1280x720 ve üstünde değişiklik yok.
- 640x360'ta menü ve ayar kartları 520'den 700'e genişler, büyüyen açıklamalar sığar.
- İlk dalga ipucu topun iki yanına bölündü; artık topun üstüne binmiyor.
- Denetim: `tools/kucuk.sh` (sunucu 8766) menü, ayarlar, düello, tek kişi, eşli ve son ekranını iki boyutta çeker. Gözle bakıldı: taşma yok. Testler 83/0.
- Oyun içi kelimeler 26 px kalır (640x360'ta ~13 ekran pikseli).
- Gerçek küçük pencerede elle oynanmadı.

## Dokunmatik (v0.5.0, 22.12.2026)
- `#dok` düğmeleri ve `dokGuncelle` (oyun.js); yazı gizli `#giris` kutusundan gelir.
- 844x390 ve dik ekran benzetiminde denendi; gerçek telefonda denenmedi.

## Dil, ses, paylaşma (v0.6.0, 22.12.2026)
- `ortak.js` + `ceviri.js`. Kodda Türkçe metin anahtardır; yeni metin ekleyince `ceviri` tablosuna İngilizcesi de eklenir (`#` sayı, `{}` herhangi metin, sıra aynı kalmalı).
- Çevrilmemiş metinler: konsolda `Ortak.eksik`.

## v0.6.2 (22.12.2026)
- Telefonda dik tutunca yan çevirme uyarısı; telefonda dokunmatik anlatım ve yerleşim, İngilizce arayüzde kalan Türkçeler, ses düzeyi dengesi.
- Dokunmatikte ayrı metin: çeviri tablosunda `DOKUNMA`. Paylaşma düğmesi tıklanarak denendi.

## v0.7.0 (22.12.2026)
- Kendi kelime listen: Ayarlar'dan yaz, yapıştır ya da dosyadan al; liste yalnız cihazında kalır, günlük oyun herkese aynı kalır.
- Kelime listesi: `listeOku` (2-14 harf, en çok 600), `listeKova`, en az 12 kelime; rekoru `<mod>_liste` olarak ayrı.

## v0.7.1 (22.12.2026)
- Telefonda ilk ipucu ekran düğmelerinin arkasında kalmıyor.

## v0.7.2 (23.12.2026)
- Tablette hızlı yazınca harf kaybolmaz; dokunmatikte ı ğ ü ş ö ç yerine düz harf de geçer; Bırak, Roket ve Duraklat düğmeleri topu örtmez. Android geri tuşu oyunu duraklatır, sayfadan çıkarmaz; duraklatınca dil ve ses düğmeleri skoru örtmez, menüde sürüm yazar.

## v0.8.0 (23.12.2026)
- Harflerde mekanik tıkırtı, yeni dalga sesi. Menüdeki sürüm yazısına dokununca hazır varlıkların kaynakları açılır.

## Ara sahneler (23.12.2026, yayında)
- `sahne.js` (ortak modül; bant, alt yazı, geçme) ve `oyun.js`deki "ara sahneler" bölümü. Giriş ilk sefer ya da sonsuzda bir kez (yeniden: menüde "hikâye"); 5. dalgadan (ters kelimeler) ve 10. dalgadan (patron) hemen önce birer kez geçiş; sefer her tamamlandığında ve sayfa ilk kez dolduğunda sonuç ekranından önce kapanış. Günlük, düello ve eşlide sahne yok. Kayıt `fo_sahne_dizgi_*`, deneme kancası `window.__sahne`.
- Sahne kendi boş oyunuyla çizilir (`sahneAc`): puan, süre ve dalga donuk bekler. Sahneyi geçen harf oyuna yazılmaz.

## v0.9.0 (23.12.2026)
- Kısa ara sahneler: kelimelerin döküldüğü boş sayfa, ters basılan kelimeler, atasözü patronu ve seferin iki sonu. Dokunuş ya da tuş hemen geçer; girişi menüdeki Hikâye düğmesi yeniden oynatır.

## v0.10.0 (23.12.2026)
- Gerçek kayıt sesler: harfler daktilo tuşu, biten kelime baskı makinesi, yeni dalga satır zili, kaçan kelime yırtılan kâğıt sesi çıkarır.

## Mürekkep lekeleri
- `lekeler.js`: 11 leke biçimi (Kenney, Splat Pack, CC0), `oyun.js` içinde `LEKE` ve `stamp`. Dosya gelmezse daire basılır.

## v0.11.0 (23.12.2026)
- Patlayan kelimeler kâğıda gerçek mürekkep sıçraması bırakır.

## Market
- Kurallar ve ekran `market.js` (yedi web oyununda aynı dosya, asıl testi `yaris/test/market.test.mjs`). Ürünler ve cüzdan oyunun kendi kodunda, `market` başlığı altında.
- Kademe: üründe `kd` (yoksa standart, `n` nadir, `a` altın, `e` efsane). Efsanenin fiyatı `[{}]`, koşulu `kosul()`.
- `save.murekkep`, `save.basilan` (toplam, seviye buradan), `save.altin`, `save.seferBitti`, `save.market`. Eski kayıt rekorlarına göre bir kez mürekkep ve altın harf alır.
- Donanım `D.Game` seçeneği `ek` ile gider; verilmezse kurallar eskisiyle aynıdır. Kum saati Tab tuşu ya da ekrandaki düğme.
- Paket kelimeleri ortak listeye altı kez eklenir, günlükte kullanılmaz. Renkler `gorunumKur` ile yerinde değişir; yeni renklerin kontrastı ölçüldü (en az 4,3:1).
- Aynı sürümde düzeltildi: patrona yenilmek ya da son canı dalganın son kelimesinde kaybetmek galibiyet ya da biten dalga sayılıyordu.
- Sesler kulakla dinlenmedi.

## v0.12.0 (23.12.2026)
- Oyun içi market: mürekkep ve altın harfle baskı makinesi, kum saati, yedek sayfa, kelime paketleri, mürekkep renkleri, kâğıtlar ve kalem uçları; seviye, stok ve başarı kilitleriyle. Patrona yenilince galibiyet yazması düzeldi.

## v0.13.0 (23.12.2026)
- Market ürünleri standart, nadir, altın ve efsane diye ayrıldı; her kademenin kendi rozeti ve çerçevesi var. Altın uç artık parayla değil, seferi bitirince açılır.

## v0.14.0 (23.12.2026)
- Telefon ve tablet için oyunun kendi ekran klavyesi: sistem klavyesi açılmaz, iki parmakla yazılır, dik de yan da oynanır; dokunmatikte kelimeler biraz daha yavaş gelir. Yarıda bırakılan oyunun mürekkebi ve rekoru kaydedilir, devam edince üçten geri sayar. Müzik dosyası küçüldü, İngilizcede kalan yazılar çevrildi.

## Android paketi (23.12.2026)
- Paket adı `io.github.furkiozknn.dizgi`, v0.16.0, sürüm kodu 1. Kaynak bu deponun dışında, `D:\Claude Code\android` klasöründe; oyun dosyaları buradan kopyalanır. Kancalar: `Ortak.geri()`, `Ortak.oyunda`, `window.GIZLILIK`, `__durum()`, `__ses()`, `__kutular()`.
- v0.16.0 paketi (24.12.2026): 0.15.0 üstüne yalnız market resimleri. Paketin içi depodaki dosyalarla aynı; yalnız kaynaklar listesine paketteki iki kütüphanenin lisans satırı eklenir. İzin yok, imza anahtarı aynı; APK 2,6 MB, AAB 3,2 MB. Bilgisayarda 0.15.0 paketinden güncelleme denendi: alınan ürünler duruyor, bütün resimler geliyor. Tablette 0.15.0 üstüne kuruldu: açılıyor, kayıt duruyor, market resimleri geliyor; bu paketle tur oynanmadı.
- Google Play'e yüklenecekler tek klasörde: `D:\Claude Code\android\dizgi\yukleme` (AAB, ikon, kapak, ekran görüntüleri, mağaza metni, form cevapları, gizlilik metni). `python -X utf8 yukleme.py dizgi` klasörü yeniden kurar ve Google'ın koşullarına göre denetler. Hedef yaş 13 ve üstü; gizlilik metni de öyle der, aynı metin oyunun içinde var, biri değişirse öteki de değişmeli. Gizlilik sayfası yayında (24.12.2026): `furkiozknn.github.io/dizgi/gizlilik.html`; aynı metin Android paketinin içinde de var, biri değişirse öteki de değişmeli.
- Tablet (Galaxy Tab A7, Android 12) denemesinde dönme bölümü gerçek bir hata buldu: yandan dike dönünce sayfa küçük kalıyordu, `minimum-scale=1` ile düzeldi. Düzeltilmiş paketle dönme, geri tuşu, çentik, yazı boyu ve İngilizce bölümleri 20/20, v0.15.0 ile tam deneme 38/38. 20 dakikada 60 kare, 26,5 derece, bellek 118 MB, dışarı giden istek yok.
- Boyut (v0.15.0): APK 2,2 MB, AAB 2,8 MB. Web paketi 2,9 MB'den 1,3 MB'ye indi (`muzik` yeniden sıkıştırıldı).
- Elde denenemeyen: gelen arama, dar ve çentikli gerçek telefon, kulaklık çıkınca ses.

## v0.14.1 (23.12.2026)
- En büyük yazı boyunda market başlığındaki sayı kapatma düğmesinin altında kalmaz.

## v0.15.0 (23.12.2026)
- Ana menüde en üstte tek büyük Oyna düğmesi var, öteki kipler ve ayarlar altında daha sakin durur; oyna yazmak da sefer yazmak da başlatır. Can giden dalga artık hatasız sayılmaz. Markette ürün alınca düğme yerinden oynamaz.

## v0.16.0 (24.12.2026)
- Marketteki her ürünün artık resmi var. Baskı makinesinin, harf çekmecesinin, kelime paketlerinin, mürekkeplerin ve kâğıtların ne yaptığı okumadan anlaşılır; kilit, kademe ve stok resmin üstünde görünür.
- GitHub ve itch.io'da yayında (24.12.2026), Google Play'e yüklenmedi. Resimler `market/`; üreten: `D:\Claude Code\yayin\araclar\market-gorsel.mjs`. Ürün, fiyat ve kural aynı.

## v0.16.1 (25.12.2026)
- Patronun cümlesini yarıda bırakınca boşlukla geri dönebilirsin, artık yenilemez hâle gelmez. İkinci Kalkan da bir yanlışı bağışlar, oyun sonu iki kez yazılmaz, ayarlarda Enter hata vermez. Ses kapalıyken efektler bellekte birikmez.

## Canlı ilk dalgalar (25.12.2026, v0.16.2 ile yayında)
- Sefer ve sonsuzun ilk üç dalgasında kelime aralığı oyuncuya uyar (`canli`, `tez`, `CANLI_DALGA`, `TEZ_SINIR`): kelimeyi ekranın üst bölümünde bitirene ekranda üç kelime tutulur, yavaş yazana eski aralık kalır. İlk dalga herkese iki kelimeyle açılır. Kelime sayısı, hız ve 4. dalgadan sonrası aynı; günlük, düello, eşli ve rahat tempo değişmedi. Yan tutulan telefonda kelime üst kenardan ağır ağır girmek yerine okunur yerde belirir.
- Ölçüm (dakikada 60 kelime yazan model): ilk üç dalgada ekranın boş kaldığı süre %71, %61, %46 yerine %32, %22, %16; yan tutulan telefonda %80, %72, %63 yerine %15, %25, %32.

## v0.16.2 (25.12.2026)
- İlk üç dalga yazma hızına uyar. Hızlı yazan artık boş ekrana bakıp beklemez, yavaş yazana eskisi gibi gelir. Yan tutulan telefonda kelimeler ekranın dışından ağır ağır girmek yerine okunacak yerde belirir. Günlük sınav, düello ve eşli oyun aynı.

## Sonraki güncelleme (liste, 24.12.2026)

23.12.2026 karakter testi ve telefon boyu denemesinden kalanlar. Hiçbiri oyunu bozmuyor; işe başlarken önce hâlâ geçerli mi bak.

- Telefon, dik (360 geniş): ekran tuşları 25 piksel; gerçek parmakla denenmeli.
- İlk kısa tur 4-6 mürekkep, en ucuz ürün 40. Market ilk açılışta 17 karttan 15'i kilitli ve kırmızı yazılı: sönük gri olsun, uzak kademeler "sonra" başlığında toplansın.
- Seri, zincir ve topun altındaki pembe yay ilk göründüğünde tek cümleyle anlatılsın.
- 4. dalgadan sonra da tempo ustaya uysun (hızlı yazanda 4. ve 5. dalganın yarısı boş).
- Altın kâğıda desen; "koleksiyon x/17" sayacı.
