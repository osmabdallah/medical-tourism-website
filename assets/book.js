(function(){
// Where requests are sent. Leave empty until the email service (for example Formspree) is set up:
// paste its form link here, such as 'https://formspree.io/f/abc123'.
var FORM_ENDPOINT = '';

var AIRPORTS = {"Saudi Arabia": ["Riyadh (RUH)", "Jeddah (JED)", "Dammam (DMM)", "Medina (MED)", "Abha (AHB)", "Tabuk (TUU)"], "United Arab Emirates": ["Dubai (DXB)", "Abu Dhabi (AUH)", "Sharjah (SHJ)", "Dubai World Central (DWC)", "Ras Al Khaimah (RKT)"], "Kuwait": ["Kuwait City (KWI)"], "Qatar": ["Doha (DOH)"], "Bahrain": ["Bahrain (BAH)"], "Oman": ["Muscat (MCT)", "Salalah (SLL)"], "Jordan": ["Amman (AMM)", "Aqaba (AQJ)"], "Lebanon": ["Beirut (BEY)"], "Iraq": ["Baghdad (BGW)", "Erbil (EBL)", "Basra (BSR)"], "Libya": ["Tripoli Mitiga (MJI)", "Benghazi (BEN)"], "Sudan": ["Port Sudan (PZU)"], "Germany": ["Frankfurt (FRA)", "Munich (MUC)", "Berlin (BER)", "D\u00fcsseldorf (DUS)", "Hamburg (HAM)", "Cologne/Bonn (CGN)", "Stuttgart (STR)"], "United Kingdom": ["London Heathrow (LHR)", "London Gatwick (LGW)", "Manchester (MAN)", "Birmingham (BHX)", "Edinburgh (EDI)", "Glasgow (GLA)"], "Netherlands": ["Amsterdam (AMS)", "Eindhoven (EIN)", "Rotterdam (RTM)"], "Belgium": ["Brussels (BRU)", "Charleroi (CRL)"], "France": ["Paris CDG (CDG)", "Paris Orly (ORY)", "Lyon (LYS)", "Marseille (MRS)", "Nice (NCE)"], "Italy": ["Rome (FCO)", "Milan Malpensa (MXP)", "Venice (VCE)", "Naples (NAP)"], "Spain": ["Madrid (MAD)", "Barcelona (BCN)", "M\u00e1laga (AGP)"], "Austria": ["Vienna (VIE)"], "Switzerland": ["Zurich (ZRH)", "Geneva (GVA)", "Basel (BSL)"], "Sweden": ["Stockholm (ARN)", "Gothenburg (GOT)"], "Denmark": ["Copenhagen (CPH)"], "Norway": ["Oslo (OSL)"], "Ireland": ["Dublin (DUB)"], "Poland": ["Warsaw (WAW)", "Krak\u00f3w (KRK)"], "United States": ["New York JFK (JFK)", "Newark (EWR)", "Washington Dulles (IAD)", "Chicago (ORD)", "Los Angeles (LAX)", "Houston (IAH)", "Detroit (DTW)"], "Canada": ["Toronto (YYZ)", "Montr\u00e9al (YUL)", "Vancouver (YVR)"], "Russia": ["Moscow Sheremetyevo (SVO)", "Moscow Domodedovo (DME)", "St Petersburg (LED)"], "Kazakhstan": ["Almaty (ALA)", "Astana (NQZ)"], "Turkey": ["Istanbul (IST)", "Istanbul Sabiha G\u00f6k\u00e7en (SAW)", "Ankara (ESB)"], "Egypt": ["Cairo (CAI)", "Sphinx (SPX)", "Hurghada (HRG)", "Sharm el-Sheikh (SSH)", "Alexandria (HBE)"]};
var form = document.getElementById('book-form');
var q = new URLSearchParams(location.search);
if (q.get('call') === '1') { location.replace('call.html'); return; } // old links to the free call
var $ = function(id){ return document.getElementById(id); };
var tried = false; // true once someone pressed the button on the open step with something missing
var LAST = 3, step = 1;

// Movement. Everything glides at the same pace, and nothing moves for people who ask their device for less motion.
var EASE = 'cubic-bezier(.32,.72,.24,1)', PACE = 520;
var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches || !document.body.animate;
// Make a change inside a box and let the box grow or shrink to its new height instead of snapping
function grow(el, change){
  var from = el.offsetHeight;
  change();
  var to = el.offsetHeight;
  if (calm || from === to) return;
  el.style.overflow = 'hidden';
  var a = el.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: PACE * .7, easing: EASE });
  a.onfinish = a.oncancel = function(){ el.style.overflow = ''; };
}
// Glide the page to a position. A scroll or touch by the visitor takes over at once.
var scrollRun = 0;
function glideTo(y){
  var id = ++scrollRun, from = window.scrollY, start = null;
  if (calm) { window.scrollTo(0, y); return; }
  requestAnimationFrame(function tick(now){
    if (id !== scrollRun) return;
    if (start === null) start = now;
    var t = Math.min(1, (now - start) / PACE), k = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo(0, from + (y - from) * k);
    if (t < 1) requestAnimationFrame(tick);
  });
}
['wheel', 'touchstart', 'keydown'].forEach(function(ev){ window.addEventListener(ev, function(){ scrollRun++; }, { passive: true }); });
// Swap two steps: the old one drifts out, the new one drifts in, and the space between them changes height smoothly
var endSwap = null;
function swapPanels(from, to, dir){
  var box = $('bpanels'), h0 = box.offsetHeight;
  to.hidden = false; from.classList.add('leaving'); from.inert = true;
  var h1 = box.offsetHeight, opt = { duration: PACE, easing: EASE, fill: 'both' };
  box.classList.add('moving');
  var run = [
    box.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], opt),
    from.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, offset: .55 }, { opacity: 0, transform: 'translateX(' + (-60 * dir) + 'px)' }], opt),
    to.animate([{ opacity: 0, transform: 'translateX(' + (60 * dir) + 'px)' }, { opacity: 0, offset: .15 }, { opacity: 1, transform: 'none' }], opt)
  ];
  endSwap = function(){
    endSwap = null;
    from.hidden = true; from.classList.remove('leaving'); from.inert = false; box.classList.remove('moving');
    run.forEach(function(a){ a.onfinish = null; a.cancel(); });
  };
  run[0].onfinish = endSwap;
}


