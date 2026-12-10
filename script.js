// ==========================================================================
// KopiKita — Kopitiam Order & Bill (Beginner-Friendly JavaScript)
// ==========================================================================

// 1. Pre-registered user account (so you can log in right away)
const REGISTERED_USER = {
  username: "Xavier",
  password: "1234",
  displayName: "Xavier Cortez"
};

// 2. Kopitiam Menu Data
// Tip: Put your own photos in an "images/" folder and set the path in `image` (e.g. "images/kopi.jpg").
// If `image` is empty or the file is missing, it falls back to the emoji.
const MENU_ITEMS = [
  {
    id: 1,
    name: "Café Solo",
    category: "Drinks",
    price: 1.80,
    image: "https://static.vecteezy.com/system/resources/thumbnails/044/788/015/small_2x/a-cup-of-coffee-on-on-transparent-background-free-png.png",
    emoji: "☕",
    theme: "theme-gold"
  },
  {
    id: 2,
    name: "Té Estirado",
    category: "Drinks",
    price: 2.20,
    image: "https://png.pngtree.com/png-clipart/20250607/original/pngtree-aromatic-teh-tarik-in-glass-mug-with-spoon-png-image_21134441.png",
    emoji: "🧋",
    theme: "theme-blue"
  },
  {
    id: 3,
    name: "Tostada con Mantequilla y Kaya",
    category: "Toast",
    price: 2.80,
    image: "https://static.vecteezy.com/system/resources/thumbnails/069/882/161/small_2x/modern-multigrain-kaya-toast-healthy-toast-isolated-on-transparent-background-png.png",
    emoji: "🍞",
    theme: "theme-lavender"
  },
  {
    id: 4,
    name: "Huevos Pasados ​​por Agua",
    category: "Toast",
    price: 2.40,
    image: "https://static.vecteezy.com/system/resources/thumbnails/058/269/209/small/delicious-soft-boiled-eggs-with-soy-sauce-glaze-in-white-bowl-free-png.png",
    emoji: "🥚",
    theme: "theme-coral"
  },
  {
    id: 5,
    name: "Arroz con Leche de Coco",
    category: "Mains",
    price: 5.50,
    image: "https://png.pngtree.com/png-clipart/20240608/original/pngtree-nasi-lemak-spices-white-popular-photo-png-image_15282367.png",
    emoji: "🍛",
    theme: "theme-gold"
  },
  {
    id: 6,
    name: "Fideos Fritos",
    category: "Mains",
    price: 5.00,
    image: "https://png.pngtree.com/png-clipart/20240306/original/pngtree-stir-fried-noodles-isolated-png-image_14526890.png",
    emoji: "🍜",
    theme: "theme-blue"
  }
];

// 3. App State (loaded from localStorage so data stays after refresh)
let currentCategory = "All";
let selectedItemId = MENU_ITEMS[0].id;
let order = JSON.parse(localStorage.getItem("kopikita_order")) || [];
let isLoggedIn = localStorage.getItem("kopikita_logged_in") === "true";

// 4. Grab HTML elements we need
const loginScreen = document.getElementById("login-screen");
const appScreen = document.getElementById("app-screen");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");

const menuCarousel = document.getElementById("menu-carousel");
const carouselDots = document.getElementById("carousel-dots");
const itemCountEl = document.getElementById("item-count");
const selectedNameEl = document.getElementById("selected-name");
const addSelectedBtn = document.getElementById("add-selected-btn");
const appToast = document.getElementById("app-toast");

const orderListEl = document.getElementById("order-list");
const emptyOrderEl = document.getElementById("empty-order");
const billSummaryEl = document.getElementById("bill-summary");
const subtotalEl = document.getElementById("subtotal-amount");
const serviceEl = document.getElementById("service-amount");
const totalEl = document.getElementById("total-amount");
const cartBadgeEl = document.getElementById("cart-badge");

// ==========================================================================
// 5. Login & Logout Functions
// ==========================================================================

function showScreen(loggedIn) {
  if (loggedIn) {
    loginScreen.hidden = true;
    appScreen.hidden = false;
    renderMenu();
    renderOrder();
  } else {
    loginScreen.hidden = false;
    appScreen.hidden = true;
  }
}

