# Dizgi — değerlendirme

Tarih: 2026-12-18. Süreç: `_ortak/DEGERLENDIRME.md`.

Kaynaklar:
- **Ölçüm:** `node tools/profiller.js` (gerçek `key()` yolundan yazan otomatik oyuncular), tarayıcıda Claude-in-Chrome ile gerçek tuş girdisi ve FPS sayacı.
- **Yargı:** puanlar ve "eğlenceli mi" yorumları benim değerlendirmem; gerçek oyuncuyla doğrulanmadı.

## 1. Referans oyunlar

ZType, Battle Typer, Typing of the Dead: Overkill, Epistory, Typer Shark Deluxe. Ayrıntı ve kaynaklar `REKABET.md` içinde.

| Ölçüt | Dizgi | Durum |
|---|---|---|
| 1. Mekanik ve döngü | Kilit + yaz + patlat; 5 hedef türü (normal, hızlı, kalkanlı, ters, patron); dalga arası seçim | ZType ile denk. Battle Typer'dan ileride (gerçek kelime). Epistory'den geride (keşif ve hikâye yok). |
| 2. Görsel | Riso baskı dili, yarım ton gölgeler, yönlü harf patlaması | Tarayıcı rakiplerinden ileride. Epistory ve Overkill'den geride (el çizimi ve 3B yok). |
| 3. Arayüz | Her şey yazarak seçilir, oklar ve tıklama da çalışır. Kontrast ≥4.5:1. 960×540'ta okunur. | İleride (ZType'ta etiketler biniyor, reklam yer kaplıyor). |
| 4. İlerleme ve ödül | 10 dalgalık sefer, rekorlar, 6 güçlendirme | Denk. Kalıcı açılım yok; ticari oyunlardan geride. |
| 5. Zorluk | Hafif ceza (seri bozulur, kilit kalır), rahat tempo, kaldığın dalgadan sürdürme | İleride (Battle Typer 25 saniyede bitiyor). |
| 6. Oyunda tutma | Günlük meydan okuma, seri çarpanı, rekor | Denk. |
| 7. Tekrar oynanabilirlik | Tohumlu dizi, 396 kelime, 18 atasözü, sonsuz mod | Denk. Kelime havuzu Epistory'den küçük. |
| 8. İçerik çeşitliliği | 3 mod + düello, 5 hedef türü, 6 güçlendirme | Tarayıcı rakipleriyle denk, ticari oyunlardan geride. |
| 9. Para ve ücretsizlik | Tamamen ücretsiz, reklamsız | İleride (tarayıcı rakiplerinde yoğun reklam). |
| 10. Performans | Dalga 8'de 12 hedef + patlama: 57 FPS ort., en düşük 55; 7 MB JS belleği; açılış anlık (~82 KB kod, dış dosya yok) | İleride (ZType reklamlarla ağırlaşıyor). |

**Üstün olabileceğimiz yer:** Türkçe yazma nişancısı yok. Türkçe kurallar (i/İ, ı/I), günlük kelimeler, atasözü patronlar ve tek tuşla ASCII seçeneği bu oyunu türde tek yapıyor.

## 2–3. Sekiz profil ve simülasyon

Otomatik oyuncu ayarları:

| Profil | Hız | İsabet | Tepki |
|---|---|---|---|
| acemi | 18 k/dk | %88 | 0.9 sn |
| ortalama | 35 k/dk | %93 | — |
| hızlı | 60 k/dk | — | — |
| usta | 95 k/dk | — | — |
| dikkatsiz | 70 k/dk | %84 | — |
| titiz | 25 k/dk | %99.5 | — |

Ek profiller:
- **yabancı:** Türkçe harfin yerine karşılığını basar.
- **yabancı_tk:** aynı oyuncu, karaktersiz ayarı açık.
- **rahat:** acemi ve titizin rahat tempo açık hâli.

Son ölçümler, sefer modu, 8 tohum (`node tools/profiller.js 8 sefer`):

