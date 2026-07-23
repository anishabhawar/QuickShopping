const id = localStorage.getItem("id");
let currentProduct = null; // keeps the fetched product available to the whole script, not just one function

/* ---------- Cart helpers (shared pattern used on every page) ---------- */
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

/* ---------- Wishlist helper (simple local toggle) ---------- */
function getWishlist() {
    return JSON.parse(localStorage.getItem("wishlist") || "[]");
}

function toggleWishlist(product) {
    let wishlist = getWishlist();
    const exists = wishlist.includes(product.id);

    wishlist = exists
        ? wishlist.filter((pid) => pid !== product.id)
        : [...wishlist, product.id];

    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    return !exists; // true if it's now in the wishlist
}

/* ---------- Product ---------- */
async function getProduct() {
    const details = document.getElementById("product");

    if (!id) {
        details.innerHTML = `<p style="padding:60px;text-align:center;color:#6B7385;">
            No product selected. Go back to the shop and pick something.
        </p>`;
        return;
    }

    try {
        const response = await fetch(`https://dummyjson.com/products/${id}`);
        const product = await response.json();
        currentProduct = product;
        displayProduct(product);
        displayReviews(product.reviews);
    } catch (err) {
        details.innerHTML = `<p style="padding:60px;text-align:center;color:#6B7385;">
            Couldn't load this product. Please try again.
        </p>`;
        console.error("Failed to fetch product:", err);
    }
}

function displayProduct(product) {
    const details = document.getElementById("product");
    const inWishlist = getWishlist().includes(product.id);

    details.innerHTML = `
        <div class="box">
            <div class="leftBox">
                <img src="${product.thumbnail}" alt="${product.title}" />
            </div>
            <div class="rightBox">
                <h1>${product.title}</h1>
                <p><span class="productTitle">Brand:</span> ${product.brand}</p>
                <p><span class="productTitle">Category:</span> ${product.category}</p>
                <p class="price_line">${(product.price * 96.54).toFixed()} INR</p>
                <p class="rating_line">${"⭐".repeat(Math.round(product.rating))}</p>
                <p><span class="productTitle">Warranty:</span> ${product.warrantyInformation || "N/A"}</p>
                <p><span class="productTitle">Description:</span> ${product.description}</p>
                <div class="action_row">
                    <button id="addToCartBtn">Add To Cart</button>
                    <button id="wishlistBtn" class="${inWishlist ? "active" : ""}">
                        ${inWishlist ? "💛 In Wishlist" : "🤍 Add To Wishlist"}
                    </button>
                </div>
            </div>
        </div>
    `;

    const cartBtn = document.getElementById("addToCartBtn");
    cartBtn.addEventListener("click", () => {
        addToCart(product);
        cartBtn.textContent = "Added ✓";
        cartBtn.classList.add("added");
        setTimeout(() => {
            cartBtn.textContent = "Add To Cart";
            cartBtn.classList.remove("added");
        }, 1200);
    });

    const wishBtn = document.getElementById("wishlistBtn");
    wishBtn.addEventListener("click", () => {
        const nowActive = toggleWishlist(product);
        wishBtn.textContent = nowActive ? "💛 In Wishlist" : "🤍 Add To Wishlist";
        wishBtn.classList.toggle("active", nowActive);
    });
}

/* ---------- Reviews ---------- */
function displayReviews(reviews) {
    const reviewsBox = document.getElementById("reviews");

    if (!reviews || reviews.length === 0) {
        reviewsBox.innerHTML = `<p class="no_reviews">No reviews yet. Be the first to leave one!</p>`;
        return;
    }

    // Build the whole string first, then set innerHTML once (append bug fixed)
    let html = "";
    reviews.forEach((ele) => {
        html += `
        <div class="review_Card">
            <div class="reviewHead">
                <h3>${ele.reviewerName}</h3>
                <span class="stars">${"⭐".repeat(ele.rating)}</span>
            </div>
            <p>${ele.comment}</p>
        </div>
        `;
    });

    reviewsBox.innerHTML = html;
}

const submitBtn = document.getElementById("submitReviewBtn");
submitBtn.addEventListener("click", () => {
    const input = document.getElementById("newReview");
    const text = input.value.trim();
    if (!text) return;

    const reviewsBox = document.getElementById("reviews");
    // Clear the "no reviews yet" placeholder if it's still showing
    if (reviewsBox.querySelector(".no_reviews")) reviewsBox.innerHTML = "";

    reviewsBox.innerHTML += `
    <div class="review_Card">
        <div class="reviewHead">
            <h3>You</h3>
            <span class="stars">⭐⭐⭐⭐⭐</span>
        </div>
        <p>${text}</p>
    </div>
    `;

    input.value = "";
});

updateCartBadge();
getProduct();