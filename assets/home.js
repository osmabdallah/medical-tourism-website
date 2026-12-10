(function(){
var data = {
  rootcanal: { label: "Root canal", prices: [80, 140, 540, 1100, 150, 200, 250] },
  wisdom: { label: "Wisdom tooth removal", prices: [50, 140, 330, 180, 80, 240, 490] },
  veneers: { label: "Veneers", prices: [130, 250, 780, 950, 520, 360, 270] },
  crowns: { label: "Crowns and bridges", prices: [100, 190, 810, 530, 410, 410, 300] },
  braces: { label: "Braces", prices: [590, 1600, 3120, 7140, null, 1590, 2970] },
  invisalign: { label: "Invisalign", prices: [1120, 2680, 3900, null, 3820, 3040, 6080] },
  whitening: { label: "Teeth whitening", prices: [100, 200, 470, 170, 240, 210, 380] },
  fillings: { label: "Dental fillings", prices: [30, 80, 120, 210, 90, 80, 90] },
  implants: { label: "Dental implants", prices: [350, 550, 2990, 980, 1290, 1250, null] },
  botox: { label: "Botox", prices: [100, 220, 250, 330, 250, 680, null] },
  resurfacing: { label: "Laser skin resurfacing", prices: [70, 350, 320, null, 410, 240, null] },
  acne: { label: "Acne and scar treatment", prices: [50, 580, 200, null, 70, 540, 90] },
  fillers: { label: "Dermal fillers", prices: [160, 430, 330, 470, 380, 340, null] },
  laser: { label: "Laser hair removal", prices: [40, 30, 100, null, 60, 290, 90] },
  peel: { label: "Chemical peel", prices: [20, 170, 130, null, 90, 160, null] }
};
var countries = ['Egypt', 'Turkey', 'UK', 'US', 'Germany', 'UAE', 'Saudi Arabia'];
var cur = 'rootcanal';
function render(){
  var a = data[cur], have = a.prices.filter(function(v){return v!=null;}), max = Math.max.apply(null, have);
  document.getElementById('proc-buttons').innerHTML = Object.keys(data).map(function(k){return '<button type="button" class="pill'+(k===cur?' on':'')+'" aria-pressed="'+(k===cur)+'" data-p="'+k+'">'+data[k].label+'</button>';}).join('');
  document.getElementById('price-rows').innerHTML = countries.map(function(c,i){
    if (a.prices[i] == null) return '';
    var w = Math.max(4, Math.round(a.prices[i]/max*100));
    return '<div style="display: grid; grid-template-columns: 104px 1fr 72px; gap: 14px; align-items: center"><span style="font-weight: 600">'+c+'</span><div style="height: 18px; background: #F6E6D4; border-radius: 999px; overflow: hidden"><div class="'+(i===0?'bar-egypt':'bar-other')+'" style="height: 100%; border-radius: 999px; width: '+w+'%"></div></div><span style="font-weight: 700; text-align: right; font-variant-numeric: tabular-nums">$'+a.prices[i].toLocaleString('en-US')+'</span></div>';
  }).join('');
  var others = have.slice(1), avg = others.reduce(function(s,v){return s+v;},0)/others.length;
  document.getElementById('saving').textContent = Math.round((1 - a.prices[0]/avg)*100) + '%';
}
document.getElementById('proc-buttons').addEventListener('click',function(e){var b=e.target.closest('button');if(b){cur=b.dataset.p;render();}});
render();
})();
