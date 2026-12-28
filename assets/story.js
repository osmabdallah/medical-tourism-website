// Homepage opening. The picture turns orange, the About us parts appear one by one on a screen that stays
// in place, and the orange turns white for the prices. All moments below are in screen heights scrolled.
(function(){
var story = document.querySelector('.story');
if (!story) return;
var hero = story.querySelector('.hero'), about = story.querySelector('.about');
var open = about.querySelector('[data-words]'), steps = [].slice.call(about.querySelectorAll('[data-step]'));
var calm = matchMedia('(prefers-reduced-motion: reduce)');
var STEP = .2, ALL_IN = 2.8, OUT = 3.05;

open.innerHTML = open.textContent.trim().split(/\s+/).map(function(w){ return '<span class="w">' + w + '</span>'; }).join(' ');
var words = open.children;

function clamp(v){ return Math.max(0, Math.min(1, v)); }
function ease(v){ v = clamp(v); return v * v * (3 - 2 * v); }
function set(el, name, v){ el.style.setProperty(name, v.toFixed(4)); }

// The pinned screen is used only when everything fits on it; otherwise the section scrolls as usual.
var moving = false;
function measure(){
  story.classList.add('motion');
  moving = !calm.matches && about.scrollHeight <= about.offsetHeight + 1;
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
  for (var i = 0; i < words.length; i++) set(words[i], '--on', clamp((y - .58) / .4 * words.length - i));
  steps.forEach(function(el){ set(el, '--s', ease((y - el.dataset.step) / STEP)); });
  set(story, '--all', 1 - clamp((y - OUT) / .3));
  set(story, '--white', ease((y - OUT - .05) / .42));
}
var waiting = false;
function ask(){ if (!waiting) { waiting = true; requestAnimationFrame(function(){ waiting = false; draw(); }); } }

// "About us" in the footer goes to the moment when everything is on the screen.
function toAbout(e){
  if (!moving) return;
  if (e) e.preventDefault();
  scrollTo(0, story.getBoundingClientRect().top + scrollY + hero.offsetHeight * ALL_IN);
}
document.querySelectorAll('a[href="#about"]').forEach(function(a){ a.addEventListener('click', toAbout); });

addEventListener('scroll', ask, { passive: true });
addEventListener('resize', measure);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
measure();
if (location.hash === '#about') addEventListener('load', function(){ toAbout(); });
})();