// Customize: a tick in step 1 that opens the list of things we arrange. Everything starts ticked.
var custom = $('b-customize');
custom.checked = q.get('customize') === '1';
function updateCustomize(){
  $('b-type').value = custom.checked ? 'Customize your experience' : 'Book full package';
  show('sect-parts', custom.checked);
}
custom.addEventListener('change', function(){ grow($('sect-pkg'), updateCustomize); });
updateCustomize();
if (q.get('other') === '1') $('b-other').checked = true;

// Services: choose an area first (Dental, Skin, ...), then tick treatments. Ticks are kept when switching area.
var segTabs = $('seg-tabs');
function paintSegs(open){
  segTabs.querySelectorAll('.seg').forEach(function(b){
    var on = b.dataset.seg === open, panel = form.querySelector('.seg-panel[data-seg="' + b.dataset.seg + '"]');
    var n = panel.querySelectorAll('input[name=service]:checked').length;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    var badge = b.querySelector('.seg-n'); badge.hidden = !n; badge.textContent = n;
    panel.hidden = !on;
  });
}
var openSeg = (function(){
  var first = form.querySelector('.seg-panel input[name=service]:checked');
  return first ? first.closest('.seg-panel').dataset.seg : 'dental';
})();
segTabs.addEventListener('click', function(e){ var b = e.target.closest('.seg'); if (b && b.dataset.seg !== openSeg){ openSeg = b.dataset.seg; grow($('seg-panels'), function(){ paintSegs(openSeg); }); } });
form.querySelectorAll('.seg-panel').forEach(function(p){ p.addEventListener('change', function(){ paintSegs(openSeg); }); });
paintSegs(openSeg);
var pkg = (q.get('package') || '').toLowerCase();
form.querySelectorAll('input[name=package]').forEach(function(r){ if (r.value.toLowerCase() === pkg) r.checked = true; });

