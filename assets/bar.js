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
