(function(){
var data = {
  implant: { label: 'Dental implant', prices: [310, 400, 2300, 3000], src: [['Bookimed','https://bookimed.com/'],['ClinicCheck','https://www.cliniccheck.co.uk/']] },
  veneer: { label: 'Veneer (per tooth)', prices: [130, 150, 750, 900], src: [['Bookimed','https://bookimed.com/'],['ClinicCheck','https://www.cliniccheck.co.uk/']] },
  rootcanal: { label: 'Root canal', prices: [100, 290, 990, 1150], src: [['Acibadem','https://acibademinternational.com/patient-guides/root-canal-cost-in-turkey/']] },
  wisdom: { label: 'Wisdom tooth removal', prices: [230, 150, 630, 440], src: [['PlacidWay','https://www.placidway.com/search-medical-pricings/Wisdom-Tooth-Extraction+Dentistry/Cairo+Egypt/1'],['MyDentalFly','https://www.mydentalfly.com/blog/wisdom-teeth-removal-abroad-costs-guide'],['PerfectWisdomTeeth','https://perfectwisdomteeth.com/cost-of-wisdom-teeth-removal/']] },
  botox: { label: 'Botox (one area)', prices: [80, 150, 330, 450], src: [['Dr Rehab Zakaria','https://dr-rehabzakaria.com/blog/aesthetic-injectable-prices-in-egypt-2026-the-complete-table/'],['ClinicCheck','https://www.cliniccheck.co.uk/blog/botox-fillers-abroad-uk-guide']] },
  filler: { label: 'Filler (1 ml)', prices: [120, 180, 560, 700], src: [['Dr Rehab Zakaria','https://dr-rehabzakaria.com/blog/aesthetic-injectable-prices-in-egypt-2026-the-complete-table/'],['ClinicCheck','https://www.cliniccheck.co.uk/blog/botox-fillers-abroad-uk-guide']] }
};
var countries = ['Egypt', 'Turkey', 'UK', 'US'];
var cur = 'implant';
function render(){
  var a = data[cur], max = Math.max.apply(null, a.prices);
  document.getElementById('proc-buttons').innerHTML = Object.keys(data).map(function(k){return '<button type="button" class="pill'+(k===cur?' on':'')+'" aria-pressed="'+(k===cur)+'" data-p="'+k+'">'+data[k].label+'</button>';}).join('');
  document.getElementById('price-rows').innerHTML = countries.map(function(c,i){
    var w = Math.max(4, Math.round(a.prices[i]/max*100));
    return '<div style="display: grid; grid-template-columns: 84px 1fr 84px; gap: 14px; align-items: center"><span style="font-weight: 600">'+c+'</span><div style="height: 18px; background: #F6E6D4; border-radius: 999px; overflow: hidden"><div class="'+(i===0?'bar-egypt':'bar-other')+'" style="height: 100%; border-radius: 999px; width: '+w+'%"></div></div><span style="font-weight: 700; text-align: right; font-variant-numeric: tabular-nums">$'+a.prices[i].toLocaleString('en-US')+'</span></div>';
  }).join('');
  document.getElementById('saving').textContent = Math.round((1 - a.prices[0]/a.prices[2])*100) + '%';
  document.getElementById('price-sources').innerHTML = a.src.map(function(x){return '<a href="'+x[1]+'" target="_blank" rel="noopener">'+x[0]+'</a>';}).join(', ');
  document.getElementById('active-label').textContent = a.label.toLowerCase().replace(/ \(.*\)/,'');
}
document.getElementById('proc-buttons').addEventListener('click',function(e){var b=e.target.closest('button');if(b){cur=b.dataset.p;render();}});
render();
})();
