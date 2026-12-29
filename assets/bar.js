// The menu bar turns into a slim white bar once you scroll, and goes back to normal at the very top.
(function(){
var root = document.documentElement, always = root.dataset.bar === 'a', on = false;
function paint(){
  // When the bar appears on scrolling, wait until the normal menu has left the screen.
  var now = scrollY > (on ? 4 : always ? 24 : 96);
  if (now !== on) root.classList.toggle('pinned', on = now);
}
addEventListener('scroll', paint, { passive: true });
addEventListener('pageshow', paint);
paint();
})();
// On the other pages, fetch the homepage picture quietly once everything else is done, so going home shows it at once.
if (document.documentElement.classList.contains('tint')) addEventListener('load', function(){
  if (navigator.connection && navigator.connection.saveData) return;
  setTimeout(function(){
    var img = new Image();
    if (matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)').matches) { img.src = 'assets/hero-oasis-phone.webp'; return; }
    img.sizes = 'max(100vw, 178vh)';
    img.srcset = 'assets/hero-oasis-1600.webp 1600w, assets/hero-oasis.webp 2560w';
  }, 1200);
});
