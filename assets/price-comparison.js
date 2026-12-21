(function(){
// Headline figures on the Price comparison page.
// Uses the same figures as the homepage comparison (assets/home.js). No price is shown, only ratios.
var data = window.CA_PRICES; if (!data) return;
var specs = data.specialties, countries = data.countries;
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function times(r){ return (r >= 10 ? Math.round(r) : r.toFixed(1).replace(/\.0$/, '')) + '×'; }
function set(k, html){ var el = document.querySelector('[data-pc="' + k + '"]'); if (el) el.innerHTML = html; }

var count = 0, savings = [], uk = [], max = { r: 0 };
specs.forEach(function(s){ s.items.forEach(function(it){
  var p = it[1], others = p.slice(1).filter(function(v){ return v != null; });
  count++;
  savings.push(1 - p[0] / (others.reduce(function(a, v){ return a + v; }, 0) / others.length));
  if (p[2] != null) uk.push(p[2] / p[0]);
  p.forEach(function(v, i){ if (i && v != null && v / p[0] > max.r) max = { r: v / p[0], name: it[0], country: countries[i] }; });
}); });
function mean(a){ return a.reduce(function(x, v){ return x + v; }, 0) / a.length; }
set('count', count);
set('avg', Math.round(mean(savings) * 100) + '%');
set('uk', times(mean(uk)));
set('max', times(max.r));
set('max-note', 'the price of ' + esc(max.name.toLowerCase()) + ' in the ' + esc(max.country) + ', compared with Egypt');

})();
