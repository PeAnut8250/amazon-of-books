// =============================================
// store.js — Cart & Order store
// Depends on: firebase.js  (window.FB_DB)
//             auth.js       (reads FB_AUTH.currentUser)
// Exposes:    window.STORE  { cart, add, remove, clear, placeOrder }
// Calls:      window.onCartChange()   — set by app.js
// =============================================

(function () {
  var STORAGE_KEY = "bookstore_cart";
  var cart = [];                          // live array

  /* ---------- persistence ---------- */
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) cart = JSON.parse(raw);
    } catch (e) { /* ignore */ }
  }
  load(); // hydrate on page load

  /* ---------- notify React ---------- */
  function notify() {
    if (typeof window.onCartChange === "function") window.onCartChange();
  }

  /* ---------- public API ---------- */
  window.STORE = {
    get cart() { return cart.slice(); },   // return a copy

    add: function (book) {
      if (cart.find(function (i) { return i.id === book.id; })) return; // already in
      cart.push({ id: book.id, title: book.title, author: book.author, price: book.price, cover: book.cover });
      save();
      notify();
    },

    remove: function (bookId) {
      cart = cart.filter(function (i) { return i.id !== bookId; });
      save();
      notify();
    },

    clear: function () {
      cart = [];
      save();
      notify();
    },

    /* ---------- place order to Firebase ---------- */
    placeOrder: function (address, cardInfo) {
      var user = firebase.auth().currentUser;
      if (!user) return Promise.reject("Not logged in");

      var subtotal = cart.reduce(function (s, i) { return s + i.price; }, 0);
      var delivery = subtotal > 500 ? 0 : 49;

      var order = {
        orderId:   "ORD-" + Date.now(),
        items:     cart.slice(),
        subtotal:  subtotal,
        delivery:  delivery,
        total:     subtotal + delivery,
        address:   address,
        payment:   cardInfo,
        status:    "Confirmed",
        createdAt: new Date().toISOString()
      };

      return window.FB_DB
        .ref("users/" + user.uid + "/orders")
        .push(order)
        .then(function () {
          // wipe cart after successful order
          cart = [];
          save();
          notify();
          return order;
        });
    }
  };
})();
