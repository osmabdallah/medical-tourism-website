// Homepage opening. The picture turns orange, two About us scenes play on a screen that stays in place, and
// the orange turns white while the prices come up. All moments below are in screen heights scrolled.
(function(){
var story = document.querySelector('.story');
if (!story) return;
if (story.classList.contains('page')) { page(); return; }
var hero = story.querySelector('.hero'), about = story.querySelector('.about'), prices = story.querySelector('.prices'), track = story.querySelector('.prices-track');
var title = about.querySelector('[data-words]'), steps = [].slice.call(about.querySelectorAll('[data-step]'));
var scenes = [].slice.call(about.querySelectorAll('.scene')), map = about.querySelector('.map');
var calm = matchMedia('(prefers-reduced-motion: reduce)');
// Each picture: when it starts to arrive and how long it takes.
var pics = [['.tooth', .6, .42], ['.plane', 1.66, .36], ['.car', 1.84, .36], ['.hotel', 2.04, .3], ['.doctor', 2.2, .36]].map(function(p){
  return { el: about.querySelector(p[0]), at: p[1], len: p[2] };
});

title.innerHTML = title.textContent.trim().split(/\s+/).map(function(w){ return '<span class="w">' + w + '</span>'; }).join(' ');
var words = title.children;

function clamp(v){ return Math.max(0, Math.min(1, v)); }
function ease(v){ v = clamp(v); return v * v * (3 - 2 * v); }
function pop(v){ v = clamp(v) - 1; return 1 + 2.4 * v * v * v + 1.4 * v * v; } // lands with a small bounce
function set(el, name, v){ el.style.setProperty(name, v.toFixed(4)); }

// The pinned screen is used only when both scenes fit on it; otherwise they scroll as usual.
var moving = false, holds = false;
function measure(){
  story.classList.add('motion', 'measure');
  moving = !calm.matches && scenes.every(function(s){ return s.scrollHeight <= about.offsetHeight + 1; });
  // The prices hold their own screen for a while, if they fit on it.
  track.classList.add('held');
  holds = moving && prices.scrollHeight <= prices.offsetHeight + 1;
  track.classList.toggle('held', holds);
  if (!holds) document.documentElement.classList.remove('snap');
  story.classList.remove('measure');
  story.classList.toggle('motion', moving);
  draw();
}
function draw(){
  var unit = hero.offsetHeight, y = Math.max(0, -story.getBoundingClientRect().top / unit);
  set(story, '--p', calm.matches ? 0 : clamp(y));
  set(story, '--veil', ease((y - .08) / .62));
  set(story, '--text', 1 - clamp((y - .1) / .35));
  if (!moving) return;
  set(story, '--first', clamp((y - .5) / .15));
  for (var i = 0; i < words.length; i++) set(words[i], '--on', clamp((y - .56) / .38 * words.length - i));
  steps.forEach(function(el){ set(el, '--s', ease((y - el.dataset.step) / .2)); });
  pics.forEach(function(p){
    var v = (y - p.at) / p.len;
    set(p.el, '--k', pop(v));
    set(p.el, '--c', ease((v - .7) / .4));
  });
  set(story, '--one', 1 - ease((y - 1.6) / .24));
  set(story, '--t', ease((y - 1.72) / .16));
  set(story, '--line', clamp((y - 1.8) / .75));
  set(story, '--n', ease((y - 2.5) / .22));
  map.classList.toggle('on', y > 2.42);
  // The prices settle into place once, when you come from above. After that you can scroll on or back freely.
  var from = track.getBoundingClientRect().top;
  if (from <= 1) document.documentElement.classList.remove('snap');
  else if (holds && from > unit) document.documentElement.classList.add('snap');
  // The colour follows the price comparison as it rises, so there is always something on the screen.
  var top = prices.getBoundingClientRect().top / unit;
  set(story, '--ink', clamp((.93 - top) / .15));
  set(story, '--white', ease((.9 - top) / .5));
}
var waiting = false;
function ask(){ if (!waiting) { waiting = true; requestAnimationFrame(function(){ waiting = false; draw(); }); } }

// "About us" in the footer goes to the start of the story, or to the plain section when nothing moves.
function toAbout(e){
  if (!moving) return;
  if (e) e.preventDefault();
  scrollTo(0, story.getBoundingClientRect().top + scrollY + hero.offsetHeight * 1.4);
}
document.querySelectorAll('a[href="#about"]').forEach(function(a){ a.addEventListener('click', toAbout); });

addEventListener('scroll', ask, { passive: true });
addEventListener('resize', measure);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
addEventListener('load', function(){ measure(); if (location.hash === '#about') toAbout(); });
measure();

// Packages, Price comparison and How it works: the picture turns orange as the lower part comes up.
function page(){
  var deep = story.querySelector('.deep'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rises = story.querySelectorAll('.rise');
  if (!still && 'IntersectionObserver' in window) {
    story.classList.add('moves');
    var io = new IntersectionObserver(function(list){
      list.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    rises.forEach(function(el){ io.observe(el); });
  }
  function paint(){
    var vh = innerHeight, v = Math.max(0, Math.min(1, (vh * 1.02 - deep.getBoundingClientRect().top) / (vh * .42)));
    if (scrollY < 2) v = 0;
    story.style.setProperty('--veil', (v * v * (3 - 2 * v)).toFixed(4));
  }
  var busy = false;
  function next(){ if (!busy) { busy = true; requestAnimationFrame(function(){ busy = false; paint(); }); } }
  addEventListener('scroll', next, { passive: true });
  addEventListener('resize', next);
  paint();
}
})();
