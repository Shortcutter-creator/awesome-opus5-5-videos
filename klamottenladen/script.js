/* =========================================================
   NOVA Studio – Interaktivität
   Produkte · Filter · Suche · Warenkorb · Wunschliste · Quick View
   ========================================================= */

/* ---------- SVG-Illustrationen der Kleidungsstücke ---------- */
const SHAPES = {
  tshirt: (c) => `
    <path fill="${c}" d="M70 38 L52 44 L26 66 L40 88 L58 78 L58 168 L142 168 L142 78 L160 88 L174 66 L148 44 L130 38 Q100 62 70 38 Z"/>
    <path fill="none" stroke="rgba(0,0,0,.15)" stroke-width="2" d="M70 38 Q100 62 130 38"/>`,
  hoodie: (c) => `
    <path fill="${c}" d="M74 44 Q100 18 126 44 L150 52 L174 124 L156 130 L142 92 L142 170 L58 170 L58 92 L44 130 L26 124 L50 52 Z"/>
    <path fill="rgba(0,0,0,.12)" d="M80 46 Q100 70 120 46 Q112 30 100 30 Q88 30 80 46 Z"/>
    <path fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2" d="M72 132 L128 132 L122 152 L78 152 Z M94 62 L92 84 M106 62 L108 84"/>`,
  jacket: (c) => `
    <path fill="${c}" d="M72 36 L100 48 L128 36 L154 48 L176 128 L156 134 L144 94 L144 172 L56 172 L56 94 L44 134 L24 128 L46 48 Z"/>
    <path fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2" d="M100 48 L100 172 M56 100 L144 100 M56 128 L144 128 M56 152 L144 152 M46 76 L154 76"/>
    <path fill="rgba(255,255,255,.12)" d="M72 36 L100 48 L86 64 Z M128 36 L100 48 L114 64 Z"/>`,
  pants: (c) => `
    <path fill="${c}" d="M62 28 L138 28 L148 172 L110 172 L100 78 L90 172 L52 172 Z"/>
    <path fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2" d="M62 40 L138 40 M100 40 L100 78 M70 40 Q78 58 92 52 M130 40 Q122 58 108 52"/>`,
  dress: (c) => `
    <path fill="${c}" d="M80 28 L88 28 Q100 44 112 28 L120 28 L118 62 L134 78 L162 172 L38 172 L66 78 L82 62 Z"/>
    <path fill="none" stroke="rgba(0,0,0,.15)" stroke-width="2" d="M70 80 Q100 92 130 80 M82 120 L74 172 M118 120 L126 172 M100 92 L100 172"/>`,
  cap: (c) => `
    <path fill="${c}" d="M48 118 Q48 58 100 58 Q152 58 152 118 Z"/>
    <path fill="${c}" d="M38 116 L172 116 Q182 136 154 138 L44 136 Q34 130 38 116 Z" opacity=".85"/>
    <path fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2" d="M100 58 L100 116 M74 64 Q70 90 72 116 M126 64 Q130 90 128 116"/>
    <circle cx="100" cy="58" r="5" fill="${c}"/>`,
  bag: (c) => `
    <path fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" d="M72 72 Q72 30 100 30 Q128 30 128 72"/>
    <path fill="${c}" d="M42 70 L158 70 L150 172 L50 172 Z"/>
    <path fill="none" stroke="rgba(255,255,255,.2)" stroke-width="2" d="M56 92 L144 92"/>
    <rect x="88" y="100" width="24" height="10" rx="3" fill="rgba(255,255,255,.35)"/>`,
  sneaker: (c) => `
    <path fill="${c}" d="M24 128 L30 88 Q58 90 78 70 L112 78 Q132 106 164 112 Q182 118 178 136 L24 136 Z"/>
    <path fill="#F5F1EA" d="M20 134 L182 134 Q182 150 166 150 L28 150 Q18 148 20 134 Z"/>
    <path fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round" d="M84 84 L96 92 M90 78 L104 88 M80 92 L90 100"/>
    <path fill="none" stroke="rgba(0,0,0,.15)" stroke-width="2" d="M30 112 Q70 116 112 100"/>`,
};

