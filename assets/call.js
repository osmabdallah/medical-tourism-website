// Free 15-minute call: saved as a request in the team's Requests inbox (type "Free 15-minute call")
(function(){
var $ = function(id){ return document.getElementById(id); };
var form = $('call-form'), tried = false;
var tz = '';
try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
if (tz) $('c-tz-note').textContent = ' (' + tz.replace(/_/g, ' ') + ')';
var checks = [
  ['c-name', 'your name', function(){ return $('c-name').value.trim() !== ''; }],
  ['c-email', 'a valid email', function(){ return /.+@.+\..+/.test($('c-email').value.trim()); }],
  ['c-country', 'your country', function(){ return $('c-country').value !== ''; }],
  ['c-time', 'when suits you', function(){ return $('c-time').value !== ''; }]
];
function paint(){
  var missing = checks.filter(function(c){ return !c[2](); });
  checks.forEach(function(c){ $(c[0]).classList.toggle('err', tried && missing.indexOf(c) >= 0); });
  $('c-err').hidden = !(tried && missing.length);
  var names = missing.map(function(c){ return c[1]; });
  $('c-err').textContent = 'Please add ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) + '.';
  return missing.length === 0;
}
form.addEventListener('input', function(){ if (tried) paint(); });
form.addEventListener('change', function(){ if (tried) paint(); });
form.addEventListener('submit', function(e){
  e.preventDefault();
  tried = true;
  if (!paint()) { $('c-err').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  var done = function(){
    form.hidden = true; $('c-done').hidden = false; window.scrollTo(0, 0);
    if (window.caTrack) window.caTrack('Free call requested', {});
  };
  var CA = window.CA || {};
  if (!CA.configured) { done(); return; }
  var btn = $('c-btn'); btn.disabled = true; btn.textContent = 'Sending...';
  CA.ready.then(function(db){
    if (!db) throw new Error('offline');
    return db.rpc('submit_quote_request', { p: {
      request_type: 'Free 15-minute call', services: ['Free 15-minute call'],
      name: $('c-name').value.trim(), email: $('c-email').value.trim(), phone: $('c-phone').value.trim(),
      country: $('c-country').value, details: $('c-topic').value.trim(),
      travel_when: 'Call: ' + $('c-time').value + (tz ? ' (' + tz.replace(/_/g, ' ') + ')' : ''),
      website: form.querySelector('input[name=website]').value
    } });
  }).then(function(r){ if (r && r.error) throw r.error; done(); })
  .catch(function(){
    btn.disabled = false; btn.textContent = 'Book my free call';
    $('c-err').hidden = false; $('c-err').textContent = 'Something went wrong sending your request. Please try again, or message us on WhatsApp.';
  });
});
})();
