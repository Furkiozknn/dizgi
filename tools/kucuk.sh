#!/bin/bash
# Küçük ekran görüntüleri: menü, tek kişi oyun, eşli oyun, son ekranı; 960x540 ve 640x360. Sunucu 8766'da açık olmalı.
cd "$(dirname "$0")/.." || exit 1
mkdir -p ekran/kucuk
for s in ${BOYUT:-960x540 640x360}; do
  w=${s%x*}; h=${s#*x}
  bash tools/cek.sh "ekran/kucuk/menu-$s.png" "" $w $h 3000
  bash tools/cek.sh "ekran/kucuk/tek-$s.png" "demo=6&mod=sefer&tohum=7&ileri=9" $w $h 800
  bash tools/cek.sh "ekran/kucuk/esli-$s.png" "demo=6&mod=esli&tohum=7&ileri=9" $w $h 800
  bash tools/cek.sh "ekran/kucuk/ayar-$s.png" "sahne=ayar" $w $h 1500
  bash tools/cek.sh "ekran/kucuk/duello-$s.png" "sahne=duello" $w $h 1500
  bash tools/cek.sh "ekran/kucuk/son-$s.png" "demo=8&isabet=0.5&mod=esli&tohum=3&ileri=120" $w $h 800
done
