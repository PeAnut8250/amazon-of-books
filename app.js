// =============================================
// app.js — React application root
// Loaded AFTER: firebase.js → auth.js →
//               books.js   → store.js
// Uses React + ReactDOM from CDN (no bundler).
// =============================================

(function () {
  const { useState, useEffect, useCallback, useRef } = React;
  const R = React.createElement;                     // shorthand

  /* ============ TOAST ============ */
  function Toast({ msg, show }) {
    return R("div", { className: "toast-wrap" + (show ? " show" : "") },
      R("div", { className: "toast" },
        R("span", { className: "toast-icon" }, "✓"),
        msg
      )
    );
  }

  /* ============ STARS ============ */
  function Stars({ rating }) {
    const full  = Math.floor(rating);
    const half  = rating - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return R("div", { className: "stars" },
      "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty)
    );
  }

  /* ============ BOOK CARD ============ */
  function BookCard({ book, index, onAdd, onBuy }) {
    return R("div", {
      className: "book-card",
      style: { animationDelay: index * 0.07 + "s" }
    },
      // cover
      R("div", { className: "book-cover", style: { background: book.cover } },
        R("span", { className: "cover-icon" }, "📖"),
        R("span", { className: "category-badge" }, book.category)
      ),
      // body
      R("div", { className: "book-body" },
        R("h3", null, book.title),
        R("div", { className: "author" }, book.author),
        R("div", { className: "desc" }, book.description),
        R(Stars, { rating: book.rating }),
        // footer
        R("div", { className: "book-footer" },
          R("span", { className: "price" }, "₹" + book.price),
          R("div", { className: "actions" },
            R("button", { className: "btn-sm btn-outline", onClick: () => onAdd(book) }, "Cart"),
            R("button", { className: "btn-sm btn-primary", onClick: () => onBuy(book) }, "Buy")
          )
        )
      )
    );
  }

  /* ============ CART ITEM ============ */
  function CartItem({ item, onRemove }) {
    return R("div", { className: "cart-item" },
      R("div", { className: "cart-item-color", style: { background: item.cover } }),
      R("div", { className: "cart-item-info" },
        R("h4", null, item.title),
        R("div", { className: "ci-author" }, item.author),
        R("div", { className: "ci-price" }, "₹" + item.price)
      ),
      R("button", { className: "cart-item-remove", onClick: () => onRemove(item.id) }, "✕")
    );
  }

  /* ============ CART DRAWER ============ */
  function CartDrawer({ open, onClose, cart, onCheckout }) {
    const subtotal = cart.reduce((s, i) => s + i.price, 0);
    const delivery = subtotal > 500 ? 0 : 49;
    const total    = subtotal + delivery;

    return R(React.Fragment, null,
      R("div", { className: "drawer-overlay" + (open ? " open" : ""), onClick: onClose }),
      R("div", { className: "cart-drawer" + (open ? " open" : "") },
        R("div", { className: "drawer-head" },
          R("h2", null, "Your Cart"),
          R("button", { onClick: onClose }, "✕")
        ),
        R("div", { className: "drawer-body" },
          cart.length === 0
            ? R("div", { className: "cart-empty" },
                R("div", { className: "empty-icon" }, "🛒"),
                "Your cart is empty"
              )
            : cart.map(item => R(CartItem, { key: item.id, item, onRemove: id => { window.STORE.remove(id); } }))
        ),
        R("div", { className: "drawer-foot" },
          R("div", { className: "cart-total-row" },
            R("span", null, "Subtotal"),
            R("span", null, "₹" + subtotal)
          ),
          R("div", { className: "cart-total-row" },
            R("span", null, "Delivery"),
            R("span", null, delivery === 0 ? "FREE" : "₹" + delivery)
          ),
          R("div", { className: "cart-total-row", style: { borderTop: "1px solid var(--border)", paddingTop: ".5rem", marginTop: ".4rem" } },
            R("span", null, "Total"),
            R("span", { className: "total-val" }, "₹" + total)
          ),
          R("button", {
            className: "btn-full",
            style: { marginTop: ".7rem" },
            disabled: cart.length === 0,
            onClick: onCheckout
          }, "Checkout →")
        )
      )
    );
  }

  /* ============ AUTH MODAL ============ */
  function AuthModal({ open, onClose, user }) {
    const [tab, setTab]       = useState("login");
    const [error, setError]   = useState("");
    const nameRef             = useRef(null);
    const emailRef            = useRef(null);
    const passRef             = useRef(null);

    function reset() { setError(""); }

    function handleSubmit(e) {
      e.preventDefault();
      setError("");
      const email = emailRef.current.value.trim();
      const pass  = passRef.current.value;

      if (tab === "login") {
        window.AUTH.login(email, pass)
          .then(() => { onClose(); })
          .catch(err => setError(friendlyErr(err.code)));
      } else {
        const name = nameRef.current.value.trim();
        if (!name) { setError("Enter your name"); return; }
        window.AUTH.signup(email, pass, name)
          .then(() => { onClose(); })
          .catch(err => setError(friendlyErr(err.code)));
      }
    }

    function friendlyErr(code) {
      const map = {
        "auth/email-already-in-use":  "Email already registered.",
        "auth/invalid-email":         "Invalid email address.",
        "auth/weak-password":         "Password needs 6+ characters.",
        "auth/user-not-found":        "No account with this email.",
        "auth/wrong-password":        "Wrong password.",
        "auth/too-many-requests":     "Too many attempts. Try later."
      };
      return map[code] || "Something went wrong.";
    }

    // --- logged-in profile view ---
    if (user) {
      return R("div", { className: "modal-overlay" + (open ? " open" : "") },
        R("div", { className: "modal" },
          R("button", { className: "modal-close", onClick: onClose }, "✕"),
          R("div", { className: "profile-card" },
            R("div", { className: "avatar" }, "👤"),
            R("h3", null, user.displayName || "User"),
            R("p", null, user.email),
            R("button", { className: "btn-auth", style: { background: "var(--border)", color: "var(--text)" },
              onClick: () => window.AUTH.logout().then(onClose) },
              "Logout"
            )
          )
        )
      );
    }

    // --- login / signup forms ---
    return R("div", { className: "modal-overlay" + (open ? " open" : "") },
      R("div", { className: "modal" },
        R("button", { className: "modal-close", onClick: onClose }, "✕"),
        R("h2", null, tab === "login" ? "Welcome Back" : "Create Account"),

        // tabs
        R("div", { className: "auth-tabs" },
          R("button", { className: tab === "login" ? "active" : "", onClick: () => { setTab("login"); reset(); } }, "Login"),
          R("button", { className: tab === "signup" ? "active" : "", onClick: () => { setTab("signup"); reset(); } }, "Sign Up")
        ),

        // form
        R("form", { onSubmit: handleSubmit },
          tab === "signup" && R("div", { className: "form-group" },
            R("label", null, "Name"),
            R("input", { ref: nameRef, type: "text", placeholder: "Your name" })
          ),
          R("div", { className: "form-group" },
            R("label", null, "Email"),
            R("input", { ref: emailRef, type: "email", placeholder: "you@email.com" })
          ),
          R("div", { className: "form-group" },
            R("label", null, "Password"),
            R("input", { ref: passRef, type: "password", placeholder: "••••••••" })
          ),
          R("button", { type: "submit", className: "btn-auth" },
            tab === "login" ? "Login" : "Create Account"
          )
        ),
        R("div", { className: "auth-error" + (error ? " show" : "") }, error)
      )
    );
  }

  /* ============ PAYMENT MODAL ============ */
  function PaymentModal({ open, onClose, total, onPay }) {
    const nameRef    = useRef(null);
    const addrRef    = useRef(null);
    const cityRef    = useRef(null);
    const cardRef    = useRef(null);
    const expRef     = useRef(null);
    const cvvRef     = useRef(null);
    const [err, setErr] = useState("");

    function handlePay(e) {
      e.preventDefault();
      setErr("");
      const v = [nameRef, addrRef, cityRef, cardRef, expRef, cvvRef];
      if (v.some(r => !r.current.value.trim())) { setErr("Please fill all fields."); return; }
      if (cardRef.current.value.replace(/\s/g,"").length !== 16) { setErr("Card number must be 16 digits."); return; }

      onPay({
        address: { name: nameRef.current.value, address: addrRef.current.value, city: cityRef.current.value },
        card:    { last4: cardRef.current.value.slice(-4) }
      }).then(() => {
        onClose();
      }).catch(() => { setErr("Order failed. Try again."); });
    }

    // format card on input
    function fmtCard(e) {
      let v = e.target.value.replace(/\D/g,"").slice(0,16);
      e.target.value = v.replace(/(.{4})/g,"$1 ").trim();
    }

    return R("div", { className: "modal-overlay" + (open ? " open" : "") },
      R("div", { className: "modal", style: { maxWidth: 440 } },
        R("button", { className: "modal-close", onClick: onClose }, "✕"),
        R("h2", null, "Pay & Confirm"),

        R("form", { onSubmit: handlePay },
          R("div", { className: "form-group" },
            R("label", null, "Full Name"),
            R("input", { ref: nameRef, type: "text", placeholder: "Ravi Kumar" })
          ),
          R("div", { className: "form-group" },
            R("label", null, "Address"),
            R("input", { ref: addrRef, type: "text", placeholder: "123 Main St, Mumbai" })
          ),
          R("div", { className: "form-group" },
            R("label", null, "City / State"),
            R("input", { ref: cityRef, type: "text", placeholder: "Mumbai, MH" })
          ),

          R("div", { style: { marginTop: "1rem", paddingTop: ".8rem", borderTop: "1px solid var(--border)", marginBottom: ".1rem" } },
            R("div", { className: "form-group" },
              R("label", null, "💳  Card Number"),
              R("input", { ref: cardRef, type: "text", placeholder: "1234 5678 9012 3456", onInput: fmtCard, maxLength: 19 })
            ),
            R("div", { className: "pay-row" },
              R("div", { className: "form-group" },
                R("label", null, "Expiry"),
                R("input", { ref: expRef, type: "text", placeholder: "MM/YY", maxLength: 5 })
              ),
              R("div", { className: "form-group" },
                R("label", null, "CVV"),
                R("input", { ref: cvvRef, type: "text", placeholder: "123", maxLength: 3 })
              )
            )
          ),

          R("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: ".8rem", marginBottom: ".2rem" } },
            R("span", { style: { fontWeight: 600, fontSize: ".88rem" } }, "Total"),
            R("span", { style: { color: "var(--accent)", fontWeight: 700, fontSize: "1.15rem" } }, "₹" + total)
          ),
          R("button", { type: "submit", className: "btn-auth" }, "Place Order  →")
        ),
        R("div", { className: "auth-error" + (err ? " show" : "") }, err)
      )
    );
  }

  /* ============ ROOT APP ============ */
  function App() {
    const [dark,        setDark]        = useState(() => localStorage.getItem("theme") === "dark");
    const [user,        setUser]        = useState(null);
    const [cart,        setCart]        = useState(() => window.STORE.cart);
    const [cartOpen,    setCartOpen]    = useState(false);
    const [authOpen,    setAuthOpen]    = useState(false);
    const [payOpen,     setPayOpen]     = useState(false);
    const [toast,       setToast]       = useState({ msg: "", show: false });
    const [activeNav,   setActiveNav]   = useState("shop");
    const toastTimer                    = useRef(null);

    /* ---- theme sync ---- */
    useEffect(() => {
      document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
      localStorage.setItem("theme", dark ? "dark" : "light");
    }, [dark]);

    /* ---- firebase auth observer ---- */
    useEffect(() => {
      window.onAuthChange = (u) => setUser(u);
    }, []);

    /* ---- cart observer ---- */
    useEffect(() => {
      window.onCartChange = () => setCart(window.STORE.cart);
    }, []);

    /* ---- toast helper ---- */
    const showToast = useCallback((msg) => {
      setToast({ msg, show: true });
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast(t => ({ ...t, show: false })), 2200);
    }, []);

    /* ---- handlers ---- */
    function handleAdd(book) {
      window.STORE.add(book);
      showToast(book.title + " added to cart");
    }
    function handleBuy(book) {
      window.STORE.clear();
      window.STORE.add(book);
      if (!user) { setAuthOpen(true); return; }
      setPayOpen(true);
    }
    function handleCheckout() {
      if (!user) { setCartOpen(false); setAuthOpen(true); return; }
      setPayOpen(true);
    }
    function handlePay(info) {
      const subtotal = cart.reduce((s, i) => s + i.price, 0);
      const delivery = subtotal > 500 ? 0 : 49;
      return window.STORE.placeOrder(info.address, info.card).then((order) => {
        showToast("🎉 Order " + order.orderId + " confirmed!");
        setPayOpen(false);
        setCartOpen(false);
      });
    }

    const subtotal = cart.reduce((s, i) => s + i.price, 0);
    const delivery = subtotal > 500 ? 0 : 49;
    const total    = subtotal + delivery;

    /* ---- RENDER ---- */
    return R(React.Fragment, null,

      /* NAVBAR */
      R("nav", { className: "navbar" },
        R("div", { className: "nav-inner" },
          R("div", { className: "nav-logo" }, "Book", R("span", null, "Store")),

          R("div", { className: "nav-links" },
            ["shop","buy","orders"].map(label =>
              R("button", {
                key: label,
                className: label === activeNav ? "active" : "",
                onClick: () => setActiveNav(label)
              }, label.charAt(0).toUpperCase() + label.slice(1))
            )
          ),

          R("div", { className: "nav-right" },
            // dark/light toggle
            R("div", { className: "theme-toggle", onClick: () => setDark(d => !d) },
              R("div", { className: "knob" })
            ),
            // cart
            R("button", { className: "nav-icon-btn", onClick: () => setCartOpen(true) },
              "🛒",
              cart.length > 0 && R("span", { className: "cart-badge" }, cart.length)
            ),
            // user
            R("button", { className: "nav-icon-btn", onClick: () => setAuthOpen(true) },
              user ? "👤" : "🔓"
            )
          )
        )
      ),

      /* HERO */
      R("section", { className: "hero" },
        R("h1", null, "Discover your next", R("em", null, " great read")),
        R("p", null, "Hand-picked titles across fiction, classics, and more. Free delivery on orders over ₹500.")
      ),

      /* BOOKS */
      R("section", { className: "books-section" },
        R("h2", { className: "section-title" }, "📚  All Books"),
        R("div", { className: "book-grid" },
          window.BOOKS.map((book, i) =>
            R(BookCard, { key: book.id, book, index: i, onAdd: handleAdd, onBuy: handleBuy })
          )
        )
      ),

      /* FOOTER */
      R("footer", { className: "footer" }, "© 2025 BookStore — Built with React + Firebase"),

      /* CART DRAWER */
      R(CartDrawer, { open: cartOpen, onClose: () => setCartOpen(false), cart, onCheckout: handleCheckout }),

      /* AUTH MODAL */
      R(AuthModal, { open: authOpen, onClose: () => setAuthOpen(false), user }),

      /* PAYMENT MODAL */
      R(PaymentModal, { open: payOpen, onClose: () => setPayOpen(false), total, onPay: handlePay }),

      /* TOAST */
      R(Toast, { msg: toast.msg, show: toast.show })
    );
  }

  /* ---- mount (React 18 createRoot) ---- */
  ReactDOM.createRoot(document.getElementById("root")).render(R(App));
})();
