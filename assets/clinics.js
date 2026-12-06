(function(){
var all = [
      { k: 'dental', initial: 'A', name: '[Partner dental clinic]', city: 'Cairo · New Cairo', focus: 'Implants, crowns and full-mouth restorations. International patient desk.', langs: 'English · Arabic', doctors: '4 doctors' },
      { k: 'skin', initial: 'B', name: '[Partner skin clinic]', city: 'Cairo · Zamalek', focus: 'Dermatology, laser and skin rejuvenation with a foreign patient program.', langs: 'English · German', doctors: '3 doctors' },
      { k: 'dental', initial: 'C', name: '[Partner dental clinic]', city: 'Hurghada', focus: 'Veneers and cosmetic dentistry, a short walk from Red Sea hotels.', langs: 'English · German', doctors: '2 doctors' },
      { k: 'hair', initial: 'D', name: '[Partner hair clinic]', city: 'Cairo · Heliopolis', focus: 'FUE and DHI hair transplants with in-house aftercare.', langs: 'English · Arabic', doctors: '2 doctors' },
      { k: 'dental', initial: 'E', name: '[Partner dental clinic]', city: 'Alexandria', focus: 'Implants and veneers by the Mediterranean, with sea-view hotels nearby.', langs: 'English · Arabic', doctors: '3 doctors' },
      { k: 'skin', initial: 'F', name: '[Partner skin clinic]', city: 'Cairo · Sheikh Zayed', focus: 'Laser hair removal, peels and acne scar treatment.', langs: 'English · Arabic · German', doctors: '2 doctors' }
    ];
var opts = [['all','All'],['dental','Dental'],['skin','Skin and laser'],['hair','Hair']];
var cur = 'all';
function esc(s){return String(s).replace(/[&<>"]/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch];});}
function render(){
  document.getElementById('filters').innerHTML = opts.map(function(o){return '<button type="button" class="pill'+(o[0]===cur?' on':'')+'" aria-pressed="'+(o[0]===cur)+'" data-f="'+o[0]+'">'+o[1]+'</button>';}).join('');
  var list = cur==='all' ? all : all.filter(function(c){return c.k===cur;});
  document.getElementById('clinic-list').innerHTML = list.map(function(c){return `<article style="background: #FFFFFF; border: 1.5px solid #F0DCC6; border-radius: 22px; padding: 24px; display: flex; flex-direction: column; gap: 14px">
<div style="display: flex; align-items: center; gap: 14px">
<div style="width: 56px; height: 56px; border-radius: 16px; background: #FFE3C7; display: grid; place-items: center; font: 800 20px 'Plus Jakarta Sans', sans-serif; color: #B43A1B; flex: none">${esc(c.initial)}</div>
<div style="display: flex; flex-direction: column; min-width: 0"><h2 style="font-size: 19px">${esc(c.name)}</h2><span style="font-size: 15px; color: #6B4A3E">${esc(c.city)}</span></div>
</div>
<p style="font-size: 15px; color: #4A3029">${esc(c.focus)}</p>
<div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 13px; font-weight: 600">
<span style="background: #E9F4EC; color: #1E5B32; border-radius: 999px; padding: 5px 10px">Vetted</span>
<span style="background: #FFF1E0; color: #6B4A3E; border-radius: 999px; padding: 5px 10px">${esc(c.langs)}</span>
<span style="background: #FFF1E0; color: #6B4A3E; border-radius: 999px; padding: 5px 10px">★ [rating] · [n] reviews</span>
</div>
<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: auto; padding-top: 4px">
<span style="font-size: 15px; color: #4A3029">${esc(c.doctors)}</span>
<a class="btn ghost" href="packages.html">See packages</a>
</div>
</article>`;}).join('');
  document.getElementById('clinic-count').textContent = list.length + (list.length===1?' clinic':' clinics');
}
document.getElementById('filters').addEventListener('click',function(e){var b=e.target.closest('button');if(b){cur=b.dataset.f;render();}});
render();
})();