function show(id, on){ $(id).hidden = !on; $(id).querySelectorAll('input,select').forEach(function(el){ el.disabled = !on; }); }

function updateAirport(){
  var list = AIRPORTS[$('b-country').value] || [];
  var country = $('b-country').value;
  if (list.length) {
    $('b-airport-list').innerHTML = '<option value="">Select an airport</option>' + list.map(function(a){ return '<option>'+a+'</option>'; }).join('') + '<option value="Other">Other</option>';
  }
  show('f-airport-list', list.length > 0);
  show('f-airport-text', !!country && list.length === 0);
  updateOther();
}
function updateOther(){ show('f-airport-other', !$('f-airport-list').hidden && $('b-airport-list').value === 'Other'); }
function updateDate(){ show('f-date', $('b-when').value === 'Specific date'); }
function updatePatients(){
  var n = Number($('b-people').value);
  if (n > 1) {
    var opts = '<option value="">Select</option>';
    for (var i = 1; i <= n; i++) opts += '<option value="'+i+'">'+i+(n===5&&i===5?' or more':(i===1?' person':' people'))+'</option>';
    $('b-patients').innerHTML = opts;
  }
  show('f-patients', n > 1);
}
var today = new Date(), pad = function(n){ return (n < 10 ? '0' : '') + n; };
var TODAY = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
$('b-date').min = TODAY;
// Travel months: always the next 6 months, starting with the month after today's.
var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
for (var m = 1; m <= 6; m++) {
  var month = new Date(today.getFullYear(), today.getMonth() + m, 1);
  $('b-when').insertBefore(new Option(MONTHS[month.getMonth()] + ' ' + month.getFullYear()), $('b-when-flexible'));
}

// Accounts keep one full name: the first word goes in First name and the rest in Last name, for them to check
function fillName(first, last){
  if ($('b-first').value || $('b-last').value) return;
  $('b-first').value = first || ''; $('b-last').value = last || '';
}
function fillFullName(name){
  var words = (name || '').trim().split(/\s+/);
  fillName(words[0], words.slice(1).join(' '));
}

var shownAt = performance.now(); // the page appears right after this script has run
// Logged in: say the request is saved to the account and fill in name/email. Guest: offer to log in.
if (window.CA && CA.login) CA.ready.then(function(db){
  if (!db) return;
  CA.session().then(function(s){
    if (s) {
      var name = (s.user.user_metadata || {}).full_name || '';
      $('b-email').value = s.user.email;
      $('b-email').readOnly = true;
      // Fill in what they told us last time
      db.rpc('portal_me').then(function(res){
        var me = res.data || {};
        // Names exactly as typed on their last request, if there is one
        if (me.first_name && me.last_name) fillName(me.first_name, me.last_name);
        else fillFullName(me.full_name || name);
        if (!$('b-phone').value && me.phone) $('b-phone').value = me.phone;
        if (!$('b-country').value && me.country && [].some.call($('b-country').options, function(o){ return o.value === me.country; })) {
          $('b-country').value = me.country; updateAirport(); paintRange();
          if (me.airport) {
            var list = $('b-airport-list');
            if (!$('f-airport-list').hidden) {
              if ([].some.call(list.options, function(o){ return o.value === me.airport; })) list.value = me.airport;
              else { list.value = 'Other'; updateOther(); $('b-airport-other').value = me.airport; }
            } else $('b-airport-text').value = me.airport;
          }
        }
        if (typeof paint === 'function' && tried) paint();
      });
    } else {
      var back = 'login.html?next=book&from=' + encodeURIComponent(location.search);
      // Ask every time a booking is started: log in, or carry on as a guest
      var box = document.createElement('div');
      box.className = 'choice-overlay';
      box.innerHTML = '<div class="choice-card" role="dialog" aria-modal="true" aria-label="Log in or continue as a guest" tabindex="-1">' +
        '<p>Log in to follow your request, see your appointments and your trip plan in one place.</p>' +
        '<a class="btn" href="' + back + '">Log in</a>' +
        '<a class="btn light" href="' + back + '&tab=signup">Create an account</a>' +
        '<button type="button" class="choice-guest">Continue as guest</button></div>';
      // The window stays until one of its options is chosen; the page behind it can't be used meanwhile
      var behind = [].slice.call(document.body.children).filter(function(el){ return el.tagName === 'DIV'; });
      var guest = function(){
        behind.forEach(function(el){ el.inert = false; });
        box.classList.add('bye');
        setTimeout(function(){ box.remove(); }, 300);
      };
      box.querySelector('.choice-guest').addEventListener('click', guest);
      // The booking page comes first; the window follows gently, and never while someone is typing
      var open = function(){
        if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !/^(radio|checkbox)$/.test(document.activeElement.type)) { setTimeout(open, 1000); return; }
        document.body.appendChild(box);
        behind.forEach(function(el){ el.inert = true; });
        // Focus the window itself, not a button, so no button opens with a focus ring around it
        box.querySelector('.choice-card').focus({ preventScroll: true });
      };
      setTimeout(open, Math.max(100, 600 - (performance.now() - shownAt)));
    }
  });
});

