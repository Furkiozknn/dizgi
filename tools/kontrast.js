// WCAG kontrast orani: node tools/kontrast.js
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const L = h => { const [r, g, b] = hex(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const pairs = [
  ['kelime metni (murekkep) / kart', '#1f2140', '#fffaf0'],
  ['yazilmis harf (pembeYazi) / kart', '#d62e5a', '#fffaf0'],
  ['aciklama (lacivert) / kagit', '#3056a8', '#f3ead8'],
  ['ipucu (soluk) / kagit', '#6b634f', '#f3ead8'],
  ['puan (murekkep) / kagit', '#1f2140', '#f3ead8'],
  ['patron basligi (murekkep) / sari', '#1f2140', '#f5b330'],
  ['kalkan cercevesi (turkuaz) / kagit', '#0f8a82', '#f3ead8'],
  ['seri carpani (pembeYazi) / kagit', '#d62e5a', '#f3ead8'],
];
for (const [n, a, b] of pairs) console.log(`${ratio(a, b).toFixed(2).padStart(6)}:1  ${n}  ${a} / ${b}`);