loginForm.addEventListener("submit", function (event) {
  event.preventDefault(); // Stop page from refreshing

  const usernameInput = document.getElementById("username").value.trim();
  const passwordInput = document.getElementById("password").value.trim();

  // Friendly error if fields are empty
  if (usernameInput === "" || passwordInput === "") {
    loginError.textContent = "Por favor, introduce tanto tu nombre de Usuario como tu Contraseña.";
    loginError.hidden = false;
    return;
  }

  // Check against our pre-registered user (case-insensitive username)
  if (
    usernameInput.toLowerCase() === REGISTERED_USER.username.toLowerCase() &&
    passwordInput === REGISTERED_USER.password
  ) {
    loginError.hidden = true;
    isLoggedIn = true;
    localStorage.setItem("kopikita_logged_in", "true");
    showScreen(true);
  } else {
    loginError.textContent = "Nombre de Usuario o Contraseña incorrectos. Try Xavier / 1234.";
    loginError.hidden = false;
  }
});

document.getElementById("logout-btn").addEventListener("click", function () {
  isLoggedIn = false;
  localStorage.removeItem("kopikita_logged_in");
  showScreen(false);
});

// ==========================================================================
// 6. Menu & Horizontal Card Selection
// ==========================================================================

function getFilteredMenu() {
  if (currentCategory === "All") {
    return MENU_ITEMS;
  }
  return MENU_ITEMS.filter(function (item) {
    return item.category === currentCategory;
  });
}

function renderMenu() {
  const items = getFilteredMenu();
  itemCountEl.textContent = items.length + " items";

  // Make sure selectedItemId is in the current list
  const stillExists = items.some(function (item) {
    return item.id === selectedItemId;
  });
  if (!stillExists && items.length > 0) {
    selectedItemId = items[0].id;
  }

  menuCarousel.innerHTML = "";
  carouselDots.innerHTML = "";

  items.forEach(function (item) {
    // Create the card element
    const card = document.createElement("div");
    card.className = "menu-card " + item.theme;
    if (item.id === selectedItemId) {
      card.classList.add("selected"); // Expands card outwards
    }

    // Show custom image if provided, otherwise fall back to emoji
    const mediaHtml = item.image
      ? '<img class="card-img" src="' +
        item.image +
        '" alt="' +
        item.name +
        '" onerror="this.outerHTML=\'' +
        item.emoji +
        '\'" />'
      : item.emoji;

    card.innerHTML =
      '<div class="fav-badge">♥</div>' +
      '<div class="card-emoji">' + mediaHtml + "</div>" +
      '<div class="card-price">$' + item.price.toFixed(2) + "</div>" +
      '<div class="card-title">' + item.name + "</div>";

    // When user clicks a card, select it and expand it
    card.addEventListener("click", function () {
      selectedItemId = item.id;
      renderMenu();
    });

    menuCarousel.appendChild(card);

    // Create pagination dot
    const dot = document.createElement("span");
    dot.className = "dot" + (item.id === selectedItemId ? " active" : "");
    carouselDots.appendChild(dot);
  });

  // Update the "Selected" bar below the cards
  const selectedItem = MENU_ITEMS.find(function (item) {
    return item.id === selectedItemId;
  });
  if (selectedItem) {
    selectedNameEl.textContent =
      selectedItem.name + " ($" + selectedItem.price.toFixed(2) + ")";
  }
}

// Category pill clicks
document.querySelectorAll(".pill").forEach(function (pill) {
  pill.addEventListener("click", function () {
    document.querySelectorAll(".pill").forEach(function (p) {
      p.classList.remove("active");
    });
    pill.classList.add("active");
    currentCategory = pill.dataset.category;
    renderMenu();
  });
});

// ==========================================================================
// 7. Order, Quantity & Bill Calculation (with 10% Service Charge)
// ==========================================================================

function saveOrder() {
  localStorage.setItem("kopikita_order", JSON.stringify(order));
}

function showToast(message) {
  appToast.textContent = message;
  appToast.hidden = false;
  setTimeout(function () {
    appToast.hidden = true;
  }, 2000);
}