$('b-other-text').addEventListener('input', function(){ if (this.value.trim()) $('b-other').checked = true; paintSegs(openSeg); });
$('b-country').addEventListener('change', updateAirport);
$('b-airport-list').addEventListener('change', updateOther);
$('b-when').addEventListener('change', updateDate);
$('b-people').addEventListener('change', updatePatients);
function updateSource(){ show('f-source-other', $('b-source').value === 'Other'); }
$('b-source').addEventListener('change', updateSource);
updateAirport(); updateDate(); updatePatients(); updateSource();

// Long texts: nothing is ever cut without telling. The visitor sees the limit, and how far over it they are.
var MAX = 3500;
function paintCounts(){
  [['b-details', 'n-details'], ['b-more', 'n-more']].forEach(function(p){
    var n = $(p[0]).value.length, el = $(p[1]), num = function(v){ return v.toLocaleString('en-US'); };
    el.hidden = p[0] === 'b-more' && n < MAX - 500;
    el.classList.toggle('over', n > MAX);
    el.textContent = n > MAX ? num(n - MAX) + ' characters too long. Please keep it under ' + num(MAX) + '.' : n >= MAX - 500 ? num(n) + ' of ' + num(MAX) + ' characters' : 'Up to ' + num(MAX) + ' characters';
  });
}
form.addEventListener('input', paintCounts);
CA.watchEmail($('b-email'));
// With the country code, or the team can't write to it: +49 151 23456789 or 0049 151 23456789
function phoneOk(v){ var d = v.replace(/\D/g, ''); return /^(\+|00)[\d\s()./-]+$/.test(v) && !/^\+0/.test(v) && d.length >= 8 && d.length <= 17; }

