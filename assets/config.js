// Connection to the CareAbroad database (Supabase). Paste the two values from
// Supabase > Project Settings > API: the Project URL and the "anon public" (or "publishable") key.
// Both are safe to be public: the database's security rules decide what anyone can see.
// Leave them empty and the site works as before.
// patientLogin: true shows "Log in" / "My trips" to visitors. Keep it false until
// emails are set up (step 8 of the setup guide), or patients can't get their sign-up email.
// analyticsProvider / analyticsSiteId turn on cookie-free visitor statistics (see assets/analytics.js).
// Leave them empty and nothing is counted.
window.CAREABROAD_CONFIG = {
  supabaseUrl: 'https://ferjmahgdjsqikpkumta.supabase.co',
  supabaseKey: 'sb_publishable_eZCmQT7r6zA8q6qc3hH_Dw_0QpJmPjy',
  patientLogin: true,
  callBookingUrl: '',     // booking page for the free 15-minute call (e.g. Microsoft Bookings). Shown after a request with the call ticked.
  analyticsProvider: '',  // 'umami' or 'plausible'
  analyticsSiteId: ''
};
