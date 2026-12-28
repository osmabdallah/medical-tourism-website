(function(){
// Median clinic prices (USD) from Osman's WhatClinic workbook, Dec 2026.
// Order: Egypt, Turkey, UK, US, Germany, UAE, Saudi Arabia. null = no data.
// The figures are only used to size the bars and work out percentages: no price is shown on the page.
var specialties = [
  { id: 'dental', label: 'Dental', items: [
    ['Root canal', [80, 140, 540, 1100, 150, 200, 250]],
    ['Wisdom tooth removal', [50, 140, 330, 180, 80, 240, 490]],
    ['Veneers', [130, 250, 780, 950, 520, 360, 270]],
    ['Crowns and bridges', [100, 190, 810, 530, 410, 410, 300]],
    ['Braces', [590, 1600, 3120, 7140, null, 1590, 2970]],
    ['Invisalign', [1120, 2680, 3900, null, 3820, 3040, 6080]],
    ['Teeth whitening', [100, 200, 470, 170, 240, 210, 380]],
    ['Dental fillings', [30, 80, 120, 210, 90, 80, 90]],
    ['Dental implants', [350, 550, 2990, 980, 1290, 1250, null]]
  ]},
  { id: 'skin', label: 'Skin', items: [
    ['Botox', [100, 220, 250, 330, 250, 680, null]],
    ['Laser skin resurfacing', [70, 350, 320, null, 410, 240, null]],
    ['Acne and scar treatment', [50, 580, 200, null, 70, 540, 90]],
    ['Dermal fillers', [160, 430, 330, 470, 380, 340, null]],
    ['Laser hair removal', [40, 30, 100, null, 60, 290, 90]],
    ['Chemical peel', [20, 170, 130, null, 90, 160, null]]
  ]},
  { id: 'cosmetic', label: 'Cosmetic surgery', items: [
    ['Rhinoplasty', [1480, 3110, 6450, 5000, 4200, 5600, null]],
    ['Eyelid surgery', [1050, 2110, 4280, 2450, 2070, 4320, null]],
    ['Facelift', [2240, 4590, 7810, 6500, 5450, 9450, null]],
    ['Breast augmentation', [2310, 3920, 6470, 4600, 4690, 8100, null]],
    ['Breast lift', [1690, 3520, 8190, 4500, 4910, 7090, null]],
    ['Breast reduction', [1610, 3570, 9850, 6000, 5450, 9420, null]],
    ['Liposuction', [1520, 2990, 3890, 4500, 1940, 5400, null]],
    ['Tummy tuck', [1640, 3990, 7800, 6380, 4800, 10800, null]],
    ['BBL', [2280, 3880, 10400, null, null, null, null]],
    ['Mommy makeover', [3070, 6650, 16900, 15000, 9810, 13600, null]],
    ['Ear pinning', [1240, 2390, 4110, 3500, 1800, 5180, null]],
    ['Gynaecomastia', [1030, 2900, 7310, 4000, 2730, 5800, null]],
    ['Hair transplant (FUE)', [500, 2000, 3900, 1400, null, null, null]]
  ]},
  { id: 'weight', label: 'Weight loss', items: [
    ['Gastric sleeve', [1190, 3320, 12290, 12650, null, 8310, null]],
    ['Gastric bypass', [1430, 4160, 12350, 17850, 7090, 11500, null]],
    ['Mini gastric bypass', [1660, 3800, 12350, null, null, 13500, null]],
    ['Gastric balloon', [1240, 2330, 5650, null, 1640, 4530, null]],
    ['Gastric band', [4260, 3650, 7120, 12400, 5450, 5400, null]]
  ]},
  { id: 'eyes', label: 'Eye surgery', items: [
    ['LASIK', [260, 1360, 2190, null, 1880, null, null]],
    ['PRK / LASEK', [170, 1220, 1810, null, 1080, null, null]],
    ['Cataract surgery', [230, 2060, 3240, null, 1070, null, null]]
  ]},
  { id: 'fertility', label: 'Fertility', items: [
    ['IVF', [1880, 3220, 4360, 7000, 1640, null, null]],
    ['ICSI', [2680, 2650, 4330, null, 1800, null, null]],
    ['IUI', [400, 890, 1090, null, 110, null, null]],
    ['Egg freezing', [2050, 2550, 4030, null, null, null, null]],
    ['Embryo freezing', [120, 430, 750, null, null, null, null]],
    ['Fertility consultation', [20, 110, 260, 230, null, null, null]]
  ]}
];
var countries = ['Egypt', 'Turkey', 'UK', 'US', 'Germany', 'UAE', 'Saudi Arabia'];
var spec = 0, proc = 0;
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function compare(egypt, other){
  var r = other / egypt;
  return (r >= 10 ? Math.round(r) : r.toFixed(1).replace(/\.0$/, '')) + '×';
}
function render(){
  var s = specialties[spec], item = s.items[proc], prices = item[1];
  var have = prices.filter(function(v){ return v != null; }), max = Math.max.apply(null, have);
  document.getElementById('spec-buttons').innerHTML = specialties.map(function(x, i){
    return '<button type="button" class="pill spec' + (i === spec ? ' on' : '') + '" aria-pressed="' + (i === spec) + '" data-s="' + i + '">' + esc(x.label) + '</button>';
  }).join('');
  document.getElementById('proc-buttons').innerHTML = s.items.map(function(x, i){
    return '<button type="button" class="pill' + (i === proc ? ' on' : '') + '" aria-pressed="' + (i === proc) + '" data-p="' + i + '">' + esc(x[0]) + '</button>';
  }).join('');
  document.getElementById('price-rows').innerHTML = countries.map(function(c, i){
    if (prices[i] == null) return '';
    var w = Math.max(4, Math.round(prices[i] / max * 100));
    var label = i === 0 ? '' : compare(prices[0], prices[i]);
    return '<div class="cmp-row"><span style="font-weight: 600">' + c + '</span><div class="cmp-track"><div class="' + (i === 0 ? 'bar-egypt' : 'bar-other') + '" style="height: 100%; border-radius: 999px; width: ' + w + '%"></div></div><span class="cmp-val' + (i === 0 ? ' us' : '') + '">' + label + '</span></div>';
  }).join('');
  var others = have.slice(1), avg = others.reduce(function(a, v){ return a + v; }, 0) / others.length;
  var pct = Math.round((1 - prices[0] / avg) * 100) + '%';
  var tile = document.getElementById('saving');
  if (tile) tile.textContent = pct;
  var q = document.getElementById('cmp-question');
  if (q) q.textContent = item[0] + ' for ' + pct + '* less?';
}
// The buttons are drawn again after each choice: keep the keyboard on the chosen one, without moving the page.
function keep(sel){ var b = document.querySelector(sel); if (b) b.focus({ preventScroll: true }); }
var cmpCount = document.getElementById('cmp-count');
if (cmpCount) cmpCount.textContent = specialties.reduce(function(n, s){ return n + s.items.length; }, 0);
document.getElementById('spec-buttons').addEventListener('click', function(e){ var b = e.target.closest('button'); if (b){ spec = +b.dataset.s; proc = 0; render(); keep('[data-s="' + spec + '"]'); document.getElementById('proc-buttons').scrollLeft = 0; } });
document.getElementById('proc-buttons').addEventListener('click', function(e){ var b = e.target.closest('button'); if (b){ proc = +b.dataset.p; render(); keep('[data-p="' + proc + '"]'); } });
render();
})();