function garmentSVG(shape, color) {
  const draw = SHAPES[shape] || SHAPES.tshirt;
  return `<svg viewBox="0 0 200 200" role="img" aria-hidden="true">${draw(color)}</svg>`;
}

/* ---------- Produktdaten ---------- */
const PRODUCTS = [
  { id: 1,  name: "Oversized Hoodie",    category: "herren",      shape: "hoodie",  price: 79,  oldPrice: null, rating: 4.9, reviews: 312, bg: "#B8C9A9", colors: ["#2F4A35", "#16151A", "#F5F1EA"], badge: "Bestseller", sizes: ["S","M","L","XL"], desc: "Schwerer 420g-Fleece aus 100 % Bio-Baumwolle mit gebürsteter Innenseite. Lässiger Oversized-Fit mit überschnittenen Schultern." },
  { id: 2,  name: "Wickelkleid Midi",    category: "damen",       shape: "dress",   price: 89,  oldPrice: 119,  rating: 4.8, reviews: 128, bg: "#C9B8F0", colors: ["#5B3FD9", "#16151A", "#FF6B4A"], badge: null, sizes: ["XS","S","M","L"], desc: "Fließendes Midikleid aus TENCEL™ Lyocell. Verstellbarer Wickelverschluss und fließender Fall – vom Büro bis zum Dinner." },
  { id: 3,  name: "Essential Tee",       category: "herren",      shape: "tshirt",  price: 29,  oldPrice: null, rating: 4.7, reviews: 540, bg: "#EBD9BC", colors: ["#F5F1EA", "#16151A", "#FF6B4A", "#A8D4F0"], badge: null, sizes: ["S","M","L","XL","XXL"], desc: "Das perfekte Basic: 220g Single Jersey aus Bio-Baumwolle, vorgewaschen, formstabil. Boxy Fit." },
  { id: 4,  name: "Puffer Jacke",        category: "damen",       shape: "jacket",  price: 149, oldPrice: null, rating: 4.9, reviews: 96,  bg: "#A8D4F0", colors: ["#16151A", "#F5F1EA", "#2F4A35"], badge: "Neu", sizes: ["XS","S","M","L","XL"], desc: "Wattierte Steppjacke mit recycelter Füllung. Wasserabweisend, winddicht und federleicht – wärmt bis -10 °C." },
  { id: 5,  name: "Wide Leg Jeans",      category: "damen",       shape: "pants",   price: 99,  oldPrice: null, rating: 4.6, reviews: 211, bg: "#F5D0C5", colors: ["#3A5A8C", "#16151A", "#D9CFC0"], badge: null, sizes: ["24","26","28","30","32"], desc: "High-Waist-Jeans mit weitem Bein aus recyceltem Denim. Wassersparend gefärbt, 100 % Baumwolle." },
  { id: 6,  name: "Cargo Hose",          category: "herren",      shape: "pants",   price: 69,  oldPrice: 89,   rating: 4.5, reviews: 87,  bg: "#D9CFC0", colors: ["#5A5A3C", "#16151A"], badge: null, sizes: ["S","M","L","XL"], desc: "Relaxed-Fit-Cargohose aus robustem Bio-Canvas mit sechs Taschen und verstellbaren Bündchen." },
  { id: 7,  name: "Canvas Tote Bag",     category: "accessoires", shape: "bag",     price: 35,  oldPrice: null, rating: 4.8, reviews: 402, bg: "#FFC9B5", colors: ["#16151A", "#FF6B4A", "#F5F1EA"], badge: null, sizes: ["One Size"], desc: "Extra große Tasche aus schwerem Bio-Canvas mit Innentasche und Magnetverschluss. Passt ein 16″-Laptop." },
  { id: 8,  name: "Dad Cap",             category: "accessoires", shape: "cap",     price: 25,  oldPrice: null, rating: 4.7, reviews: 158, bg: "#C9B8F0", colors: ["#FF6B4A", "#16151A", "#2F4A35"], badge: "Neu", sizes: ["One Size"], desc: "Ungeformte 6-Panel-Cap aus gewaschener Baumwolle mit gesticktem Logo und verstellbarem Riemen." },
  { id: 9,  name: "Retro Sneaker",       category: "schuhe",      shape: "sneaker", price: 119, oldPrice: null, rating: 4.8, reviews: 264, bg: "#B8C9A9", colors: ["#FF6B4A", "#16151A", "#F5F1EA"], badge: "Bestseller", sizes: ["38","39","40","41","42","43","44"], desc: "Low-Top-Sneaker aus veganem Leder mit Sohle aus Naturkautschuk. Herausnehmbare Kork-Innensohle." },
  { id: 10, name: "Boxy Tee Lilac",      category: "damen",       shape: "tshirt",  price: 32,  oldPrice: 39,   rating: 4.6, reviews: 74,  bg: "#F5F1EA", colors: ["#C9B8F0", "#FF6B4A"], badge: null, sizes: ["XS","S","M","L"], desc: "Cropped Boxy-Shirt in sanftem Lilac. Leicht und luftig, aus GOTS-zertifizierter Baumwolle." },
  { id: 11, name: "Utility Jacke",       category: "herren",      shape: "jacket",  price: 129, oldPrice: 159,  rating: 4.7, reviews: 63,  bg: "#EBD9BC", colors: ["#2F4A35", "#16151A"], badge: null, sizes: ["S","M","L","XL"], desc: "Leichte Workwear-Jacke aus gewachstem Bio-Canvas. Vier Pattentaschen, Cord-Kragen." },
  { id: 12, name: "Chunky Runner",       category: "schuhe",      shape: "sneaker", price: 139, oldPrice: null, rating: 4.5, reviews: 41,  bg: "#A8D4F0", colors: ["#16151A", "#C9B8F0"], badge: "Neu", sizes: ["37","38","39","40","41","42","43"], desc: "Chunky Silhouette mit Mesh-Obermaterial aus recycelten PET-Flaschen. Superleicht und gedämpft." },
];

