let allProducts = [];

/* ---------- Cart helpers (same pattern as viewMore.js / cart.js) ---------- */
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

function addToCart(product) {
    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            thumbnail: product.thumbnail,
            price: product.price,
            quantity: 1,
        });
    }

    saveCart(cart);
    updateCartBadge();
}

async function fetchProduct() {
    try {
        let response = await fetch("https://dummyjson.com/products");
        let data = await response.json();
        allProducts = data.products;
        displayProducts(allProducts);
    } catch (err) {
        const container = document.getElementById("root");
        container.innerHTML = `<p class="empty_state">Couldn't load products. Please check your connection and refresh.</p>`;
        console.error("Failed to fetch products:", err);
    }
}

function displayProducts(products) {
    const container = document.getElementById("root");
    container.innerHTML = "";

    if (products.length === 0) {
        container.innerHTML = `<p class="empty_state">No products match your search.</p>`;
        return;
    }

    products.forEach((ele) => {
        container.innerHTML += `
        <div class="card">
            <div class="img_Container">
                <img src="${ele.thumbnail}" alt="${ele.title}" />
            </div>
            <div class="main_container">
                <h2>${ele.title.slice(0, 23).concat("...")}</h2>
                <p><span>Brand:</span> ${ele.brand}</p>
                <p class="price_tag">${(ele.price * 96.54).toFixed()} INR</p>
                <p class="rating_row">${"⭐".repeat(Math.round(ele.rating))}</p>
                <div class="card_actions">
                    <div class="ViewContainer">
                        <a href="./viewMore.html" onclick="getProduct(${ele.id})">View More..</a>
                    </div>
                    <button class="quickAddBtn" data-id="${ele.id}" title="Add to cart">+</button>
                </div>
            </div>
        </div>
        `;
    });
}

fetchProduct();

let see = document.querySelector('[name="SearchProduct"]');
see.addEventListener("input", (eve) => {
    let value = eve.target.value.toLowerCase();
    let filterProduct = allProducts.filter((pro) =>
        pro.title.toLowerCase().includes(value),
    );
    displayProducts(filterProduct);
});

function getProduct(id) {
    localStorage.setItem("id", id);
}

// Event delegation: #root gets re-rendered often, so listen on the
// container itself instead of attaching one listener per button.
document.getElementById("root").addEventListener("click", (e) => {
    const btn = e.target.closest(".quickAddBtn");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const product = allProducts.find((p) => p.id === id);
    if (!product) return;

    addToCart(product);
    btn.textContent = "✓";
    btn.classList.add("added");
    setTimeout(() => {
        btn.textContent = "+";
        btn.classList.remove("added");
    }, 900);
});

updateCartBadge();

/* ---------- Welcome popup ---------- */
const popOverlay = document.getElementById("popUpOverlay");
const btn = document.getElementById("btn");

function closePopup() {
    popOverlay.classList.add("hidden");
    sessionStorage.setItem("qs_popup_shown", "true");
}

// Only show the welcome coupon once per browser session
if (sessionStorage.getItem("qs_popup_shown")) {
    popOverlay.classList.add("hidden");
}

btn.addEventListener("click", closePopup);

// Clicking the dark backdrop (outside the ticket) also closes it
popOverlay.addEventListener("click", (e) => {
    if (e.target === popOverlay) closePopup();
});

// Escape key closes it too
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePopup();
});