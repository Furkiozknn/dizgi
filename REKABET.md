# Dizgi — rekabet incelemesi

Tarih: 2026-12-18. Yöntem: `_ortak/REKABET-INCELEMESI.md` adım 1–7, 4b ve 6b.

## 1. Rakipler

| Oyun | Tür / fiyat | Puan (adet) | Öne çıkan | Zayıf yan |
|---|---|---|---|---|
| ZType | Tarayıcı, ücretsiz | — (çok bilinen) | Hız, sade uzay görünümü, kilit sistemi | Reklam ekranın yarısı; küçük, üst üste binen etiketler; yalnız İngilizce |
| Battle Typer | CrazyGames, ücretsiz | 8.6 / 3.254 oy | Hızlı başlangıç | Gerçek kelime değil, rastgele büyük harf; 25 sn'de oyun biter; sonda yalnız puan |
| Typing of the Dead: Overkill | Steam, ücretli | %87 / 2.363 | Mizah, eşli oyun | Teknik hatalar; aynı kelimeler tekrar eder |
| Epistory | Steam, ücretli | %95 / 2.242 | Sanat ve sunum, keşif | Yavaş tempo; kelime listesi sınırlı |
| Nanotale | Steam, ücretli | %77 / 704 | Sanat | Tekrar, tempo düşüşü |
| Typer Shark Deluxe | Steam, ücretli | %87 / 455 | Pratik değeri, basit kurallar | Eski görünüm |
| TypeWar, Type & Destroy, Keystroke Supernova, Type 'em Up, Typing Bullets | Tarayıcı / küçük | düşük örneklem | Hızlı oturum | Kalabalık ekran, tekrar eden kelimeler |

Türkçe kelimelerle oynanan bir yazma nişancısı bulamadım (Steam, itch.io ve tarayıcı portallarında aradım).

## 2. Kendi oynadıklarım

- **ZType:** zty.pe'de yaklaşık 3 dakika, dalga 1–3.
  - Kilit iyi çalışıyor; yanlış tuş kilidi bozmuyor.
  - Ekran kalabalıklaşınca etiketler birbirine biniyor.
  - Reklam oyun alanını daraltıyor.
- **Battle Typer:** CrazyGames'te.
  - Rastgele harf dizileri yazılıyor, okuma keyfi yok.
  - Birkaç hatada 25 saniyede oyun bitti.
  - Bitiş ekranında hız ya da isabet gösterilmiyor.

## 3. Yorum analizi (Steam ve portal yorumları)

- **Övülen:** sanat ve sunum; pratik değeri (yazma hızı gerçekten artıyor); mizah; eşli oyun.
- **Şikâyet:**
  1. Kelime listesi tekrar ediyor.
  2. Aynı harfle başlayan kelimeler kilidi karıştırıyor.
  3. Kelimeler üst üste biniyor, ekran okunmuyor.
  4. Hata cezası çok sert.
  5. Teknik hatalar var.
- **İstenen:** kolay mod, ayarların kalması, kayıt.
- **Bırakma nedenleri:** tekrar eden içerik; kalabalık ve okunmayan ekran.

## 4. Dizgi'ye uygulanan dersler

| Ders | Dizgi'de |
|---|---|
| Tekrar eden kelime | 396 günlük Türkçe kelime ve 18 atasözü. Mümkünse ekranda aynı harfle başlayan iki kelime aynı anda bulunmaz. |
| Kilit karışıklığı | İlk harf en yakındaki kelimeyi kilitler. Yanlış tuş kilidi bozmaz, yalnız seriyi bozar. Geri tuşu kilidi bırakır. |
| Üst üste binme | `separate()` yan yana gelen kartları iter. Kelimeler üst köşedeki puan yazısına girmez. |
| Sert ceza | 3 can, damla simgesi. "Rahat tempo" ayarı yavaşlatır. Erken ölümde bu ayar önerilir. |
| Kolay mod / kayıt | Rahat tempo, karaktersiz kelimeler, ses ayarları ve rekorlar localStorage'da saklanır. |
| Bitiş ekranı | Kelime/dk, isabet, en uzun seri, patlayan kelime sayısı, dalga. |
| Arkadaşla | Sıralı düello: aynı tohum, yan yana sonuç. Günlük meydan okuma: paylaşılabilir sonuç metni. |
| Türkçe klavye | tr-TR büyük/küçük harf kuralları (i/İ, ı/I). CapsLock açıkken I, i sayılır. Gizli metin kutusu IME ve sanal klavyeden gelen harfi de alır. |
| Ç yerine c basanlar | 3 kez Türkçe harfin yerine karşılığı basılırsa "karaktersiz" ayarı önerilir. |