/* ---------- Farbnamen (für Screenreader & Tooltips) ---------- */
const COLOR_NAMES = {
  "#16151A": "Schwarz", "#F5F1EA": "Creme", "#FF6B4A": "Koralle", "#A8D4F0": "Himmelblau",
  "#2F4A35": "Waldgrün", "#5B3FD9": "Violett", "#C9B8F0": "Flieder", "#3A5A8C": "Indigo",
  "#D9CFC0": "Stein", "#5A5A3C": "Oliv",
};
const colorName = (hex) => COLOR_NAMES[hex] || "Sonderfarbe";

/* ---------- Sterne als SVG ---------- */
const STAR_PATH = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z";
const starIcon = (off = false) => `<svg class="star${off ? " star--off" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`;
const stars = (n, max = 5) => Array.from({ length: max }, (_, i) => starIcon(i >= n)).join("");

/* ---------- Hilfsfunktionen ---------- */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const fmt = (n) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const FREE_SHIPPING = 80;
const SHIPPING_COST = 4.95;
const MAX_QTY = 99;
const badgeText = (n) => (n > 99 ? "99+" : String(n));

const storage = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* z. B. privater Modus */ }
  },
};

/* ---------- Zustand ---------- */
const state = {
  filter: "alle",
  sort: "featured",
  query: "",
  cart: storage.get("nova-cart", []),          // [{ id, size, color, qty }]
  wishlist: storage.get("nova-wishlist", []),  // [id, …]
};

/* =========================================================
   PRODUKTE RENDERN
   ========================================================= */
