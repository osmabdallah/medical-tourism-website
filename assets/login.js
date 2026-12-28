(function(){
// Opened from a "Forgot your password?" email. Read now: the database library clears this part of the address when it loads.
var recovery = /type=recovery/.test(location.hash);
var $ = function(id){ return document.getElementById(id); };
var q = new URLSearchParams(location.search);
var from = q.get('from') || '';
if (from && from.charAt(0) !== '?') from = '';
var next = q.get('next') === 'book' ? 'book.html' + (from || (q.get('package') ? '?package=' + encodeURIComponent(q.get('package')) : '')) : 'account.html';
if (next.indexOf('book.html') === 0) { try { localStorage.setItem('ca-next', JSON.stringify({ url: next, t: Date.now() })); } catch (e) {} }
else { try { localStorage.removeItem('ca-next'); } catch (e) {} }
// The link in the email was too old or already used. Links to a new password come straight to this page.
var expired = q.get('expired') === '1' ? 'login' : /[#&]error(_code)?=/.test(location.hash) ? 'reset' : '';
var here = location.href.split('#')[0].split('?')[0];
var base = here.replace(/[^\/]*$/, '');
var magic = false;
var going = false;
function go(url){ if (going) return; going = true; location.replace(url); }

if (!CA.configured) { $('login-box').hidden = true; $('login-off').hidden = false; return; }

function show(id){ ['f-login', 'f-signup', 'f-newpw', 'sent'].forEach(function(x){ $(x).hidden = x !== id; }); }
function tab(name){
  document.querySelectorAll('.acct-tab').forEach(function(b){ b.classList.toggle('on', b.dataset.tab === name); });
  show(name === 'signup' ? 'f-signup' : 'f-login');
}
document.querySelectorAll('.acct-tab').forEach(function(b){ b.addEventListener('click', function(){ tab(b.dataset.tab); }); });
if (q.get('tab') === 'signup') tab('signup');

function err(id, e){ $(id).hidden = !e; $(id).textContent = e ? friendly(e.message || e) : ''; }
function friendly(m){
  if (/Invalid login/i.test(m)) return 'That email and password don’t match. Try again, or use "Email me a login link".';
  if (/not confirmed/i.test(m)) return 'Please confirm your email first: open the link we sent you.';
  if (/already registered/i.test(m)) return 'There’s already an account with this email. Log in instead.';
  if (/rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a few minutes and try again.';
  if (/error sending/i.test(m)) return 'We couldn’t send the email just now. Please try again later, or send us your request as a guest.';
  return m;
}
function newPassword(){ recovery = true; document.querySelector('.acct-tabs').hidden = true; show('f-newpw'); }
function busy(btn, on, label){ btn.disabled = on; if (label) btn.textContent = label; }
function sent(text){ $('sent-text').textContent = text; show('sent'); }
$('sent-back').addEventListener('click', function(){ tab('login'); });

function useMagic(on){
  magic = on;
  $('l-pw-field').hidden = magic;
  $('l-btn').textContent = magic ? 'Email me a login link' : 'Log in';
  $('l-magic').textContent = magic ? 'Log in with a password instead' : 'Email me a login link instead';
}
$('l-magic').addEventListener('click', function(){ expired = ''; $('l-expired').hidden = true; useMagic(!magic); });
if (expired) {
  tab('login'); useMagic(true);
  $('l-btn').textContent = 'Email me a new link';
  $('l-expired').textContent = 'This link has expired or was already used. Enter your email and we’ll send you a new one' + (expired === 'reset' ? ' to choose a new password.' : ' to log in.');
  $('l-expired').hidden = false;
}

CA.ready.then(function(db){
  // Already signed in?
  CA.session().then(function(s){
    if (s && recovery) newPassword();
    else if (s) go(next);
    else recovery = false;
  });
  db.auth.onAuthStateChange(function(event){
    if (event === 'PASSWORD_RECOVERY') newPassword();
    else if (event === 'SIGNED_IN' && !recovery) go(next);
  });

  $('f-login').addEventListener('submit', function(e){
    e.preventDefault(); err('l-err');
    var email = $('l-email').value.trim();
    if (!/.+@.+\..+/.test(email)) { err('l-err', 'Please enter your email.'); return; }
    if (expired === 'reset') { sendReset(email); return; }
    var btn = $('l-btn'); busy(btn, true);
    var p = magic
      ? db.auth.signInWithOtp({ email: email, options: { emailRedirectTo: base + next } }).then(function(r){
          if (r.error) throw r.error; sent('We’ve sent a login link to ' + email + '. Open it on this device to log in.'); })
      : db.auth.signInWithPassword({ email: email, password: $('l-pw').value }).then(function(r){ if (r.error) throw r.error; go(next); });
    p.catch(function(x){ err('l-err', x); }).then(function(){ busy(btn, false); });
  });

  $('l-forgot').addEventListener('click', function(){
    var email = $('l-email').value.trim();
    if (!/.+@.+\..+/.test(email)) { err('l-err', 'Enter your email above first, then press "Forgot your password?" again.'); return; }
    sendReset(email);
  });
  function sendReset(email){
    var btn = $('l-btn'); busy(btn, true);
    db.auth.resetPasswordForEmail(email, { redirectTo: base + 'login.html' }).then(function(r){
      if (r.error) err('l-err', r.error); else sent('If there’s an account for ' + email + ', we’ve sent a link to choose a new password.');
      busy(btn, false);
    });
  }

  $('f-signup').addEventListener('submit', function(e){
    e.preventDefault(); err('s-err');
    var name = $('s-name').value.trim(), email = $('s-email').value.trim(), pw = $('s-pw').value;
    if (!name) { err('s-err', 'Please enter your name.'); return; }
    if (!/.+@.+\..+/.test(email)) { err('s-err', 'Please enter your email.'); return; }
    if (pw.length < 8) { err('s-err', 'Your password needs at least 8 characters.'); return; }
    if (pw !== $('s-pw2').value) { err('s-err', 'The two passwords don\u2019t match.'); return; }
    var btn = $('s-btn'); busy(btn, true);
    db.auth.signUp({ email: email, password: pw, options: { data: { full_name: name }, emailRedirectTo: base + next } })
      .then(function(r){
        if (r.error) throw r.error;
        if (r.data.session) { go(next); return; }
        sent('Almost done: we’ve sent an email to ' + email + '. Open the link in it to confirm your account.');
      })
      .catch(function(x){ err('s-err', x); }).then(function(){ busy(btn, false); });
  });

  $('f-newpw').addEventListener('submit', function(e){
    e.preventDefault(); err('n-err');
    var pw = $('n-pw').value;
    if (pw.length < 8) { err('n-err', 'Your password needs at least 8 characters.'); return; }
    if (pw !== $('n-pw2').value) { err('n-err', 'The two passwords don\u2019t match.'); return; }
    db.auth.updateUser({ password: pw }).then(function(r){ if (r.error) err('n-err', r.error); else go('account.html'); });
  });
});
})();
