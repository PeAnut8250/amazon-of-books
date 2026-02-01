// =============================================
// firebase.js — Firebase initialisation
// Uses the compat SDK (loaded via CDN in
// index.html).  Exports nothing; attaches
// everything the rest of the app needs onto
// window so every other file can grab it.
// =============================================

(function () {
  const firebaseConfig = {
    apiKey:                "AIzaSyCeC2wfVTq-sLxAh4W_AXaBVzaBXsUgXPI",
    authDomain:            "books-2b110.firebaseapp.com",
    databaseURL:           "https://books-2b110-default-rtdb.firebaseio.com",
    projectId:             "books-2b110",
    storageBucket:         "books-2b110.firebasestorage.app",
    messagingSenderId:     "217040805290",
    appId:                 "1:217040805290:web:4dcc37641410bde41d9fd3",
    measurementId:         "G-73WFXL498D"
  };

  const app      = firebase.initializeApp(firebaseConfig);
  window.FB_AUTH = firebase.auth();
  window.FB_DB   = firebase.database();

  console.log("[Bookstore] Firebase OK —", app.name);
})();