function getVisibleProducts() {
  let list = PRODUCTS.filter((p) => {
    if (state.filter === "sale") return p.oldPrice;
    if (state.filter !== "alle") return p.category === state.filter;
    return true;
  });

  if (state.query) {
    const q = state.query.toLowerCase();
    list = list.filter((p) => (p.name + " " + p.category + " " + p.desc).toLowerCase().includes(q));
  }

  const sorters = {
    "price-asc":  (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "rating":     (a, b) => b.rating - a.rating,
  };
  if (sorters[state.sort]) list = [...list].sort(sorters[state.sort]);
  return list;
}

function productCard(p, index) {
  const isWished = state.wishlist.includes(p.id);
  const badges = [
    p.oldPrice ? `<span class="tag tag--sale">-${Math.round((1 - p.price / p.oldPrice) * 100)} %</span>` : "",
    p.badge ? `<span class="tag ${p.badge === "Neu" ? "tag--new" : ""}" title="${p.badge}">${p.badge}</span>` : "",
  ].join("");

  return `
    <article class="product" style="animation-delay:${Math.min(index * 35, 240)}ms">
      <div class="product__media" style="--pbg:${p.bg}" data-quickview="${p.id}" tabindex="0" aria-label="${p.name} ansehen">
        <div class="product__badges">${badges}</div>
        <button class="product__wish ${isWished ? "is-active" : ""}" data-wish="${p.id}" aria-label="Zur Wunschliste" aria-pressed="${isWished}">
          <svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.2C1 8.4 3.2 5 6.6 5c2 0 3.4 1.1 4.4 2.5C12 6.1 13.4 5 15.4 5 18.8 5 21 8.4 21.5 11.8 19.5 16.4 12 21 12 21z"/></svg>
        </button>
        <div class="product__art">${garmentSVG(p.shape, p.colors[0])}</div>
        <div class="product__quick">
          ${p.sizes.slice(0, 5).map((s) => s === "One Size"
            ? `<button class="size-btn size-btn--wide" data-add="${p.id}" data-size="${s}" aria-label="${p.name} in den Warenkorb legen">In den Warenkorb</button>`
            : `<button class="size-btn" data-add="${p.id}" data-size="${s}" aria-label="${p.name} in Größe ${s} in den Warenkorb legen">${s}</button>`).join("")}
        </div>
      </div>
      <div class="product__info">
        <div>
          <h3 class="product__name">${p.name}</h3>
          <span class="product__cat">${capitalize(p.category)} · ${starIcon()} ${p.rating.toFixed(1).replace(".", ",")}</span>
        </div>
        <div class="product__price">
          ${p.oldPrice ? `<span class="sale">${fmt(p.price)}</span><s>${fmt(p.oldPrice)}</s>` : fmt(p.price)}
        </div>
      </div>
      <div class="product__colors" aria-label="Farben: ${p.colors.map(colorName).join(", ")}">${p.colors.map((c) => `<span style="background:${c}" title="${colorName(c)}"></span>`).join("")}</div>
    </article>`;
}

function renderProducts() {
  const list = getVisibleProducts();
  $("#productGrid").innerHTML = list.map(productCard).join("");
  $("#emptyState").hidden = list.length > 0;
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* =========================================================
   FILTER, SORTIERUNG, SUCHE
   ========================================================= */
function setFilter(filter) {
  state.filter = filter;
  $$(".chip").forEach((c) => {
    const active = c.dataset.filter === filter;
    c.classList.toggle("is-active", active);
    c.setAttribute("aria-pressed", active);
  });
  renderProducts();
}

$$(".chip").forEach((chip) => chip.addEventListener("click", () => setFilter(chip.dataset.filter)));

$$("[data-filter-link]").forEach((link) =>
  link.addEventListener("click", () => setFilter(link.dataset.filterLink))
);

$("#sortSelect").addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderProducts();
});

let searchTimer;
$("#searchInput").addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.query = e.target.value.trim();
    renderProducts();
    if (state.query) $("#shop").scrollIntoView({ behavior: "smooth" });
  }, 250);
});

$("#searchToggle").addEventListener("click", () => {
  const bar = $("#searchBar");
  bar.hidden = !bar.hidden;
  if (!bar.hidden) $("#searchInput").focus();
});

/* =========================================================
   WARENKORB
   ========================================================= */
function addToCart(id, size, color, qty = 1) {
  const product = PRODUCTS.find((p) => p.id === id);
  color = color || product.colors[0];
  const existing = state.cart.find((i) => i.id === id && i.size === size && i.color === color);
  if (existing) existing.qty = Math.min(existing.qty + qty, MAX_QTY);
  else state.cart.push({ id, size, color, qty });

  saveCart();
  toast(`${product.name} (${size}) liegt im Warenkorb`);
  bump($("#cartCount"));
}