| Profil | Bitiren | Ort. dalga | k/dk | İsabet | Süre dk | En uzun boş sn |
|---|---|---|---|---|---|---|
| acemi | 0/8 | 2.9 | 13 | %86 | 2.1 | 7.0 |
| ortalama | 2/8 | 8.6 | 24 | %92 | 6.0 | 4.9 |
| hızlı | 8/8 | 10 | 32 | %95 | 5.3 | 4.1 |
| usta | 8/8 | 10 | 34 | %98 | 5.0 | 4.5 |
| dikkatsiz | 8/8 | 10 | 32 | %84 | 5.3 | 3.6 |
| titiz | 0/8 | 6.5 | 19 | %100 | 4.9 | 6.2 |
| yabancı | 0/8 | 1.3 | 5 | %15 | 0.8 | 10.3 |
| yabancı_tk | 8/8 | 10 | 29 | %95 | 5.9 | 3.8 |
| acemi_rahat | 0/8 | 5.5 | 12 | %86 | 5.9 | 9.8 |
| titiz_rahat | 7/8 | 9.9 | 19 | %100 | 9.0 | 7.4 |

Sefer modunda hızlı oyuncuların k/dk değeri ~34'te tavan yapıyor: kelimeler bundan hızlı gelmiyor. Gerçek hızı sonsuz mod ölçüyor (usta 50 k/dk).

Sonsuz mod, 4 tohum (son ayar):

| Profil | Ort. dalga | Süre dk | k/dk |
|---|---|---|---|
| ortalama | 9.8 | 6.7 | 24 |
| hızlı | 27.5 | 14.2 | 38 |
| usta | 42.5 | 18.3 | 50 |
| dikkatsiz | 28.0 | 14.6 | 38 |
| titiz_rahat | 13.8 | 12.3 | 19 |

Düello modunda (5 dalga) koşular 2–4 dakika sürüyor. Ortalama, hızlı ve usta profillerin hepsi 6/6 bitiriyor; puan farkı beceriden geliyor (15.550 / 21.742 / 33.238).

### Profil değerlendirmeleri

Puanlar 10 üzerinden: Genel / Eğlence / Kolaylık / İlerleme / Tekrar. Yargıya dayanır.

1. **Sıradan (ortalama profili): 7 / 7 / 8 / 6 / 7.**
   - Ne yaptı: seferi 6 dakikada 8–9. dalgaya kadar götürdü, her kelimede tık ve patlama gördü.
   - En büyük sorun: 8–9. dalgada ölünce baştan başlamak.
   - Çözüm: "sürdür" eklendi.
2. **Acemi (18 k/dk): 5 / 6 / 7 / 4 / 5.**
   - Ne yaptı: 2 dakikada 3. dalgada öldü. Bitiş ekranı "rahat" ayarını önerdi; rahatla 5.5. dalgaya ve 6 dakikaya çıktı.
   - En büyük sorun: rahat tempoda bile sefer bitmiyor.
   - Öneri: rahat tempoya ikinci kademe ("çok rahat") ya da dalga başına kelime sayısını azaltan bir seçenek. Uygulanmadı; bkz. §8.
3. **Hırslı (usta ve dikkatsiz): 7 / 8 / 8 / 6 / 7.**
   - Ne yaptı: seferi 5 dakikada bitirdi, ~89 bin puan aldı. Dikkatsiz oyuncu da bitirdi ama puanı yarıdaydı (31 bin), çünkü seri çarpanı hatayı cezalandırıyor.
   - En büyük sorun: ilk sürümde sonsuz modda 30 dakika hiç hasar almadı.
   - Çözüm: birikme sınırları ve tur başına sertleşen hız. Şimdi 14–18 dakikada bitiyor.
4. **Hikâye seven: 4 / 5 / 8 / 4 / 4.**
   - Ne var: hikâye yok. Atmosfer riso görünümü, atasözü patronlar ve "Sayfa doldu" gibi dil oyunlarından geliyor.
   - Öneri: dalga girişlerine kısa bir çerçeve hikâyesi (ör. matbaada dizgici çırak). Prototip kapsamı dışında bırakıldı.
5. **Keşifçi (yabancı ve yabancı_tk ile ayar keşfi): 6 / 6 / 7 / 5 / 6.**
   - Ne yaptı: ayarları gezdi, karaktersiz modu buldu, ters ve kalkanlı hedefleri ve patron atasözlerini gördü.
   - Türkçe harfsiz klavyede oyun ilk dalgada bitiyor (%15 isabet). Üçüncü yanlış "c/ç" denemesinde ayar öneren bir uyarı çıkıyor. Ayar açılınca 8/8 bitiriyor.
   - Eksik: gizli içerik ve sır yok.
