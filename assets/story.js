// Homepage opening: turns the picture into orange while scrolling and brings in the About us text.
(function(){
var story = document.querySelector('.story');
if (!story) return;
var hero = story.querySelector('.hero'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
var lines = [];
if (!calm) {
  story.classList.add('motion');
  story.querySelectorAll('[data-words]').forEach(function(el){
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function(w, i){
      var s = document.createElement('span');
      s.className = 'w'; s.textContent = w;
      if (i) el.appendChild(document.createTextNode(' '));
      el.appendChild(s);
    });
    lines.push({ el: el, words: el.children });
  });
  var rises = story.querySelectorAll('.rise');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -14% 0px' });
    rises.forEach(function(el){ io.observe(el); });
  } else rises.forEach(function(el){ el.classList.add('in'); });
}
function clamp(v){ return Math.max(0, Math.min(1, v)); }
var waiting = false;
function draw(){
  waiting = false;
  var vh = window.innerHeight, p = clamp(-story.getBoundingClientRect().top / hero.offsetHeight);
  var veil = clamp((p - .12) / .73);
  story.style.setProperty('--p', p.toFixed(4));
  story.style.setProperty('--veil', (veil * veil * (3 - 2 * veil)).toFixed(4));
  story.style.setProperty('--text', (1 - clamp((p - .15) / .4)).toFixed(4));
  lines.forEach(function(l){
    var r = l.el.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 1.5) return;
    var done = clamp((vh * .86 - r.top) / (vh * .36 + r.height)) * (l.words.length + 1);
    for (var i = 0; i < l.words.length; i++) l.words[i].style.setProperty('--on', clamp(done - i));
  });
}
function ask(){ if (!waiting) { waiting = true; requestAnimationFrame(draw); } }
addEventListener('scroll', ask, { passive: true });
addEventListener('resize', ask);
draw();
})();