function checks(){
  var val = function(id){ var el = $(id); return el && !el.disabled ? el.value.trim() : null; };
  var any = function(name){ return !!form.querySelector('input[name='+name+']:checked'); };
  // [field, name in the error message, is it fine, which step it is on]
  return [
    ['sect-pkg', 'your package', any('package'), 1],
    ['sect-parts', 'what we should arrange', !custom.checked || any('arrange'), 1],
    ['sect-service', 'the service you need', any('service'), 2],
    ['b-other-text', 'the specialty you need', !$('b-other').checked || !!val('b-other-text'), 2],
    ['b-details', 'a shorter description of the treatment', $('b-details').value.length <= MAX, 2],
    ['b-first', 'first name', !!val('b-first'), 3],
    ['b-last', 'last name', !!val('b-last'), 3],
    ['b-email', val('b-email') ? 'a valid email' : 'email', CA.emailOk(val('b-email') || ''), 3],
    ['b-phone', val('b-phone') ? 'WhatsApp number with country code, such as +49 151 23456789' : 'WhatsApp number', phoneOk(val('b-phone') || ''), 3],
    ['b-country', 'country', !!val('b-country'), 3],
    ['b-airport-list', 'airport', $('f-airport-list').hidden || !!val('b-airport-list'), 3],
    ['b-airport-text', 'airport', $('f-airport-text').hidden || !!val('b-airport-text'), 3],
    ['b-airport-other', 'airport name', $('f-airport-other').hidden || !!val('b-airport-other'), 3],
    ['b-when', 'travel date', !!val('b-when'), 3],
    ['b-date', val('b-date') && val('b-date') < TODAY ? 'an arrival date that is not in the past' : 'arrival date', $('f-date').hidden || (val('b-date') || '') >= TODAY, 3],
    ['b-length', 'length of stay', !!val('b-length'), 3],
    ['b-patients', 'how many will have treatment', $('f-patients').hidden || !!val('b-patients'), 3],
    ['b-more', 'a shorter text about your travel goals', $('b-more').value.length <= MAX, 3]
  ];
}
function paint(){
  var c = checks().filter(function(r){ return r[3] === step; }), missing = c.filter(function(r){ return !r[2]; });
  c.forEach(function(r){
    var el = $(r[0]), bad = tried && !r[2];
    if (r[0].indexOf('sect-') === 0) el.classList.toggle('bad', bad);
    else el.classList.toggle('err', bad);
  });
  var names = missing.map(function(r){ return r[1]; }).filter(function(v, i, a){ return a.indexOf(v) === i; });
  $('errbox').hidden = !(tried && missing.length);
  $('errbox').textContent = 'Please complete: ' + names.join(', ') + '.';
  return missing.length === 0;
}
form.addEventListener('input', function(){ if (tried) paint(); });
form.addEventListener('change', function(){ if (tried) paint(); });

// Everything the team needs, as one record for the database
function payload(){
  var val = function(id){ var el = $(id); return el && !el.disabled ? el.value.trim() : ''; };
  var all = function(name){ return Array.prototype.map.call(form.querySelectorAll('input[name='+name+']:checked:not(:disabled)'), function(i){ return i.value; }); };
  var airport = !$('f-airport-list').hidden ? (val('b-airport-list') === 'Other' ? val('b-airport-other') : val('b-airport-list')) : val('b-airport-text');
  var picked = form.querySelector('input[name=package]:checked');
  var heard = val('b-source') === 'Other' ? 'Other: ' + val('b-source-other') : val('b-source');
  return {
    request_type: $('b-type').value, arrange: all('arrange'), services: all('service'),
    other_specialty: $('b-other').checked ? val('b-other-text') : '', details: val('b-details') + (toothTicked().length ? (val('b-details') ? '\n\n' : '') + 'How many per person: ' + toothTicked().map(function(v){ return v + ' ' + toothCount(v) + (full[v] ? ' (full mouth)' : ''); }).join(', ') : ''),
    package: picked ? picked.value : '', more_details: val('b-more'),
    name: val('b-first') + ' ' + val('b-last'), first_name: val('b-first'), last_name: val('b-last'),
    email: val('b-email'), phone: val('b-phone'), country: val('b-country'), airport: airport,
    travel_when: val('b-when'), arrival_date: val('b-date'), length_of_stay: val('b-length'),
    people: val('b-people'), patients_count: $('f-patients').hidden ? '' : val('b-patients'), budget: val('b-budget'),
    heard_about_us: heard
  };
}

