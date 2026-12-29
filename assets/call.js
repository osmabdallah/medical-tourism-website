// Free 15-minute call: name, email and a time. The free times come from the database (the owner sets them in the staff
// app) and are shown in the visitor's own time zone. Booking takes the time straight away, so nobody else can.
// The "Change or cancel" button in the confirmation email opens this page with #change=<secret>: then it shows that call,
// and moves or cancels it. Opening the link changes nothing, because some email programs open links by themselves.
(function(){
var $ = function(id){ return document.getElementById(id); };
var form = $('call-form'), CA = window.CA || {}, tried = false;
var days = [], openDay = null, picked = null; // days: the bookable ones, [{ key, times: [ISO, ...] }]
var WHATSAPP = '<a href="https://wa.me/201002110109" target="_blank" rel="noopener">message us on WhatsApp</a> (+20 100 211 0109)';
// Take the secret out of the address bar, so it isn't copied or counted by accident. A refresh still finds it.
var token = (location.hash.match(/^#change=([0-9a-f-]{36})$/i) || [])[1] || '';
try {
  if (token) sessionStorage.setItem('ca-call', token);
  else if (location.hash === '#change') token = sessionStorage.getItem('ca-call') || '';
} catch (e) {}
if (token) history.replaceState(null, '', location.pathname + '#change');
// The link opened while this page is already open only changes the part after #, so start over
window.addEventListener('hashchange', function(){ if (/^#change=/.test(location.hash)) location.reload(); });
var BUTTON = token ? 'Move my call' : 'Book my free call';
var zone = '';
try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}

function fmt(iso, opt){ return new Date(iso).toLocaleString('en-GB', opt).replace(',', ''); }
function when(iso){ return fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' }) + ' at ' + clock(iso); }
function clock(iso){ return fmt(iso, { hour: '2-digit', minute: '2-digit' }); }

function findDay(key){ return days.filter(function(d){ return d.key === key; })[0]; }
function paintSlots(){
  var day = findDay(openDay);
  $('c-datebox').hidden = !days.length;
  $('c-date-text').textContent = day ? fmt(day.times[0], { weekday: 'long', day: 'numeric', month: 'long' }) : 'Choose a date';
  $('c-times').hidden = !day;
  $('c-times').innerHTML = day ? day.times.map(function(t){
    return '<button type="button" class="pill' + (t === picked ? ' on' : '') + '" data-time="' + t + '" aria-pressed="' + (t === picked) + '">' + clock(t) + '</button>';
  }).join('') : '';
}
// Only the weeks that have free times, Monday first, so the calendar stays small. Only days with free times can be clicked.
function paintCal(){
  var first = new Date(days[0].times[0]), last = new Date(days[days.length - 1].times[0]);
  var name = function(d){ return d.toLocaleString('en-GB', { month: 'long' }); }, short = function(d){ return d.toLocaleString('en-GB', { month: 'short' }); };
  var html = '<b class="cal-top">' + name(first) + (name(first) === name(last) ? '' : ' – ' + name(last)) + '</b><div class="cal-grid">' +
    ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(function(d){ return '<span class="cal-wd" aria-hidden="true">' + d + '</span>'; }).join('');
  var date = new Date(first.getFullYear(), first.getMonth(), first.getDate() - (first.getDay() + 6) % 7);
  for (var n = 0; date <= last || n % 7; n++) {
    var key = date.toDateString(), on = key === openDay;
    html += '<button type="button" class="cal-day' + (on ? ' on' : '') + '" data-day="' + key + '" aria-pressed="' + on + '" aria-label="' +
      fmt(date, { weekday: 'long', day: 'numeric', month: 'long' }) + '"' + (findDay(key) ? '' : ' disabled') + '>' + date.getDate() + (date.getDate() === 1 ? '<small>' + short(date) + '</small>' : '') + '</button>';
    date = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  }
  $('c-cal').innerHTML = html + '</div>';
}
function calOpen(){ return $('c-date').getAttribute('aria-expanded') === 'true'; }
// The calendar floats over the page and never scrolls it: below the date field if it fits there, else above it,
// else (very small screens) wherever all of it is visible
function placeCal(){
  var cal = $('c-cal'), box = $('c-date').getBoundingClientRect(), h = cal.offsetHeight, gap = 8, top = box.height + gap;
  if (box.bottom + gap + h > window.innerHeight) top = box.top - gap - h >= 72 ? -gap - h : Math.max(gap, window.innerHeight - gap - h) - box.top;
  cal.style.top = top + 'px';
  cal.classList.toggle('up', top < 0);
}
function showCal(on){
  var cal = $('c-cal');
  if (on === calOpen()) return;
  $('c-date').setAttribute('aria-expanded', on);
  if (on) {
    paintCal();
    cal.hidden = false; placeCal(); // placed before it fades in
    cal.offsetWidth; cal.classList.add('open');
  } else {
    cal.classList.remove('open');
    setTimeout(function(){ if (!calOpen()) cal.hidden = true; }, 180);
  }
}
window.addEventListener('resize', function(){ if (calOpen()) placeCal(); });
// Days have different numbers of times, so let the page below glide to its new place
function glide(change){
  var box = $('c-times-box'), from = box.offsetHeight;
  change();
  var to = box.scrollHeight;
  if (from === to || !box.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  box.style.overflow = 'hidden';
  box.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 260, easing: 'ease' }).onfinish = function(){ box.style.overflow = ''; };
}
function loadSlots(){
  picked = null; showCal(false);
  return CA.ready.then(function(db){
    if (!db) throw new Error('offline');
    return db.rpc('call_slots').then(function(r){ if (r.error) throw r.error; return r.data || []; });
  }).then(function(list){
    days = [];
    list.forEach(function(iso){
      var key = new Date(iso).toDateString(), last = days[days.length - 1];
      if (!last || last.key !== key) days.push(last = { key: key, times: [] });
      last.times.push(iso);
    });
    if (!findDay(openDay)) openDay = null;
    paintSlots();
    $('c-note').hidden = days.length > 0;
    $('c-note').innerHTML = 'There are no free times right now. Please ' + WHATSAPP + ' and we\'ll find one.';
    $('c-zone').hidden = !days.length;
    $('c-zone').textContent = 'Times are shown in your local time' + (zone.indexOf('/') > 0 ? ' (' + zone.split('/').pop().replace(/_/g, ' ') + ').' : '.');
    $('submit-btn').disabled = !days.length;
  }).catch(function(){
    days = []; paintSlots(); $('c-zone').hidden = true; $('submit-btn').disabled = true; $('c-note').hidden = false;
    $('c-note').innerHTML = 'We couldn\'t load the free times. Please try again in a moment, or ' + WHATSAPP + '.';
  });
}
$('c-date').addEventListener('click', function(){ this.focus({ preventScroll: true }); showCal(!calOpen()); });
$('c-cal').addEventListener('click', function(e){
  var b = e.target.closest('button'); if (!b) return;
  if (openDay !== b.dataset.day) picked = null;
  openDay = b.dataset.day; showCal(false); glide(paintSlots); $('c-date').focus({ preventScroll: true });
  if (tried) check();
});
document.addEventListener('click', function(e){ if (!$('c-datebox').contains(e.target)) showCal(false); });
$('c-datebox').addEventListener('keydown', function(e){ if (e.key === 'Escape' && calOpen()) { showCal(false); $('c-date').focus({ preventScroll: true }); } });
$('c-times').addEventListener('click', function(e){
  var b = e.target.closest('button'); if (!b) return;
  picked = b.dataset.time; paintSlots();
  // A chosen button is drawn again, so keep the keyboard on it
  $('c-times').querySelector('.on').focus({ preventScroll: true });
  if (tried) check();
});

function check(){
  var name = $('c-name').value.trim(), email = $('c-email').value.trim(), missing = [];
  var ok = { name: !!name, email: CA.emailOk(email), time: !!picked };
  if (token) ok.name = ok.email = true;
  $('c-name').classList.toggle('err', !ok.name); if (!ok.name) missing.push('your name');
  $('c-email').classList.toggle('err', !ok.email); if (!ok.email) missing.push('your email');
  $('c-times').classList.toggle('bad', !ok.time); $('c-date').classList.toggle('err', !openDay); if (!ok.time) missing.push(openDay ? 'a time' : 'a date and time');
  $('errbox').hidden = !missing.length;
  $('errbox').textContent = 'Please complete: ' + missing.join(', ') + '.';
  return !missing.length;
}
form.addEventListener('input', function(){ if (tried) check(); });

form.addEventListener('submit', function(e){
  e.preventDefault();
  tried = true;
  if (!check()) return;
  var btn = $('submit-btn'), at = picked, email = $('c-email').value.trim();
  var fail = function(html){ btn.textContent = BUTTON; $('errbox').hidden = false; $('errbox').innerHTML = html; };
  btn.disabled = true; btn.textContent = token ? 'Moving...' : 'Booking...';
  CA.ready.then(function(db){
    if (!db) throw new Error('offline');
    if (token) return db.rpc('move_my_call', { token: token, new_time: at, timezone: zone });
    return db.rpc('book_call', { p: { name: $('c-name').value.trim(), email: email, call_at: at, timezone: zone } });
  }).then(function(r){
    if (r.error) throw r.error;
    if (token ? r.data !== 'moved' : !/^R-\d+$/.test(r.data)) throw new Error('not saved');
    $('done-when').textContent = when(at) + ', your local time';
    $('done-email').textContent = email;
    if (token) { $('done-title').textContent = 'Your call has a new time'; $('done-text').textContent = 'We\'ll email you the new details. We look forward to talking to you!'; }
    finish();
    if (window.caTrack && !token) window.caTrack('Free call booked');
  }).catch(function(err){
    var why = String(err && err.message);
    if (/slot_taken/.test(why)) { tried = false; loadSlots().then(function(){ fail('Sorry, that time was just taken. Please choose another one.'); }); return; }
    if (/call_closed/.test(why)) { showCall(); return; }
    btn.disabled = false;
    if (/too_many_changes/.test(why)) fail('This call has been moved several times already. To move it again, please ' + WHATSAPP + '.');
    else if (/too_many_calls/.test(why)) fail('You already have calls booked with us. To change one, use the button in your confirmation email or ' + WHATSAPP + '.');
    else fail('Something went wrong booking your call. Please try again, or ' + WHATSAPP + '.');
  });
});

function finish(){ form.hidden = true; $('done').hidden = false; window.scrollTo(0, 0); $('done-title').focus({ preventScroll: true }); }

// Change or cancel: look up the call behind the link
function showCall(){
  $('c-title').textContent = 'Change or cancel your call'; $('c-intro').textContent = 'Loading your call...';
  $('c-name').parentNode.hidden = $('c-email').parentNode.hidden = true;
  $('c-when').textContent = 'Pick a new time'; $('submit-btn').textContent = BUTTON;
  $('c-box').hidden = $('submit-btn').hidden = $('c-cancel').hidden = $('errbox').hidden = true;
  var again = ' <a href="call.html" style="font-weight: 600">Book another call</a>';
  CA.ready.then(function(db){
    if (!db) throw new Error('offline');
    return db.rpc('my_call', { token: token });
  }).then(function(r){
    if (r.error) throw r.error;
    var c = r.data;
    if (!c) { $('c-intro').innerHTML = 'We couldn\'t find this call.' + again; return; }
    if (c.state !== 'booked') { $('c-intro').innerHTML = (c.state === 'past' ? 'This call was on ' + when(c.call_at) + '.' : 'This call is already cancelled.') + again; return; }
    $('c-intro').innerHTML = 'Your call is on <b>' + when(c.call_at) + '</b>, your local time.';
    $('c-box').hidden = $('submit-btn').hidden = $('c-cancel').hidden = false;
    loadSlots();
  }).catch(function(){ $('c-intro').innerHTML = 'We couldn\'t load your call. Please try again in a moment, or ' + WHATSAPP + '.'; });
}
function askCancel(on){ $('cancel-ask').hidden = on; $('cancel-sure').hidden = !on; $(on ? 'cancel-no' : 'cancel-ask').focus(); }
$('cancel-ask').addEventListener('click', function(){ askCancel(true); });
$('cancel-no').addEventListener('click', function(){ askCancel(false); });
$('cancel-yes').addEventListener('click', function(){
  var btn = this; btn.disabled = true;
  CA.ready.then(function(db){ if (!db) throw new Error('offline'); return db.rpc('cancel_my_call', { token: token }); }).then(function(r){
    if (r.error) throw r.error;
    $('done-title').textContent = 'Your call is cancelled'; $('done-when').hidden = true;
    $('done-text').textContent = 'If plans change, you can book another free call any time.'; $('done-again').hidden = false;
    finish();
  }).catch(function(err){
    btn.disabled = false;
    if (/call_closed/.test(String(err && err.message))) { showCall(); return; }
    $('errbox').hidden = false; $('errbox').innerHTML = 'Something went wrong cancelling your call. Please try again, or ' + WHATSAPP + '.';
  });
});

$('submit-btn').disabled = true;
CA.watchEmail($('c-email'));
if (!CA.configured) CA.ready = Promise.resolve(null);
if (token) showCall(); else loadSlots();
// Logged in: fill in name and email
if (CA.login && !token) CA.session().then(function(s){
  if (!s) return;
  if (!$('c-name').value) $('c-name').value = (s.user.user_metadata || {}).full_name || '';
  if (!$('c-email').value) $('c-email').value = s.user.email || '';
});
})();
