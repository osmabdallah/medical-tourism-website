// Visitor statistics without cookies. Turn it on in assets/config.js:
//   analyticsProvider: 'umami' and analyticsSiteId: the Website ID Umami shows you, or
//   analyticsProvider: 'plausible' and analyticsSiteId: the script link Plausible shows you (https://plausible.io/js/pa-....js).
// Leave analyticsProvider empty and nothing is loaded or counted.
// Events counted on top of page views:
//   "Book now click"         any Book now or Customize button (which page, which package)
//   "Booking request sent"   the booking form was sent (package and whether it was customized; never names, emails or treatments)
//   "Free call click"        any button to the free 15-minute call page (which page)
//   "Free call booked"       a call was booked (nothing else)
(function(){
var cfg = window.CAREABROAD_CONFIG || {};
var provider = (cfg.analyticsProvider || '').toLowerCase(), id = cfg.analyticsSiteId || '';
var local = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname);
var on = !!(provider && id) && !local;

function load(src, attrs){
  var s = document.createElement('script');
  s.src = src; s.defer = true;
  for (var k in attrs) s.setAttribute(k, attrs[k]);
  document.head.appendChild(s);
}
var pending = [];
if (on && provider === 'umami') {
  load('https://cloud.umami.is/script.js', { 'data-website-id': id });
} else if (on && provider === 'plausible') {
  window.plausible = window.plausible || function(){ (window.plausible.q = window.plausible.q || []).push(arguments); };
  if (/^https?:/.test(id)) {
    window.plausible.init = window.plausible.init || function(o){ window.plausible.o = o || {}; };
    load(id, {}); window.plausible.init();
  } else {
    load('https://plausible.io/js/script.js', { 'data-domain': id });
  }
}

// window.caTrack('Event name', { key: 'value' }) counts an event. Safe to call when analytics is off.
window.caTrack = function(name, props){
  if (!on) return;
  props = props || {};
  if (provider === 'plausible') { window.plausible(name, { props: props }); return; }
  if (window.umami && window.umami.track) window.umami.track(name, props);
  else pending.push([name, props]);
};
if (on && provider === 'umami') {
  var tries = 0, t = setInterval(function(){
    if (window.umami && window.umami.track) { clearInterval(t); pending.splice(0).forEach(function(e){ window.umami.track(e[0], e[1]); }); }
    else if (++tries > 40) clearInterval(t);
  }, 250);
}

// Every link to the free call page counts as a Free call click
document.addEventListener('click', function(e){
  if (e.target.closest && e.target.closest('a[href="call.html"]')) window.caTrack('Free call click', { page: location.pathname.split('/').pop() || 'index.html' });
}, true);
// Every link to the booking page counts as a Book now click
document.addEventListener('click', function(e){
  var a = e.target.closest && e.target.closest('a[href^="book.html"]');
  if (!a) return;
  var q = new URLSearchParams((a.getAttribute('href').split('?')[1]) || '');
  window.caTrack('Book now click', {
    page: location.pathname.split('/').pop() || 'index.html',
    button: q.get('customize') ? 'Customize' : 'Book now',
    package: q.get('package') || 'none'
  });
}, true);
})();
