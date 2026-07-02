const productsData = [
  {
    id: "holo-mini-pro",
    name: "Holo Mini Pro",
    category: "pro",
    label: "Pro",
    price: 2199,
    img: "images/best.jpg",
    desc: "Premium smartwatch concept with holographic display, GPS, advanced health tracking, and a polished sport band.",
  },
  {
    id: "hm-3d-watch",
    name: "HM 3D Watch",
    category: "fitness",
    label: "Fitness",
    price: 179,
    img: "images/3d.jpg",
    desc: "Lightweight AR watch for active users, designed for workout goals, gaming moments, and daily movement tracking.",
  },
  {
    id: "hm-everyday",
    name: "HM Everyday",
    category: "everyday",
    label: "Everyday",
    price: 129,
    img: "images/model.jpg",
    desc: "Compact AR-ready smartwatch with a holographic display, 48-hour battery life, and simple everyday controls.",
  },
];

const formatPrice = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
});

let cart = [];
let activeFilter = "all";
let activeProduct = null;
let toastTimer = null;

const productGrid = document.getElementById("productGrid");
const cartList = document.getElementById("cartList");
const totalEl = document.getElementById("total");
const cartBadge = document.getElementById("cartBadge");
const countEl = document.getElementById("count");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const modalAdd = document.getElementById("modalAdd");
const toast = document.getElementById("toast");

function getVisibleProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  return productsData.filter((product) => {
    const matchesCategory =
      activeFilter === "all" || product.category === activeFilter;
    const searchableText = `${product.name} ${product.label} ${product.desc}`.toLowerCase();
    const matchesSearch = searchableText.includes(searchTerm);

    return matchesCategory && matchesSearch;
  });
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <img src="${product.img}" alt="${product.name} product image" />
          <div class="product-info">
            <div class="product-top">
              <h3>${product.name}</h3>
              <span class="tag">${product.label}</span>
            </div>
            <p>${product.desc}</p>
            <div class="product-actions">
              <strong class="price">${formatPrice.format(product.price)}</strong>
              <button class="btn ghost" type="button" data-action="view" data-id="${product.id}">
                Details
              </button>
              <button class="btn primary" type="button" data-action="add" data-id="${product.id}">
                Add
              </button>
            </div>
          </div>
        </article>
      `
    )
    .join("");

  countEl.textContent = `${visibleProducts.length} ${
    visibleProducts.length === 1 ? "product" : "products"
  }`;
  emptyState.hidden = visibleProducts.length > 0;
}

function renderCart() {
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartBadge.textContent = itemCount;
  totalEl.textContent = formatPrice.format(total);

  if (!cart.length) {
    cartList.innerHTML = '<div class="cart-empty">Your cart is empty</div>';
    return;
  }

  cartList.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item">
          <div>
            <strong>${item.name}</strong>
            <small>${formatPrice.format(item.price)} each</small>
          </div>
          <div class="quantity" aria-label="Quantity controls for ${item.name}">
            <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Decrease ${item.name} quantity">-</button>
            <span>${item.qty}</span>
            <button type="button" data-action="increase" data-id="${item.id}" aria-label="Increase ${item.name} quantity">+</button>
            <button class="remove-btn" type="button" data-action="remove" data-id="${item.id}" aria-label="Remove ${item.name}">x</button>
          </div>
        </div>
      `
    )
    .join("");
}

function addToCart(productId) {
  const product = productsData.find((item) => item.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  renderCart();
  showToast(`${product.name} added to cart`);
}

function updateCart(productId, action) {
  const existingItem = cart.find((item) => item.id === productId);
  if (!existingItem) return;

  if (action === "increase") {
    existingItem.qty += 1;
  }

  if (action === "decrease") {
    existingItem.qty -= 1;
  }

  if (action === "remove" || existingItem.qty < 1) {
    cart = cart.filter((item) => item.id !== productId);
  }

  renderCart();
}

function openProductModal(productId) {
  const product = productsData.find((item) => item.id === productId);
  if (!product) return;

  activeProduct = product;
  document.getElementById("modalImg").src = product.img;
  document.getElementById("modalImg").alt = `${product.name} product image`;
  document.getElementById("modalCategory").textContent = product.label;
  document.getElementById("modalName").textContent = product.name;
  document.getElementById("modalDesc").textContent = product.desc;
  document.getElementById("modalPrice").textContent = formatPrice.format(product.price);
  modal.hidden = false;
  closeModal.focus();
}

function closeProductModal() {
  modal.hidden = true;
  activeProduct = null;
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;

  if (action === "add") addToCart(id);
  if (action === "view") openProductModal(id);
});

cartList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  updateCart(button.dataset.id, button.dataset.action);
});

searchInput.addEventListener("input", renderProducts);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) =>
      filterButton.classList.toggle("active", filterButton === button)
    );
    renderProducts();
  });
});

closeModal.addEventListener("click", closeProductModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeProductModal();
});

modalAdd.addEventListener("click", () => {
  if (!activeProduct) return;
  addToCart(activeProduct.id);
  closeProductModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.hidden) closeProductModal();
});

document.getElementById("checkout").addEventListener("click", () => {
  if (!cart.length) {
    showToast("Your cart is empty");
    return;
  }

  cart = [];
  renderCart();
  showToast("Checkout simulated. Thank you!");
});

document.getElementById("clearCart").addEventListener("click", () => {
  if (!cart.length) return;
  cart = [];
  renderCart();
  showToast("Cart cleared");
});

renderProducts();
renderCart();