6. **Çok harcayan:** bkz. 2b.
7. **Ücretsiz oynayan:** bkz. 2b. Oyunun tamamı ücretsiz; duvar yalnız beceri duvarı.
8. **Yayıncı: 7 / 8 / 8 / 5 / 7.**
   - İzlenesi anlar: yönlü harf patlaması, patron atasözünün zincirleme patlatması, seri çarpanının büyümesi.
   - Paylaşılabilir: günlük sonucun ■□ metni.
   - Düello izleyiciyle oynanabilir (sırayla klavye).
   - Eksik: tekrar izleme ya da GIF yok.

Birleşik değerlendirme: çekirdek döngü sağlam ve okunaklı, Türkçe desteği türde benzersiz. Zayıf yan: uzun vadeli hedef (açılım, hikâye) yok.

**Genel başarı puanı: 6.5 / 10.** Bir günlük prototip için iyi; ticari rakiplerle aynı yerde değil.

## 2b. Varsayımsal harcama senaryosu

Oyunda mağaza yok, eklenmedi. Simülasyon yalnız `tools/profiller.js` içinde.

Para olsaydı satabileceği şeyler:
- **Devam hakkı** (ölünce aynı yerden 1 canla sür): güç satar.
- **Başlangıç güçlendirmesi** (sakin ×2, kalkan, ritim): güç satar.
- **Mürekkep renkleri ve kâğıt dokuları:** yalnız görünüm.

Aynı beceri (ortalama profil), sefer modu, 8 tohum (`node tools/profiller.js 8 sefer harcama`):

| Düzey | Satın aldığı | Bitiren | Ort. dalga | Puan | Süre dk | Kullanılan devam |
|---|---|---|---|---|---|---|
| Bedava | — | 2/8 | 8.6 | 34.858 | 6.0 | 0 |
| Az | 1 devam hakkı, ilk ölümde | 5/8 | 9.5 | 38.470 | 6.4 | 0.8 |
| Bol | sınırsız devam + 4 başlangıç güçlendirmesi | 8/8 | 10 | 50.924 | 7.1 | 0.3 |

Sonsuz modda bol harcayan 30 dakikalık sınıra kadar sürdü: ortalama 71 devam, dalga 65. Bu noktada beceri artık önemsiz.

Ölçüme dayanan yanıtlar:
- **Bedava oynayan her içeriğe ulaşabiliyor mu?** Evet, beceri yeterse. Ortalama oyuncu için duvar 8–9. dalga, oraya 5–6 dakikada geliyor. Rahat tempo bu duvarı aşırıyor (titiz_rahat 7/8).
- **Az harcayanın alım anı:** 5–6 dakika oynadıktan sonra 8–9. dalgada ölüp baştan başlama zorunluluğu. Bu bir tasarım kusuruydu (anlamsız tekrar).
- **Bol harcayan:** sefer 7 dakikada biter. Beceri yalnız puanı etkiler. Sonsuz modda sınırsız devam oyunu anlamsızlaştırıyor.
- **Güç farkı adil mi?** Hayır: bol harcayan 8/8, bedava 2/8.

Tasarıma çevrilen sonuç:
- **Uygulandı:** seferde 3. dalgadan sonra ölünce "sürdür": kaldığın dalgadan 3 canla yeniden başla.
  - Ücretsiz, rekora sayılmaz.
  - Az harcayanın satın alacağı anı bedavaya dönüştürüyor; rekor tablosunu da korumuş oluyor.
  - Tarayıcıda gerçek girdiyle denendi: 4. dalgada ölüm → "sürdür" yazıldı → 4. dalga, 3 can, işaretli bitiş ekranı.
- Günlük ve düello modlarına "sürdür" konmadı; adil karşılaştırmayı bozardı.

Yapılamayan: gerçek insanların gerçek parayla nasıl davranacağı test edilemez. Yukarıdaki alım anları simülasyon ve akıl yürütmeye dayanıyor.

## 4–5. Sorunlar, düzeltmeler, yeniden test