function addToOrder(itemId) {
  const menuItem = MENU_ITEMS.find(function (item) {
    return item.id === itemId;
  });
  if (!menuItem) return;

  // Check if item is already in the order
  const existing = order.find(function (entry) {
    return entry.id === itemId;
  });

  if (existing) {
    existing.qty += 1;
  } else {
    order.push({
      id: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      emoji: menuItem.emoji,
      qty: 1
    });
  }

  saveOrder();
  renderOrder();
  showToast("¡Añadido " + menuItem.name + " a tu pedido!");
}

addSelectedBtn.addEventListener("click", function () {
  addToOrder(selectedItemId);
});

function changeQuantity(itemId, delta) {
  const entry = order.find(function (item) {
    return item.id === itemId;
  });
  if (!entry) return;

  entry.qty += delta;

  // Remove item if quantity reaches 0
  if (entry.qty <= 0) {
    order = order.filter(function (item) {
      return item.id !== itemId;
    });
  }

  saveOrder();
  renderOrder();
}

function renderOrder() {
  orderListEl.innerHTML = "";

  // Update floating cart badge count
  const totalQty = order.reduce(function (sum, item) {
    return sum + item.qty;
  }, 0);

  if (totalQty > 0) {
    cartBadgeEl.textContent = totalQty;
    cartBadgeEl.hidden = false;
  } else {
    cartBadgeEl.hidden = true;
  }

  // Show empty state if no items
  if (order.length === 0) {
    emptyOrderEl.hidden = false;
    billSummaryEl.hidden = true;
    return;
  }

  emptyOrderEl.hidden = true;
  billSummaryEl.hidden = false;

  let subtotal = 0;

  order.forEach(function (item) {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;

    const row = document.createElement("div");
    row.className = "order-item";
    row.innerHTML =
      '<div class="order-info">' +
        '<span class="order-emoji">' + item.emoji + "</span>" +
        "<div>" +
          "<h4>" + item.name + "</h4>" +
          "<p>$" + item.price.toFixed(2) + " cada</p>" +
        "</div>" +
      "</div>" +
      '<div class="qty-controls">' +
        '<button class="qty-minus" aria-label="Decrease quantity">-</button>' +
        "<span>" + item.qty + "</span>" +
        '<button class="qty-plus" aria-label="Increase quantity">+</button>' +
      "</div>";

    row.querySelector(".qty-minus").addEventListener("click", function () {
      changeQuantity(item.id, -1);
    });
    row.querySelector(".qty-plus").addEventListener("click", function () {
      changeQuantity(item.id, 1);
    });

    orderListEl.appendChild(row);
  });

  // Calculate 10% service charge and final total
  const serviceCharge = subtotal * 0.1;
  const total = subtotal + serviceCharge;

  subtotalEl.textContent = "$" + subtotal.toFixed(2);
  serviceEl.textContent = "$" + serviceCharge.toFixed(2);
  totalEl.textContent = "$" + total.toFixed(2);
}

// Clear Order button
document.getElementById("clear-order-btn").addEventListener("click", function () {
  order = [];
  saveOrder();
  renderOrder();
});

// Place Order button
document.getElementById("place-order-btn").addEventListener("click", function () {
  if (order.length === 0) return;
  alert("¡Pedido realizado! Gracias por comprar en Cafetería.");
  order = [];
  saveOrder();
  renderOrder();
  switchView("home-view");
});

// ==========================================================================
// 8. Bottom Navigation Switching
// ==========================================================================

function switchView(viewId) {
  document.getElementById("home-view").hidden = viewId !== "home-view";
  document.getElementById("order-view").hidden = viewId !== "order-view";
  document.getElementById("profile-view").hidden = viewId !== "profile-view";

  document.querySelectorAll(".nav-item").forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.view === viewId);
  });
}

document.querySelectorAll("[data-view]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    switchView(btn.dataset.view);
  });
});

document.getElementById("profile-btn").addEventListener("click", function () {
  switchView("profile-view");
});

document.getElementById("go-menu-btn").addEventListener("click", function () {
  switchView("home-view");
});

// ==========================================================================
// 9. Start the App
// ==========================================================================
showScreen(isLoggedIn);