// Price range at the bottom of step 3, for the treatments only: add them up, then show the total minus and plus the
// spread, and how much less that is than the average elsewhere. Amounts are in assets/prices.js. Returns null while
// something required is missing, and also when a ticked treatment has no price yet, because the range would look far
// too low without it. A ticked treatment without a comparison leaves out only the "cheaper" line.
function estimate(){
  var P = window.CAREABROAD_PRICES;
  if (!P || !stepDone(1) || !stepDone(2) || !stepDone(3)) return null;
  var wants = function(v){ return !custom.checked || !!form.querySelector('input[name=arrange][value="' + v + '"]:checked'); };
  if (!wants('Treatment')) return null;
  var patients = Number($('b-people').value) > 1 ? Number($('b-patients').value) : 1, picked = form.querySelectorAll('input[name=service]:checked');
  var sum = 0, elsewhere = 0, unpriced = false, compared = true;
  picked.forEach(function(i){
    var n = patients * (P.perTooth.indexOf(i.value) >= 0 ? toothCount(i.value) : 1);
    if (P.treatments[i.value] === undefined) { unpriced = true; return; }
    sum += n * P.treatments[i.value];
    if (P.elsewhere[i.value] === undefined) compared = false; else elsewhere += n * P.elsewhere[i.value];
  });
  if (unpriced || !sum) return null;
  var less = compared ? Math.round((1 - sum / elsewhere) * 100) : 0;
  var trip = ['Flights', 'Hotel', 'Airport pickup and drop-off', 'Tours and activities'].some(wants);
  return {
    low: sum * (1 - P.spread), high: sum * (1 + P.spread), less: less > 0 ? less : 0,
    covers: 'Estimated price for your treatment' + (picked.length > 1 ? 's' : '') + ' only' + (patients > 1 ? ', for ' + patients + ' people' : '') + '. ' +
      (trip ? 'The rest of your trip and the exact price come with your quote.' : 'Your quote will have the exact price.')
  };
}
// Per-tooth treatments: once ticked, ask how many. Kept when a treatment is unticked and ticked again.
var teeth = {}, full = {};
function toothCount(v){ return full[v] ? window.CAREABROAD_PRICES.fullMouth[v] : teeth[v] || 1; }
function toothTicked(){
  var per = (window.CAREABROAD_PRICES || {}).perTooth || [];
  return Array.prototype.map.call(form.querySelectorAll('input[name=service]:checked'), function(i){ return i.value; }).filter(function(v){ return per.indexOf(v) >= 0; });
}
function paintQty(){
  $('qty').innerHTML = toothTicked().map(function(v){
    var n = toothCount(v), can = window.CAREABROAD_PRICES.fullMouth[v], btn = function(d, sign, word){
      return '<button type="button" class="qty-btn" data-t="' + v + '" data-d="' + d + '" aria-label="' + word + ', ' + v + '"' + (n + d < 1 || n + d > 32 ? ' disabled' : '') + '>' + sign + '</button>';
    };
    return '<div class="qty-row"><span>' + v + ': how many ' + (v === 'Dental implants' ? 'implants' : 'teeth') + ' per person?</span><span class="qty-set">' +
      (can ? '<button type="button" class="pill qty-full' + (full[v] ? ' on' : '') + '" data-t="' + v + '" aria-pressed="' + !!full[v] + '" aria-label="Full mouth, ' + v + '">Full mouth</button>' : '') + btn(-1, '−', 'One less') + '<b aria-live="polite">' + n + '</b>' + btn(1, '+', 'One more') + '</span></div>';
  }).join('');
}
$('seg-panels').addEventListener('change', function(){ grow($('qty'), paintQty); });
$('qty').addEventListener('click', function(e){
  var f = e.target.closest('.qty-full');
  if (f) { full[f.dataset.t] = !full[f.dataset.t]; paintQty(); $('qty').querySelector('.qty-full[data-t="' + f.dataset.t + '"]').focus({ preventScroll: true }); return; }
  var b = e.target.closest('.qty-btn'); if (!b) return;
  var t = b.dataset.t, d = b.dataset.d;
  teeth[t] = toothCount(t) + Number(d); full[t] = false; paintQty();
  var again = $('qty').querySelector('[data-t="' + t + '"][data-d="' + d + '"]');
  if (again.disabled) again = $('qty').querySelector('.qty-btn[data-t="' + t + '"]:not(:disabled)');
  again.focus({ preventScroll: true });
});

