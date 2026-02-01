// =============================================
// auth.js — Authentication helpers
// Depends on: firebase.js (window.FB_AUTH)
// Exposes:    window.AUTH  { login, signup, logout }
// Calls:      window.onAuthChange(user|null)  — set by app.js
// =============================================

(function () {
  const auth = window.FB_AUTH;

  /* ---------- public API ---------- */
  window.AUTH = {
    login: function (email, password) {
      return auth.signInWithEmailAndPassword(email, password);
    },
    signup: function (email, password, name) {
      return auth
        .createUserWithEmailAndPassword(email, password)
        .then(function (cred) {
          // save display name
          return cred.user.updateProfile({ displayName: name }).then(function () {
            // persist profile in Realtime DB
            return window.FB_DB
              .ref("users/" + cred.user.uid)
              .set({
                name:      name,
                email:     email,
                createdAt: new Date().toISOString()
              });
          });
        });
    },
    logout: function () {
      return auth.signOut();
    }
  };

  /* ---------- live observer ---------- */
  auth.onAuthStateChanged(function (user) {
    if (typeof window.onAuthChange === "function") {
      window.onAuthChange(user);
    }
  });
})();
