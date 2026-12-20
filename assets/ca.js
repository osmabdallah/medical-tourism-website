// Shared helpers: database connection, the "Log in / My trips" link in the header.
(function(){
var cfg = window.CAREABROAD_CONFIG || {};
var CA = window.CA = { configured: !!(cfg.supabaseUrl && cfg.supabaseKey) };
CA.login = CA.configured && cfg.patientLogin !== false;
var SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.min.js';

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

CA.session = function(){
  return CA.ready.then(function(db){ return db ? db.auth.getSession().then(function(r){ return r.data.session; }) : null; });
};

// Header: show "Log in" for visitors and "My trips" when signed in
function paintHeader(session){
  document.querySelectorAll('[data-account-link]').forEach(function(a){
    a.hidden = !CA.login;
    a.textContent = session ? 'My trips' : 'Log in';
    a.href = session ? 'account.html' : 'login.html';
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
    db.auth.getSession().then(function(r){ paintHeader(r.data.session); resume(r.data.session); });
    db.auth.onAuthStateChange(function(_e, s){ paintHeader(s); resume(s); });
  });
});
})();
