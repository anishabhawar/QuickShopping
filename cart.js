function getCart() {
    return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartBadge() {
    const badge = document.getElementById("cartBadge");
    if (!badge) return;
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = count;
}

function renderCart() {
    const cart = getCart();
    const itemsBox = document.getElementById("cartItems");
    const summaryBox = document.getElementById("cartSummary");

    if (cart.length === 0) {
        itemsBox.innerHTML = `
            <div class="empty_cart">
                <p>Your cart is empty.</p>
                <a href="./home.html">Start shopping</a>
            </div>
        `;
        summaryBox.innerHTML = "";
        return;
    }

    let total = 0;
    itemsBox.innerHTML = cart.map((item) => {
        const inr = Math.round(item.price * 96.54);
        const rowTotal = inr * item.quantity;
        total += rowTotal;

        return `
        <div class="cart_row" data-id="${item.id}">
            <img src="${item.thumbnail}" alt="${item.title}" />
            <div class="cart_row_info">
                <h3>${item.title}</h3>
                <p class="unit_price">${inr} INR each</p>
                <button class="remove_btn" data-action="remove" data-id="${item.id}">Remove</button>
            </div>
            <div class="qty_controls">
                <button data-action="decrease" data-id="${item.id}">-</button>
                <span>${item.quantity}</span>
                <button data-action="increase" data-id="${item.id}">+</button>
            </div>
            <div class="row_total">${rowTotal} INR</div>
        </div>
        `;
    }).join("");

    summaryBox.innerHTML = `
        <div>
            <div class="total_label">Total</div>
            <div class="total_amount">${total} INR</div>
        </div>
        <button id="checkoutBtn">Checkout</button>
    `;
}

document.getElementById("cartItems").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    let cart = getCart();
    const item = cart.find((p) => p.id === id);
    if (!item) return;

    if (btn.dataset.action === "increase") {
        item.quantity += 1;
    } else if (btn.dataset.action === "decrease") {
        item.quantity -= 1;
        if (item.quantity <= 0) cart = cart.filter((p) => p.id !== id);
    } else if (btn.dataset.action === "remove") {
        cart = cart.filter((p) => p.id !== id);
    }

    saveCart(cart);
    renderCart();
    updateCartBadge();
});

document.addEventListener("click", (e) => {
    if (e.target.id === "checkoutBtn") {
        alert("Checkout isn't wired up to a payment provider yet — this is a demo cart.");
    }
});

updateCartBadge();
renderCart();