| # | Önem | Sorun | Durum |
|---|---|---|---|
| 1 | Oynanışı bozan | Chrome'da bazı Türkçe harfler (ş ğ ü ç ö İ) keydown olmadan geliyor; "taşı" yazılamıyordu | Düzeldi: gizli metin kutusunun `input` olayı da dinleniyor. "günlük, öğle, çorba, yıl, dök" gerçek girdiyle yazıldı. |
| 2 | Oynanışı bozan | Sonsuz modda "sakin" sınırsız birikiyor (10 seçimde hız %28); 30 dakikada hasar yok | Düzeldi: birikme sınırları (sakin 3, dalga 2, kalkan 2, ritim 1) ve tur başına %70 hız artışı. Test: `surdurme_ve_birikme_siniri`. |
| 3 | Deneyim | Kelimeler üst üste biniyordu ("taşı" ve "kuzu") | Düzeldi: `separate()`. Kelimeler köşelerdeki puan ve dalga yazısından uzakta doğuyor. |
| 4 | Deneyim | Bildirim kartı oyun alanının ortasında kelimelerin üstüne çıkıyordu | Düzeldi: sağ alt köşeye taşındı. |
| 5 | Deneyim | İlk oyunda "Yeni rekor!" yazıyordu | Düzeldi: önceki rekor varsa gösteriliyor. |
| 6 | Okunabilirlik | Pembe yazı 3.03:1, ipucu 3.27:1, turkuaz 2.61:1 | Düzeldi: 4.59 / 4.99 / 3.53 (bkz. REKABET.md). |
| 7 | Deneyim | Ayarlar ekranında alt ipucu "geri" satırının üstüne biniyordu | Düzeldi, tarayıcıda görüldü. |
| 8 | Teknik | Güncelleme sonrası tarayıcı eski betiği önbellekten yüklüyor | Düzeldi: `index.html` betiklere `?v=` sürüm eki. |
| 9 | Denge | Erken sürümde usta seferi 4 dakikada, ortalama 7/8 bitiriyordu | Dalgalar yeniden ayarlandı: usta 5 dk, ortalama 2/8 + sürdür. |

İlk ve son karşılaştırması:

| Ölçüm | İlk | Son |
|---|---|---|
| Ortalama, sefer bitiren | 7/8 (çok kolay) | 2/8 (sürdür ile kademeli) |
| Usta, sefer süresi | 4.0 dk | 5.0 dk |
| Usta, sonsuz modda ölüm | yok (30 dk sınırı) | 18.3 dk |
| Hızlı, sonsuz modda ölüm | yok (30 dk sınırı) | 14.2 dk |
| En düşük kontrast (yazı) | 3.03:1 | 4.59:1 (büyük yazı 4.00:1) |

Testler: `node tests/test.js` → 79 geçti, 0 kaldı.

## 6. Dört alan

- **Performans:** 57 FPS ortalama, en düşük 55. 7 MB bellek. Lekeler 0.5 sn'de bir soluyor; parçacıklar ömürlü.
  - Sonsuz modda 18 dakikalık simülasyon mantık tarafında sorunsuz.
  - Tarayıcıda uzun oturum sızıntı ölçümü 30 sn ile sınırlı kaldı.
- **Hata kontrolü:**
  - Bozuk localStorage (`{bozuk`) ile açılış denendi: varsayılanlara döndü, ayar yeniden kaydedildi.
  - Pencere boyutu: DPR ve letterbox ile ölçekleniyor; 960×540 ekran görüntüsü alındı.
  - Sekme gizlenince oyun duruyor.
  - Hızlı art arda tıklama ayrıca denenmedi.
- **Deneyim:**
  - İlk 60 saniye: menüde yazarak seçim. 1. dalgada kısa kelimeler ve açıklayıcı bant.
  - İlk yanlışta hafif ceza, Ç yerine C basana ayar önerisi.
- **Uzun vade:** sonsuz mod, günlük meydan okuma ve düello var. Kalıcı açılım yok; 20–30 dakika sonra tek hedef rekor.

## 7. Çözülmemiş eksikler

- Acemi (18 k/dk) rahat tempoda bile seferi bitiremiyor; "çok rahat" kademesi önerisi duruyor.
- Hikâye ve keşif içeriği yok.
- Kelime havuzu 396 kelime. Uzun oturumda tekrar hissedilebilir; havuz büyütülebilir.
- Tekrar izleme ve GIF dışa aktarma yok.

## 8. Yapılamayan testler

- Gerçek insanla eğlence testi.
- Ses kalitesinin kulakla değerlendirilmesi: sesler yalnız kod olarak üretildi, dinlenmedi.
- Intel UHD üzerinde FPS.
- Fiziksel Türkçe Q ve F klavyelerle deneme: girdi Chrome eklentisinin tuş ve metin olaylarıyla denendi.
- Mobil ve sanal klavye.
- Gerçek para davranışı.
