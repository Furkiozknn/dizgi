# Dizgi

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
| Duraklat | Esc |
| Menüde seçim | Seçeneğin adını yaz, ya da ok tuşları + Enter, ya da tıkla |

Türkçe klavye gerekir (ç ğ ı ö ş ü). Klavyende bu harfler yoksa Ayarlar'dan **Türkçe karaktersiz kelimeler** seçeneğini aç.

## Modlar

- **Sefer:** 10 dalga, sonunda atasözü patron. 3. dalgadan sonra kaybedersen kaldığın dalgadan sürdürebilirsin (rekora sayılmaz).
- **Sonsuz:** dalgalar bitmez, hız artar.
- **Günlük:** o gün herkese aynı kelimeler; sonucu metin olarak kopyalayıp paylaşabilirsin.
- **Düello:** iki kişi sırayla, aynı dalgalar; sonuçlar yan yana.
- **Eşli:** iki kişi tek klavyede; sol yarı 1. oyuncu, sağ yarı 2. oyuncu. Her kelime birlikte yazılır, can ve seri ortaktır.

## Özellikler

- Beş hedef türü: normal, hızlı, kalkanlı, ters yazılmış, patron
- Dalga aralarında yazarak seçilen altı güçlendirme
- Seri çarpanı, rekorlar, rahat tempo ayarı
- Türkçe büyük/küçük harf kuralları (i/İ, ı/I)
- Bütün görseller ve sesler kodla üretilir; hazır varlık, dış dosya ve bağımlılık yok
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
- `DURUM.md`: durum, `DEGERLENDIRME.md`: oyuncu profilleriyle değerlendirme, `REKABET.md`: rakip incelemesi

## Sürüm

- `v0.3.1`: küçük pencere düzeni (960x540 ve 640x360): küçük yazılar büyüyor, menü kartları genişliyor.
- `v0.3.0`: eşli mod (iki kişi tek klavye).
- `v0.2.0`: ilk yayın.

## Lisans

MIT. Bkz. [LICENSE](LICENSE).