function updateQty(index, delta) {
  state.cart[index].qty = Math.min(state.cart[index].qty + delta, MAX_QTY);
  if (state.cart[index].qty <= 0) state.cart.splice(index, 1);
  saveCart();
}

function saveCart() {
  storage.set("nova-cart", state.cart);
  renderCart();
}

function renderCart() {
  const count = state.cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = state.cart.reduce((sum, i) => sum + PRODUCTS.find((p) => p.id === i.id).price * i.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : SHIPPING_COST;

  // Badge
  const badge = $("#cartCount");
  badge.textContent = badgeText(count);
  badge.classList.toggle("is-visible", count > 0);
  $("#cartCountLabel").textContent = `(${count})`;

  // Artikel
  $("#cartItems").innerHTML = state.cart.map((item, index) => {
    const p = PRODUCTS.find((x) => x.id === item.id);
    return `
      <li class="cart-item">
        <div class="cart-item__img" style="--pbg:${p.bg}">${garmentSVG(p.shape, item.color)}</div>
        <div>
          <h4>${p.name}</h4>
          <small><span class="nowrap">Größe ${item.size}</span> · <span class="color-dot" style="background:${item.color}"></span>${colorName(item.color)}</small>
          <div class="qty">
            <button data-qty="${index}" data-delta="-1" aria-label="Menge verringern">−</button>
            <span>${item.qty}</span>
            <button data-qty="${index}" data-delta="1" aria-label="Menge erhöhen" ${item.qty >= MAX_QTY ? "disabled" : ""}>+</button>
          </div>
        </div>
        <div class="cart-item__right">
          <strong>${fmt(p.price * item.qty)}</strong>
          <button class="cart-item__remove" data-remove="${index}">Entfernen</button>
        </div>
      </li>`;
  }).join("");

  // Leer / Gefüllt
  const empty = state.cart.length === 0;
  $("#cartEmpty").hidden = !empty;
  $("#cartEmpty").style.display = empty ? "" : "none";
  $("#cartFoot").style.display = empty ? "none" : "";
  $("#cartItems").style.display = empty ? "none" : "";

  // Summen
  $("#cartSubtotal").textContent = fmt(subtotal);
  $("#cartShipping").textContent = shipping === 0 ? "Kostenlos" : fmt(shipping);
  $("#cartTotal").textContent = fmt(subtotal + shipping);

  // Versandfortschritt
  const remaining = Math.max(FREE_SHIPPING - subtotal, 0);
  $("#shippingText").innerHTML = remaining > 0
    ? `Noch <strong>${fmt(remaining)}</strong> bis zum kostenlosen Versand`
    : `Du erhältst <strong>kostenlosen Versand</strong>.`;
  $("#shippingBar").style.width = `${Math.min((subtotal / FREE_SHIPPING) * 100, 100)}%`;
}

function openCart() {
  $("#cartDrawer").classList.add("is-open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  $("#overlay").classList.add("is-open");
  document.body.classList.add("no-scroll");
  $("#cartClose").focus();
}

function closeCart() {
  $("#cartDrawer").classList.remove("is-open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  $("#overlay").classList.remove("is-open");
  document.body.classList.remove("no-scroll");
}

$("#cartBtn").addEventListener("click", openCart);

/* Warenkorb nach rechts wegwischen: Distanz ODER schnelles Schnippen schließt */
(function swipeToClose() {
  const drawer = $("#cartDrawer");
  let startX = 0, startY = 0, startT = 0, dx = 0, tracking = false, decided = false;

  drawer.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" || tracking) return; // nur Touch/Stift, ein Finger
    tracking = true; decided = false; dx = 0;
    startX = e.clientX; startY = e.clientY; startT = performance.now();
  });

  drawer.addEventListener("pointermove", (e) => {
    if (!tracking) return;
    const mx = e.clientX - startX, my = e.clientY - startY;
    if (!decided) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
      decided = true;
      if (Math.abs(my) > Math.abs(mx)) { tracking = false; return; } // vertikal = scrollen
      drawer.setPointerCapture(e.pointerId);
      drawer.classList.add("is-dragging");
    }
    // nach links gedämpft (Widerstand), nach rechts 1:1
    dx = mx > 0 ? mx : mx * 0.15;
    drawer.style.transform = `translateX(${dx}px)`;
  });

  const end = () => {
    if (!tracking) return;
    tracking = false;
    drawer.classList.remove("is-dragging");
    drawer.style.transform = "";
    const velocity = dx / Math.max(performance.now() - startT, 1);
    if (decided && (dx > drawer.offsetWidth * 0.35 || (dx > 24 && velocity > 0.11))) closeCart();
  };
  drawer.addEventListener("pointerup", end);
  drawer.addEventListener("pointercancel", end);
})();
$("#cartClose").addEventListener("click", closeCart);
$("#overlay").addEventListener("click", closeCart);
$("#cartShopLink").addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

