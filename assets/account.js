(function(){
var $ = function(id){ return document.getElementById(id); };
var TZ = 'Africa/Cairo';
var STEPS = ['Received', 'In progress', 'Quote ready', 'Awaiting deposit', 'Confirmed'];
var ICON = { flight_in: '✈️', flight_out: '✈️', pickup: '🚗', dropoff: '🚗', hotel: '🏨', appointment: '🩺', activity: '🌴', other: '•' };
var KIND = { flight_in: 'Your flight to Cairo', flight_out: 'Your flight home', pickup: 'Airport pickup', dropoff: 'Ride to the airport', hotel: 'Hotel check-in', appointment: 'Appointment', activity: 'Activity', other: '' };

function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function fmt(iso, opts){ return iso ? new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: TZ }, opts)).format(new Date(iso)) : ''; }
var time = function(iso){ return fmt(iso, { hour: '2-digit', minute: '2-digit', hour12: false }); };
var day = function(iso){ return fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' }); };
var dayKey = function(iso){ return fmt(iso, { year: 'numeric', month: '2-digit', day: '2-digit' }); };
var dateOnly = function(d){ return d ? new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T00:00:00Z')) : ''; };
function phone(n){
  if (!n) return '';
  var d = n.replace(/[^\d+]/g, '');
  return '<a href="tel:' + esc(d) + '">' + esc(n) + '</a> · <a href="https://wa.me/' + esc(d.replace(/^\+/, '')) + '" target="_blank" rel="noopener">WhatsApp</a>';
}

if (!CA.configured) { location.replace('./'); return; }

CA.ready.then(function(db){
  CA.session().then(function(s){
    if (!s) { location.replace('login.html'); return; }
    start(db, s);
  });
  db.auth.onAuthStateChange(function(e){ if (e === 'SIGNED_OUT') location.replace('./'); });
});

function start(db, session){
  var call = function(fn, args){ return db.rpc(fn, args || {}).then(function(r){ if (r.error) throw r.error; return r.data; }); };
  $('p-who').textContent = 'Logged in as ' + session.user.email;
  $('p-logout').hidden = false;
  $('p-logout').addEventListener('click', function(){ this.disabled = true; CA.logout().then(function(){ location.replace('./'); }); });

  function load(){
    return Promise.all([call('portal_me'), call('portal_requests'), call('portal_trips'), call('portal_messages'), call('portal_unclaimed').catch(function(){ return []; })]).then(function(res){
      var me = res[0] || {}, reqs = res[1] || [], trips = res[2] || [], msgs = res[3] || [];
      $('p-loading').hidden = true; $('portal').hidden = false;
      var first = (me.full_name || (session.user.user_metadata || {}).full_name || '').split(' ')[0];
      $('p-hello').textContent = first ? 'Hello, ' + first : 'Hello';
      if (!$('pr-name').dataset.filled) {
        $('pr-name').value = me.full_name || ''; $('pr-phone').value = me.phone || ''; $('pr-country').value = me.country || '';
        $('pr-email').value = me.email || session.user.email; $('pr-name').dataset.filled = '1';
      }
      renderChanges(trips);
      renderTrips(trips);
      renderRequests(reqs);
      renderUnclaimed(res[4] || []);
      renderMessages(msgs);
    }).catch(function(e){ $('p-loading').textContent = 'Sorry, we couldn’t load your account. Please refresh the page. (' + e.message + ')'; });
  }

  function renderChanges(trips){
    var all = [];
    trips.forEach(function(t){ (t.changes || []).forEach(function(c){ all.push(c); }); });
    $('p-changes').hidden = all.length === 0;
    $('p-change-list').innerHTML = all.map(function(c){
      var what = esc(c.label).replace(/^([^:]+): /, '$1 · ');
      if (c.field === '_added' || c.field === '_removed') return '<li>' + what + '</li>';
      return '<li>' + what + ': ' + (c.old ? '<s>' + esc(c.old) + '</s> ' : '') + '<b>' + esc(c.new || 'removed') + '</b></li>';
    }).join('');
  }
  $('p-ack').addEventListener('click', function(){
    this.disabled = true;
    call('portal_ack_changes').then(load).catch(function(){}).then(function(){ $('p-ack').disabled = false; });
  });

  function itemHtml(i, changed){
    var title, lines = [];
    if (i.kind === 'flight_in' || i.kind === 'flight_out') {
      title = esc(KIND[i.kind]);
      lines.push(esc([i.airline, i.flight_number].filter(Boolean).join(' ')));
      if (i.from_place || i.to_place) lines.push(esc(i.from_place || '') + ' → ' + esc(i.to_place || ''));
    } else if (i.kind === 'hotel') {
      title = i.hotel ? esc(i.hotel.name) : 'Your hotel';
      if (i.ends_at) lines.push('Until ' + esc(day(i.ends_at)) + ', ' + time(i.ends_at));
      if (i.room) lines.push('Room ' + esc(i.room));
      if (i.hotel && i.hotel.address) lines.push(esc(i.hotel.address) + (i.hotel.map_url ? ' · <a href="' + esc(i.hotel.map_url) + '" target="_blank" rel="noopener">Map</a>' : ''));
      if (i.hotel && i.hotel.phone) lines.push(phone(i.hotel.phone));
    } else if (i.kind === 'appointment') {
      title = esc(i.procedure || 'Appointment');
      lines.push([i.doctor, i.clinic && i.clinic.name].filter(Boolean).map(esc).join(' · '));
      if (i.clinic && i.clinic.address) lines.push(esc(i.clinic.address) + (i.clinic.map_url ? ' · <a href="' + esc(i.clinic.map_url) + '" target="_blank" rel="noopener">Map</a>' : ''));
      if (i.ends_at) lines.push('Until ' + time(i.ends_at));
    } else {
      title = esc(i.title || KIND[i.kind] || 'Plan');
      if (i.location) lines.push(esc(i.location));
      if (i.ends_at) lines.push('Until ' + time(i.ends_at));
    }
    if (i.notes) lines.push('<span class="p-note">' + esc(i.notes) + '</span>');
    return '<li class="p-item k-' + i.kind + (changed ? ' p-changed' : '') + '">' +
      '<span class="p-time">' + time(i.starts_at) + '</span>' +
      '<span class="p-ico" aria-hidden="true">' + (ICON[i.kind] || '') + '</span>' +
      '<span class="p-body"><b>' + title + '</b>' + (changed ? ' <span class="p-badge">Updated</span>' : '') +
      lines.filter(Boolean).map(function(l){ return '<span>' + l + '</span>'; }).join('') + '</span></li>';
  }

  function renderTrips(trips){
    $('p-trips').innerHTML = trips.map(function(t){
      var changedIds = {}; (t.changes || []).forEach(function(c){ if (c.item_id) changedIds[c.item_id] = true; });
      var tripChanged = {}; (t.changes || []).forEach(function(c){ if (!c.item_id || c.label.indexOf(':') === -1) tripChanged[c.field] = true; });
      var groups = {}, order = [];
      (t.items || []).forEach(function(i){ var k = i.starts_at ? dayKey(i.starts_at) : 'zz'; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(i); });
      order.sort();
      var days = order.map(function(k){
        var list = groups[k];
        return '<div class="p-day"><h3>' + (k === 'zz' ? 'To be scheduled' : esc(day(list[0].starts_at))) + '</h3><ul>' +
          list.map(function(i){ return itemHtml(i, changedIds[i.id]); }).join('') + '</ul></div>';
      }).join('');
      var ref = function(p, label){ return p ? '<div class="p-ref"><span class="p-k">' + label + '</span><b>' + esc(p.name) + '</b><span>' + phone(p.phone) + '</span></div>' : ''; };
      var hl = function(f, html){ return tripChanged[f] ? '<span class="p-hl">' + html + '</span>' : html; };
      return '<section class="p-trip">' +
        '<div class="p-trip-head"><div><p class="eyebrow">Your trip · ' + esc(t.ref) + '</p>' +
        '<h2>' + hl('arrival_date', esc(dateOnly(t.arrival_date))) + (t.departure_date ? ' – ' + hl('departure_date', esc(dateOnly(t.departure_date))) : '') + '</h2>' +
        '<p class="muted">' + esc([t.package && t.package + ' package', t.treatments].filter(Boolean).join(' · ')) + '</p></div>' +
        '<span class="p-status">' + hl('status', esc(t.status)) + '</span></div>' +
        '<div class="p-refs"><p class="p-k">Your contact person in Cairo</p>' + ref(t.lead, '') +
        (t.backup ? '<p class="muted small">If you can’t reach ' + esc(t.lead ? t.lead.name.split(' ')[0] : 'them') + ', contact ' + esc(t.backup.name) + ': ' + phone(t.backup.phone) + '</p>' : '') + '</div>' +
        (t.notes ? '<div class="p-notes">' + esc(t.notes) + '</div>' : '') +
        (days ? '<div class="p-itin">' + days + '</div>' : '<p class="muted">We’re putting your plan together. Your flights, hotel and appointments will appear here.</p>') +
        ((t.documents || []).length ? '<div class="p-docs"><h3>Documents</h3>' + t.documents.map(function(d){ return '<p>' + (d.url ? '<a href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(d.title) + '</a>' : esc(d.title)) + (d.notes ? ' <span class="muted">' + esc(d.notes) + '</span>' : '') + '</p>'; }).join('') + '</div>' : '') +
        '<p class="muted small">All times are Cairo time.</p></section>';
    }).join('');
  }

  function offer(o, status){
    if (!o) return '';
    var price = o.amount != null ? Number(o.amount).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ' + esc(o.currency || '') : '';
    return '<div class="p-offer"><span class="p-offer-label">Your offer</span>' + (price ? '<b class="p-offer-price">' + price + '</b>' : '') +
      (o.details ? '<p>' + esc(o.details) + '</p>' : '') +
      (status === 'Confirmed' || status === 'Closed' ? '' : '<p class="muted small">We hold this price for a few days. To confirm, message us below or <a href="https://wa.me/201002110109" target="_blank" rel="noopener">on WhatsApp</a>.</p>') + '</div>';
  }

  function renderRequests(reqs){
    if (!reqs.length) { $('p-requests').innerHTML = '<p class="muted">No requests yet. <a href="book.html">Book now</a></p>'; return; }
    $('p-requests').innerHTML = reqs.map(function(r){
      if (r.call_at) return '<div class="p-req"><div class="p-req-head"><b>Free 15-minute call</b><span class="muted small">' + esc(r.ref) + '</span></div>' +
        '<p class="small">' + (r.call_cancelled || r.status === 'Closed' ? 'This call was cancelled. <a href="call.html">Book another time</a>' :
          esc(new Date(r.call_at).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) + ' (your time)' + (r.call_token ? '. <a href="call.html#change=' + esc(r.call_token) + '">Change or cancel</a>' : '')) + '</p>' + offer(r.offer, r.status) + '</div>';
      var at = STEPS.indexOf(r.status);
      var steps = r.status === 'Closed' ? '<p class="muted">This request is closed. If you’d like to try again, send a new request.</p>' :
        '<ol class="p-steps">' + STEPS.map(function(s, i){ return '<li class="' + (i < at ? 'done' : i === at ? 'now' : '') + '">' + s + '</li>'; }).join('') + '</ol>';
      var hint = { 'Received': 'We’ve got your request and will reply within 24 hours.', 'In progress': 'We’re preparing your quote.',
        'Quote ready': 'Your quote has been sent to you. We hold the price for a few days until the deposit is paid.',
        'Awaiting deposit': 'We’re holding your price until the deposit is paid.', 'Confirmed': 'You’re booked. Your trip plan is above.' }[r.status] || '';
      return '<div class="p-req"><div class="p-req-head"><b>' + esc((r.services || []).join(', ') || 'Your request') + (r.other_specialty ? ' (' + esc(r.other_specialty) + ')' : '') + '</b>' +
        '<span class="muted small">' + esc(r.ref) + ' · sent ' + esc(fmt(r.created_at, { day: 'numeric', month: 'short', year: 'numeric' })) + '</span></div>' +
        '<p class="muted small">' + esc([r.package && r.package + ' package', r.arrival_date ? dateOnly(r.arrival_date) : r.travel_when, r.length_of_stay].filter(Boolean).join(' · ')) + '</p>' +
        steps + (hint ? '<p class="small">' + hint + '</p>' : '') + offer(r.offer, r.status) + '</div>';
    }).join('');
  }

  // Requests sent with this email while not logged in. Anyone can type an email, so ask before showing what is in them.
  function renderUnclaimed(list){
    $('p-unclaimed').innerHTML = list.map(function(r){
      return '<div class="p-req"><b>Did you send this request?</b><p class="small">Someone used your email for request ' + esc(r.ref) + ' on ' +
        esc(fmt(r.created_at, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false })) + ' (Cairo time) without logging in. Add it here only if it was you.</p>' +
        '<div class="p-head-actions"><button type="button" class="btn" data-ref="' + esc(r.ref) + '" data-mine="1">Yes, add it</button>' +
        '<button type="button" class="btn ghost" data-ref="' + esc(r.ref) + '">No, it wasn’t me</button></div></div>';
    }).join('');
  }
  $('p-unclaimed').addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return;
    $('p-unclaimed').querySelectorAll('button').forEach(function(x){ x.disabled = true; });
    call('portal_claim_request', { request_ref: b.dataset.ref, mine: !!b.dataset.mine }).catch(function(){}).then(load);
  });

  function renderMessages(msgs){
    var box = $('p-messages');
    box.hidden = !msgs.length;
    box.innerHTML = msgs.map(function(m){
      return '<div class="p-bubble ' + (m.from_patient ? 'me' : 'us') + '"><span>' + esc(m.body) + '</span><span class="muted small">' +
        (m.from_patient ? 'You' : esc(m.sender || 'CareAbroad')) + ' · ' + esc(fmt(m.at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })) + '</span></div>';
    }).join('');
    box.scrollTop = box.scrollHeight;
  }
  $('p-msg-form').addEventListener('submit', function(e){
    e.preventDefault();
    var body = $('p-msg').value.trim(); if (!body) return;
    $('p-msg-btn').disabled = true; $('p-msg-err').hidden = true;
    call('portal_send_message', { body: body }).then(function(){ $('p-msg').value = ''; return load(); })
      .catch(function(x){ $('p-msg-err').hidden = false; $('p-msg-err').textContent = x.message; })
      .then(function(){ $('p-msg-btn').disabled = false; });
  });

  $('p-profile').addEventListener('submit', function(e){
    e.preventDefault();
    call('portal_update_profile', { full_name: $('pr-name').value.trim(), phone: $('pr-phone').value.trim(), country: $('pr-country').value.trim() })
      .then(function(){ $('pr-ok').textContent = 'Saved'; $('pr-ok').hidden = false; setTimeout(function(){ $('pr-ok').hidden = true; }, 2500); load(); })
      .catch(function(){ $('pr-ok').textContent = 'Couldn’t save. Please try again.'; $('pr-ok').hidden = false; });
  });

  load();
  setInterval(load, 60000);
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible') load(); });
}
})();
