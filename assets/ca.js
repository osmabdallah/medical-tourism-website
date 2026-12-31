// Shared helpers: email checks, expired email links, database connection, the "Log in / My trips" link in the header.
(function(){
var cfg = window.CAREABROAD_CONFIG || {};
var CA = window.CA = { configured: !!(cfg.supabaseUrl && cfg.supabaseKey) };
CA.login = CA.configured && cfg.patientLogin !== false;
// Full address of the site's top folder: the "page not found" page can show at any address, where short links would break
var ROOT = document.currentScript.src.replace(/assets\/ca\.js.*$/, '');
var SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.min.js';

// Email checks for the forms. ok: could this address exist? fix: a likely correction of a typing mistake, or ''.
var ENDINGS = { con: 'com', cmo: 'com', ocm: 'com', cm: 'com', comm: 'com', vom: 'com', xom: 'com', coom: 'com', ne: 'net', ent: 'net' };
var MAILS = ['gmail.com', 'googlemail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'live.com', 'gmx.de', 'web.de'];
var REAL = ['mail.com', 'email.com', 'gmx.com', 'ymail.com', 'me.com', 'aol.com', 'msn.com']; // look like typos, but exist
CA.emailOk = function(v){
  return /^[^@\s]+@([^@\s.]+\.)+[^@\s.]{2,}$/.test(v) && !/^\.|\.\.|\.@/.test(v) && !/\.(con|cmo|ocm|comm|vom|xom|coom)$/i.test(v);
};
CA.emailFix = function(v){
  var at = v.lastIndexOf('@'), domain = v.slice(at + 1).toLowerCase().replace(/[.,]{2,}|,/g, '.').replace(/\.$/, '');
  if (at < 1 || !domain) return '';
  var end = domain.split('.').pop(), better = domain;
  if (domain.indexOf('.') > 0 && ENDINGS[end]) better = domain.slice(0, -end.length) + ENDINGS[end];
  if (MAILS.indexOf(better) < 0 && REAL.indexOf(better) < 0) {
    var near = MAILS.filter(function(m){ return oneSlip(better, m); })[0];
    if (near) better = near;
  }
  return better === v.slice(at + 1).toLowerCase() ? '' : v.slice(0, at + 1) + better;
};
// Is b the same as a after one wrong, missing, extra or swapped letter?
function oneSlip(a, b){
  if (Math.abs(a.length - b.length) > 1) return false;
  var i = 0, x = a.length, y = b.length;
  while (i < x && i < y && a[i] === b[i]) i++;
  while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
  return Math.max(x, y) - i <= 1 || (x - i === 2 && y - i === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]);
}
// Under an email field: "Did you mean ...?", which corrects it when pressed
CA.watchEmail = function(input){
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'fix'; b.hidden = true;
  input.insertAdjacentElement('afterend', b);
  var look = function(){ var f = input.readOnly ? '' : CA.emailFix(input.value.trim()); b.hidden = !f; b.dataset.fix = f; b.textContent = 'Did you mean ' + f + '?'; };
  // A moment later, so the button doesn't push away whatever is being clicked next
  input.addEventListener('blur', function(){ setTimeout(look, 300); });
  input.addEventListener('input', function(){ if (!b.hidden) look(); });
  b.addEventListener('click', function(){ input.value = b.dataset.fix; b.hidden = true; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); });
};

// A link from one of our emails that is too old or was already used comes back with an error behind the #.
// The log in page explains it and offers a new link.
if (/[#&]error(_code)?=/.test(location.hash) && !/(^|\/)login(\.html)?$/.test(location.pathname)) {
  location.replace(ROOT + 'login.html?expired=1' + (/(^|\/)book(\.html)?$/.test(location.pathname) ? '&next=book&from=' + encodeURIComponent(location.search) : ''));
}

// Pages that only need the login state for the header link load the database library after the page
// has finished loading, so it never slows down the first view.
var page = location.pathname.split('/').pop() || 'index.html';
var needsDbNow = /^(book|call|login|account)\.html$/.test(page);
CA.ready = new Promise(function(resolve){
  if (!CA.configured) { resolve(null); return; }
  if (needsDbNow || document.readyState === 'complete') inject(resolve);
  else window.addEventListener('load', function(){ setTimeout(function(){ inject(resolve); }, 300); });
});
function inject(resolve){
  var s = document.createElement('script');
  s.src = SDK; s.async = true;
  s.onload = function(){
    CA.db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { persistSession: true, detectSessionInUrl: true } });
    resolve(CA.db);
  };
  s.onerror = function(){ resolve(null); };
  document.head.appendChild(s);
}

// The login remembered by this browser, checked once per page with the server: one that has ended or whose
// account no longer exists counts as logged out. If the server can't be reached, the remembered login stands.
var checked;
CA.session = function(){
  return checked || (checked = CA.ready.then(function(db){
    if (!db) return null;
    return db.auth.getSession().then(function(r){
      var s = r.data.session;
      if (!s) return null;
      return db.auth.getUser().then(function(u){
        var bad = u.error && (u.error.name === 'AuthSessionMissingError' || u.error.status === 401 || u.error.status === 403);
        return bad ? forget(db).then(function(){ return null; }) : s;
      });
    });
  }));
};
// Log out on this device, even when the server can't be reached
CA.logout = function(){ return CA.ready.then(forget); };
function forget(db){
  try { sessionStorage.removeItem('ca-form'); } catch (e) {} // a half-filled booking form
  return db.auth.signOut({ scope: 'local' }).catch(function(e){ return { error: e }; }).then(function(r){
    if (r.error) try { localStorage.removeItem('sb-' + new URL(cfg.supabaseUrl).hostname.split('.')[0] + '-auth-token'); } catch (e) {}
  });
}

// Header: show "Log in" for visitors, "My trips" when signed in
function paintHeader(session){
  document.querySelectorAll('[data-account-link]').forEach(function(a){
    a.hidden = !CA.login;
    a.textContent = session ? 'My trips' : 'Log in';
    a.href = ROOT + (session ? 'account.html' : 'login.html');
  });
}
// Someone who started booking, then logged in or created an account, goes back to the booking form
function resume(session){
  if (!session || page === 'login.html') return;
  var p = null;
  try { p = JSON.parse(localStorage.getItem('ca-next') || 'null'); } catch (e) {}
  if (!p) return;
  localStorage.removeItem('ca-next');
  if (page === 'book.html' || Date.now() - p.t > 2 * 864e5 || !/^book\.html(\?|$)/.test(p.url)) return;
  location.replace(p.url);
}
document.addEventListener('DOMContentLoaded', function(){
  paintHeader(null);
  CA.ready.then(function(db){
    if (!db) return;
    CA.session().then(function(s){ paintHeader(s); resume(s); });
    db.auth.onAuthStateChange(function(e, s){ if (e !== 'INITIAL_SESSION') { paintHeader(s); resume(s); } });
  });
});
// Going back to a page the browser kept in memory: it may be from before logging in or out
window.addEventListener('pageshow', function(e){ if (e.persisted && CA.db) location.reload(); });
})();
