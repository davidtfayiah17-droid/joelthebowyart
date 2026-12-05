const cart = [];
const WHATSAPP_NUMBER = "231776092407";
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function safeText(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  $("#cart-count").textContent = count;
  $("#cart-count-side").textContent = count;
  $("#cart-total").textContent = `$${total.toFixed(2)}`;
  $("#cart-items").innerHTML = cart.length ? cart.map((item, index) => `
    <div class="cart-item">
      <img class="cart-thumb" src="${safeText(item.image)}" alt="${safeText(item.name)}">
      <div class="cart-item-main">
        <p class="cart-item-name">${safeText(item.name)}</p>
        <div class="cart-item-detail">${item.size ? `Size: ${safeText(item.size)} | ` : ""}${item.color ? `Color: ${safeText(item.color)}` : ""}</div>
        <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
      </div>
      <div class="cart-item-side">
        <button class="remove-item" data-remove="${index}" aria-label="Remove item">×</button>
        <div class="cart-qty"><button data-change="${index}" data-step="-1">−</button><span>${item.quantity}</span><button data-change="${index}" data-step="1">+</button></div>
      </div>
    </div>`).join("") : '<p class="empty-cart">Your cart is empty.</p>';
}
function addProduct(button) {
  const card = button.closest(".product-card");
  const size = card.querySelector(".size-select")?.value || "";
  const color = card.querySelector(".swatch.selected")?.dataset.color || "";
  const name = button.dataset.name;
  const price = Number(button.dataset.price);
  const quantity = Math.max(1, Number(card.querySelector(".qty-input").value) || 1);
  const image = card.querySelector(".product-image").getAttribute("src");
  const existing = cart.find(item => item.name === name && item.size === size && item.color === color);
  if (existing) existing.quantity += quantity;
  else cart.push({ name, price, quantity, size, color, image });
  renderCart();
}
$$(".add-btn").forEach(button => button.addEventListener("click", () => addProduct(button)));
$$(".quantity-control").forEach(control => {
  const input = control.querySelector(".qty-input");
  control.querySelector(".qty-minus").addEventListener("click", () => input.value = Math.max(1, (Number(input.value) || 1) - 1));
  control.querySelector(".qty-plus").addEventListener("click", () => input.value = Math.max(1, (Number(input.value) || 1) + 1));
});
$$(".variant-line").forEach(line => line.querySelectorAll(".swatch").forEach(button => button.addEventListener("click", () => {
  line.querySelectorAll(".swatch").forEach(swatch => swatch.classList.remove("selected"));
  button.classList.add("selected");
})));
$("#cart-items").addEventListener("click", event => {
  const remove = event.target.closest("[data-remove]");
  if (remove) { cart.splice(Number(remove.dataset.remove), 1); renderCart(); return; }
  const change = event.target.closest("[data-change]");
  if (change) {
    const index = Number(change.dataset.change);
    cart[index].quantity += Number(change.dataset.step);
    if (cart[index].quantity < 1) cart.splice(index, 1);
    renderCart();
  }
});
function filterProducts() {
  const category = $(".filter.active")?.dataset.filter || "All";
  const query = $("#product-search").value.trim().toLowerCase();
  $$(".product-card").forEach(card => {
    card.hidden = !((category === "All" || card.dataset.category === category) && (!query || card.dataset.name.toLowerCase().includes(query)));
  });
}
$$(".filter").forEach(button => button.addEventListener("click", () => {
  $$(".filter").forEach(item => item.classList.toggle("active", item === button));
  filterProducts();
}));
$("#search-toggle").addEventListener("click", () => {
  const row = $("#search-row");
  row.hidden = !row.hidden;
  if (!row.hidden) $("#product-search").focus();
});
$("#product-search").addEventListener("input", filterProducts);
$("#clear-cart").addEventListener("click", () => { cart.length = 0; renderCart(); });

function sendOrder(extraDetails = "") {
  if (!cart.length) { alert("Your cart is empty. Please add a product first."); return; }
  const lines = cart.map(item => `${item.name}${item.size ? ` (Size: ${item.size})` : ""}${item.color ? ` (Color: ${item.color})` : ""} x ${item.quantity} — $${(item.price * item.quantity).toFixed(2)}`);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const message = `Hello Joel The Bowy Arts! I would like to place this order:\n\n${lines.join("\n")}\n\nSubtotal: $${total.toFixed(2)}${extraDetails ? `\n\nCustomer details:\n${extraDetails}` : ""}\n\nPlease confirm availability.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
}
$("#whatsapp-checkout").addEventListener("click", () => sendOrder());
$("#order-form-toggle").addEventListener("click", () => { $("#order-form").hidden = !$("#order-form").hidden; });
$("#order-form").addEventListener("submit", event => {
  event.preventDefault();
  sendOrder(`Name: ${$("#customer-name").value}\nPhone: ${$("#customer-phone").value}\nDelivery/pickup: ${$("#customer-address").value}`);
});
$("#year").textContent = new Date().getFullYear();
renderCart();