function paintRange(){
  var e = estimate(), usd = function(v){ var to = v < 100 ? 5 : 10; return '$' + (Math.round(v / to) * to).toLocaleString('en-US'); };
  if (e) {
    $('range-sum').textContent = usd(e.low) + ' to ' + usd(e.high); $('range-for').textContent = e.covers;
    $('range-less').textContent = "That's " + e.less + "%* cheaper than what you'd pay elsewhere";
    $('range-less').hidden = $('range-foot').hidden = !e.less;
  }
  if ($('range').hidden === !e) return;
  var flip = function(){ $('range').hidden = !e; };
  if (step === LAST) grow($('range-slot'), flip); else flip();
}
['input', 'change'].forEach(function(ev){ form.addEventListener(ev, function(){ if (step === LAST) paintRange(); }); });

// The three steps: package, treatment, your details. Only the open one shows, and the circles
// at the top lead back to finished steps. Each step is in the browser history, so the phone's
// back button goes to the previous step instead of leaving the form.
function stepDone(n){ return checks().every(function(r){ return r[3] !== n || r[2]; }); }
function reachable(n){ for (var i = 1; i < n; i++) if (!stepDone(i)) return i; return n; }
function openStep(n, move){
  if (endSwap) endSwap();
  var before = step, panel = function(i){ return form.querySelector('.bpanel[data-step="' + i + '"]'); };
  step = n; tried = false; paint(); paintRange();
  if (move && !calm && before !== n) swapPanels(panel(before), panel(n), n > before ? 1 : -1);
  else form.querySelectorAll('.bpanel').forEach(function(p){ p.hidden = Number(p.dataset.step) !== n; });
  $('bsteps').querySelectorAll('.bstep').forEach(function(li){
    var i = Number(li.dataset.step), b = li.querySelector('.bstep-btn');
    li.classList.toggle('done', i < n); li.classList.toggle('now', i === n);
    b.disabled = i > n;
    if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    b.setAttribute('aria-label', 'Step ' + i + ' of ' + LAST + ': ' + li.querySelector('.bstep-name').textContent + (i < n ? ', done' : ''));
  });
  $('back-btn').disabled = n === 1; $('back-btn').classList.toggle('off', n === 1);
  $('submit-btn').textContent = n === LAST ? 'Book now' : 'Continue';
  $('b-foot').hidden = n !== LAST;
  if (move) {
    // Stay where we are, unless the top of the new step is out of sight
    var top = $('bsteps').getBoundingClientRect().top;
    if (top < 80) glideTo(Math.max(0, window.scrollY + top - 88)); // below the menu bar
    panel(n).querySelector('h2').focus({ preventScroll: true });
  }
}
function goStep(n){ if (n === step) return; history.pushState({ step: n }, ''); openStep(n, true); }
$('bsteps').addEventListener('click', function(e){ var b = e.target.closest('.bstep-btn'); if (b) goStep(Number(b.parentNode.dataset.step)); });
$('back-btn').addEventListener('click', function(){ goStep(step - 1); });
window.addEventListener('popstate', function(e){ if (!form.hidden && e.state && e.state.step) openStep(reachable(e.state.step), true); });
// Remember the form in this browser tab until it is sent, so a refresh loses nothing. Never the description of the
// treatment or the other specialty: those stay out of the browser's storage. Closing the tab forgets everything.
var KEEP = 'ca-form', PRIVATE = ['b-details', 'b-other-text', 'b-type'];
function remember(){
  if (form.hidden) return;
  var s = { step: step, fields: {}, ticks: [], teeth: teeth, full: full };
  form.querySelectorAll('input,select,textarea').forEach(function(el){
    if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked) s.ticks.push(el.id || el.name + '=' + el.value); }
    else if (el.id && PRIVATE.indexOf(el.id) < 0 && el.value) s.fields[el.id] = el.value;
  });
  try { sessionStorage.setItem(KEEP, JSON.stringify(s)); } catch (e) {}
}
function restore(){
  var s = null;
  try { s = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); } catch (e) {}
  if (!s) return 0;
  var set = function(id){ if (s.fields[id] && $(id) && !$(id).value) $(id).value = s.fields[id]; };
  form.querySelectorAll('input[type=checkbox],input[type=radio]').forEach(function(el){
    var on = s.ticks.indexOf(el.id || el.name + '=' + el.value) >= 0;
    if (el.name === 'package') { if (!pkg) el.checked = on; }
    else if (el === custom) { if (!q.has('customize') && !pkg) el.checked = on; }
    else if (el.id !== 'b-other') el.checked = on; // its text isn't kept, so neither is the tick
  });
  teeth = s.teeth || {}; full = s.full || {};
  // These decide which other fields there are, so they go first
  set('b-country'); updateAirport(); set('b-airport-list'); updateOther(); set('b-when'); updateDate();
  if (s.fields['b-people']) $('b-people').value = s.fields['b-people'];
  updatePatients(); set('b-source'); updateSource();
  Object.keys(s.fields).forEach(set);
  updateCustomize(); paintQty();
  var first = form.querySelector('.seg-panel input[name=service]:checked');
  if (first) openSeg = first.closest('.seg-panel').dataset.seg;
  paintSegs(openSeg);
  return s.step;
}
var kept = restore();
paintCounts();
form.addEventListener('input', remember); form.addEventListener('change', remember);
window.addEventListener('pagehide', remember);
// A package picked on another page is already step 1 done, unless they came to customize it.
openStep(kept && !pkg ? reachable(kept) : !custom.checked && stepDone(1) && pkg ? 2 : 1);
history.replaceState({ step: step }, '');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