$("#cartItems").addEventListener("click", (e) => {
  const qtyBtn = e.target.closest("[data-qty]");
  const removeBtn = e.target.closest("[data-remove]");
  if (qtyBtn) updateQty(+qtyBtn.dataset.qty, +qtyBtn.dataset.delta);
  if (removeBtn) { state.cart.splice(+removeBtn.dataset.remove, 1); saveCart(); }
});

$("#checkoutBtn").addEventListener("click", () => {
  toast("Weiterleitung zur sicheren Kasse … (Demo)");
});

/* =========================================================
   WUNSCHLISTE
   ========================================================= */
function toggleWish(id) {
  const i = state.wishlist.indexOf(id);
  const product = PRODUCTS.find((p) => p.id === id);
  if (i > -1) {
    state.wishlist.splice(i, 1);
    toast(`${product.name} von der Wunschliste entfernt`);
  } else {
    state.wishlist.push(id);
    toast(`${product.name} steht auf deiner Wunschliste`);
    bump($("#wishCount"));
  }
  storage.set("nova-wishlist", state.wishlist);
  renderWishCount();
  const active = state.wishlist.includes(id);
  $$(`[data-wish="${id}"]`).forEach((btn) => {
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active);
  });
}

function renderWishCount() {
  const badge = $("#wishCount");
  badge.textContent = badgeText(state.wishlist.length);
  badge.classList.toggle("is-visible", state.wishlist.length > 0);
}

$("#wishlistBtn").addEventListener("click", () => {
  if (!state.wishlist.length) return toast("Deine Wunschliste ist noch leer");
  const names = state.wishlist.map((id) => PRODUCTS.find((p) => p.id === id).name).join(", ");
  toast(`Wunschliste: ${names}`);
});

/* =========================================================
   PRODUKT-GRID: Event-Delegation
   ========================================================= */
$("#productGrid").addEventListener("click", (e) => {
  const wish = e.target.closest("[data-wish]");
  const add = e.target.closest("[data-add]");
  const media = e.target.closest("[data-quickview]");

  if (wish) { e.stopPropagation(); return toggleWish(+wish.dataset.wish); }
  if (add)  { e.stopPropagation(); return addToCart(+add.dataset.add, add.dataset.size); }
  if (media) openQuickView(+media.dataset.quickview);
});

$("#productGrid").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches("[data-quickview]")) openQuickView(+e.target.dataset.quickview);
});

/* =========================================================
   QUICK VIEW
   ========================================================= */
const qv = { product: null, size: null, color: null };

