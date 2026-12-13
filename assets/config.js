// Connection to the CareAbroad database (Supabase). Paste the two values from
// Supabase > Project Settings > API: the Project URL and the "anon public" (or "publishable") key.
// Both are safe to be public: the database's security rules decide what anyone can see.
// Leave them empty and the site works as before, without accounts.
window.CAREABROAD_CONFIG = {
  supabaseUrl: '',
  supabaseKey: ''
};