form.addEventListener('submit', function(e){
  e.preventDefault();
  tried = true;
  if (!paint()) { $('errbox').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (step < LAST) { goStep(step + 1); return; }
  var picked = form.querySelector('input[name=package]:checked');
  var done = function(){
    $('done-pkg').textContent = picked ? picked.value + ' package' : 'trip';
    try { sessionStorage.removeItem(KEEP); } catch (e) {}
    form.hidden = true; $('done').hidden = false; glideTo(0);
    if (!calm) $('done').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: PACE, easing: EASE });
    if (window.caTrack) window.caTrack('Booking request sent', { package: picked ? picked.value : 'none', customized: custom.checked ? 'yes' : 'no' });
  };
  var CA = window.CA || {};
  if (!FORM_ENDPOINT && !CA.configured) { done(); return; }
  var btn = $('submit-btn'); btn.disabled = true; btn.textContent = 'Sending...';
  var jobs = [];
  if (CA.configured) jobs.push(CA.ready.then(function(db){
    if (!db) throw new Error('offline');
    return db.rpc('submit_quote_request', { p: payload() }).then(function(r){
      if (r.error) throw r.error;
      // Saved requests get a reference such as R-1042. Without one nothing was saved, so never say "Request sent".
      if (!/^R-\d+$/.test(r.data)) throw new Error('not saved');
    });
  }));
  if (FORM_ENDPOINT) jobs.push(fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
    .then(function(r){ if (!r.ok) throw new Error(); }));
  Promise.all(jobs)
    .then(done)
    .catch(function(e){
      btn.disabled = false; btn.textContent = 'Book now';
      $('errbox').hidden = false; $('errbox').innerHTML = (/too many/i.test(String(e && e.message)) ? 'We can’t take more requests through this form right now. Please try again in an hour, or ' : 'Something went wrong sending your request. Please try again, or ') + '<a href="https://wa.me/201002110109" target="_blank" rel="noopener">message us on WhatsApp</a> (+20 100 211 0109).';
    });
});
})();