function openQuickView(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  qv.product = p;
  qv.size = p.sizes.length === 1 ? p.sizes[0] : null;
  qv.color = p.colors[0];

  $("#qvImg").style.setProperty("--pbg", p.bg);
  $("#qvImg").innerHTML = garmentSVG(p.shape, qv.color);
  $("#qvCat").textContent = `${capitalize(p.category)} · ${p.colors.length} Farben · ${p.sizes.length > 1 ? p.sizes.length + " Größen" : "Einheitsgröße"}`;
  $("#qvTitle").textContent = p.name;
  $("#qvRating").innerHTML = `<span class="stars" role="img" aria-label="${p.rating.toFixed(1).replace(".", ",")} von 5 Sternen">${stars(Math.round(p.rating))}</span><span>${p.rating.toFixed(1).replace(".", ",")} (${p.reviews} Bewertungen)</span>`;
  $("#qvPrice").innerHTML = p.oldPrice ? `${fmt(p.price)}<s>${fmt(p.oldPrice)}</s>` : fmt(p.price);
  $("#qvDesc").textContent = p.desc;

  $("#qvColors").innerHTML = p.colors.map((c, i) =>
    `<button class="swatch ${i === 0 ? "is-active" : ""}" style="background:${c}" data-color="${c}" aria-label="Farbe ${colorName(c)}" title="${colorName(c)}"></button>`
  ).join("");

  $("#qvSizes").innerHTML = p.sizes.map((s) =>
    `<button class="size ${qv.size === s ? "is-active" : ""}" data-size="${s}">${s}</button>`
  ).join("");

  $("#quickView").showModal();
}

$("#qvColors").addEventListener("click", (e) => {
  const sw = e.target.closest("[data-color]");
  if (!sw) return;
  qv.color = sw.dataset.color;
  $$(".swatch", $("#qvColors")).forEach((s) => s.classList.toggle("is-active", s === sw));
  $("#qvImg").innerHTML = garmentSVG(qv.product.shape, qv.color);
});

$("#qvSizes").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-size]");
  if (!btn) return;
  qv.size = btn.dataset.size;
  $$(".size", $("#qvSizes")).forEach((s) => s.classList.toggle("is-active", s === btn));
});

$("#qvAdd").addEventListener("click", () => {
  if (!qv.size) {
    toast("Bitte wähle zuerst eine Größe");
    $("#qvSizes").animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 300 });
    return;
  }
  addToCart(qv.product.id, qv.size, qv.color);
  $("#quickView").close();
});

$("#qvClose").addEventListener("click", () => $("#quickView").close());
$("#quickView").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

/* =========================================================
   HEADER, MOBILE NAV, THEME
   ========================================================= */
const header = $("#header");
window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", window.scrollY > 10), { passive: true });

const menuToggle = $("#menuToggle");
const mobileNav = $("#mobileNav");
menuToggle.addEventListener("click", () => {
  const open = mobileNav.hidden;
  mobileNav.hidden = !open;
  menuToggle.setAttribute("aria-expanded", open);
});
$$("a", mobileNav).forEach((a) => a.addEventListener("click", () => {
  mobileNav.hidden = true;
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Farbmodus: gespeicherte Wahl > Systemeinstellung
const root = document.documentElement;
const savedTheme = storage.get("nova-theme", null);
if (savedTheme) root.dataset.theme = savedTheme;
else if (matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";

$("#themeToggle").addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  storage.set("nova-theme", next);
});

/* =========================================================
   NEWSLETTER
   ========================================================= */
$("#newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#email");
  const msg = $("#formMsg");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());

  msg.classList.toggle("error", !valid);
  if (!valid) {
    msg.textContent = "Bitte gib eine gültige E-Mail-Adresse ein.";
    input.focus();
    return;
  }
  msg.textContent = "Danke! Dein Code für 15 % ist unterwegs: NOVA15";
  input.value = "";
});

/* =========================================================
   TOAST & BUMP
   ========================================================= */
let toastTimer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
}

function bump(el) {
  el.classList.remove("bump");
  void el.offsetWidth; // Reflow, damit Animation neu startet
  el.classList.add("bump");
}

/* =========================================================
   INITIALISIERUNG
   ========================================================= */
function init() {
  // Statische Illustrationen (Hero, Kategorien, Lookbook) befüllen
  $$("[data-shape]").forEach((el) => { el.innerHTML = garmentSVG(el.dataset.shape, el.dataset.color); });

  renderProducts();
  renderCart();
  renderWishCount();

  $$("[data-stars]").forEach((el) => { el.innerHTML = stars(+el.dataset.stars); });
  $("#year").textContent = new Date().getFullYear();
}

init();
