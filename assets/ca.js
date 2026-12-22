// Shared helpers: database connection, the "Log in / My trips" link in the header.
(function(){
var cfg = window.CAREABROAD_CONFIG || {};
var CA = window.CA = { configured: !!(cfg.supabaseUrl && cfg.supabaseKey) };
CA.login = CA.configured && cfg.patientLogin !== false;
var SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.min.js';

// Pages that only need the login state for the header link load the database library after the page
// has finished loading, so it never slows down the first view.
var page = location.pathname.split('/').pop() || 'index.html';
var needsDbNow = /^(book|login|account)\.html$/.test(page);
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
function forget(db){
  return db.auth.signOut({ scope: 'local' }).catch(function(e){ return { error: e }; }).then(function(r){
    if (r.error) try { localStorage.removeItem('sb-' + new URL(cfg.supabaseUrl).hostname.split('.')[0] + '-auth-token'); } catch (e) {}
  });
}

// Header: show "Log in" for visitors, "My trips" and "Log out" when signed in
function paintHeader(session){
  document.querySelectorAll('[data-account-link]').forEach(function(a){
    a.hidden = !CA.login;
    a.textContent = session ? 'My trips' : 'Log in';
    a.href = session ? 'account.html' : 'login.html';
    var out = a.parentNode.querySelector('.navout');
    if (!out) {
      out = document.createElement('button');
      out.type = 'button'; out.className = 'navlink navout'; out.textContent = 'Log out';
      out.addEventListener('click', logout);
      a.after(out);
    }
    out.hidden = !CA.login || !session;
    out.title = session ? 'Logged in as ' + session.user.email : '';
  });
}
function logout(){
  this.disabled = true;
  CA.ready.then(forget).then(function(){
    if (page === 'account.html') location.replace('./');
    else location.reload();   // also clears the account's details from the booking form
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