## 5. Görsel kalite ve akış (4b)

- **Sanat yönü:** risograf baskı. Krem kâğıt üstünde iki floresan mürekkep (pembe ve lacivert), hafif baskı kayması, yarım ton noktalı gölgeler ve ince kâğıt greni.
- **Diğer oyunlardan farkı:**
  - Issız Ada kâğıt kesiği ve sıcak palet kullanıyor.
  - Işık Kafesi neon kullanıyor.
  - Riso'nun iki mürekkep, yarım ton ve kayma dili başka hiçbir oyunda yok.
- **Palet** (tek yer: `oyun.js` içindeki `PAL`):

| Ad | Hex | Kullanım |
|---|---|---|
| kagit | `#f3ead8` | zemin |
| kagitKoyu | `#e3d5b8` | zemin gölgesi |
| kart | `#fffaf0` | kelime kartı |
| murekkep | `#1f2140` | metin (nötr koyu) |
| lacivert | `#3056a8` | ikinci mürekkep, açıklamalar |
| pembe | `#ff4f7b` | **vurgu**: kilit, patlama, can |
| pembeYazi | `#d62e5a` | pembe yazı (kontrast için koyu ton) |
| sari | `#f5b330` | patron başlığı, yüksek seri |
| turkuaz | `#0f8a82` | kalkanlı hedef |
| soluk | `#6b634f` | ipucu yazısı |

- **Kontrast** (`node tools/kontrast.js`):

| Çift | Oran | Hedef |
|---|---|---|
| kelime / kart | 14.95:1 | ≥4.5 ✔ |
| puan / kâğıt | 13.02:1 | ≥4.5 ✔ |
| patron başlığı / sarı | 8.43:1 | ≥4.5 ✔ |
| açıklama (lacivert) / kâğıt | 5.81:1 | ≥4.5 ✔ |
| ipucu (soluk) / kâğıt | 4.99:1 | ≥4.5 ✔ |
| yazılmış harf (pembeYazi) / kart | 4.59:1 | ≥4.5 ✔ |
| seri çarpanı (pembeYazi, 26 px kalın) / kâğıt | 4.00:1 | ≥3 büyük yazı ✔ |
| kalkan çerçevesi (turkuaz) / kâğıt | 3.53:1 | ≥3 grafik ✔ |

  İlk sürümde pembe yazı 3.03:1, ipucu 3.27:1 ve turkuaz 2.61:1'di. Yazı için koyu tonlar eklendi; parlak pembe yalnız şekillerde kaldı.

- **Geri bildirim:**
  - Her tuşta tık sesi, mürekkep atışı ve harf zıplaması.
  - Yanlış tuşta tok ses ve kart titremesi.
  - Patlamada harfler atış yönünün iki yanına saçılır, nokta patlaması ve leke çıkar.
  - Efektler kelimelerin altında çizilir; uçan harfler hızla solar. Sıradaki harf her zaman okunur.
- **Tempo:**
  - Her dalga yeni bir şey getirir: kısa → hızlı → uzun → kalkanlı → ters → karışık → uzun kelime → sürü → hepsi → patron.
  - Simülasyonda en uzun boş (yeni kelime ya da patlama olmayan) süre sefer modunda 4–10 sn.
  - Sonsuz modda bu süre 12 sn'ye kadar çıkıyor; o sırada oyuncu patron atasözünü yazıyor.
  - Dalgalar 30–60 sn, aralarda seçim ekranı var.
- **FPS:** Chrome, 1536×686, dalga 8, 12 hedef ve patlamalarla 28 sn ölçüm: ortalama 57, en düşük 55 (ekran 60 Hz). JS belleği 7 MB. Intel UHD'de ayrıca denenmedi.
- **960×540:** `ekran/oyun-960x540.png`. Kelimeler, puan ve can okunuyor.
- **Ekranlar:** `ekran/` (menü, dalga 8, patron, 960×540).

  Oyun ilk günden bu görünümle yapıldı. Ayrı bir "önce" görüntüsü yok; ilk görünüm ile son görünüm arasındaki fark kontrast düzeltmesi.
