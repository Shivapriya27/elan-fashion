
// Product variant data

const products = {
    beige: {
        name: "Sand Beige",
        image: "images/tshirt-beige.jpg",
        stock: { XS: 0, S: 5, M: 8, L: 0, XL: 3 }
    },

    black: {
        name: "Classic Black",
        image: "images/tshirt-black.jpg",
        stock: { XS: 3, S: 6, M: 5, L: 4, XL: 0 }
    },

    white: {
        name: "Cloud White",
        image: "images/tshirt-white.jpg",
        stock: { XS: 4, S: 0, M: 7, L: 5, XL: 2 }
    },

    olive: {
        name: "Muted Olive",
        image: "images/tshirt-olive.jpg",
        stock: { XS: 3, S: 5, M: 0, L: 4, XL: 0 }
    }
};

const sizes = ["XS", "S", "M", "L", "XL"];

// Application state

let selectedColor = "beige";
let selectedSize = null;
let cartCount = 0;

// Select HTML elements

const productImage = document.getElementById("product-image");
const colorName = document.getElementById("selected-color");
const sizeName = document.getElementById("selected-size");
const sizeOptions = document.getElementById("size-options");
const stockStatus = document.getElementById("stock-status");
const addToCart = document.getElementById("add-to-cart");
const cartCounter = document.getElementById("cart-count");
const cartMessage = document.getElementById("cart-message");

const colorButtons = document.querySelectorAll(".color-btn");

// Load saved cart and inventory

try {
    const savedData = JSON.parse(
        localStorage.getItem("elan-cart")
    );

    if (savedData) {
        cartCount = savedData.count || 0;

        if (savedData.stock) {
            Object.keys(products).forEach(function (color) {
                if (savedData.stock[color]) {
                    products[color].stock = savedData.stock[color];
                }
            });
        }
    }
} catch (error) {
    console.log("Saved cart could not be loaded.");
}

cartCounter.textContent = cartCount;

// Save cart and inventory

function saveCart() {
    const stockData = {};

    Object.keys(products).forEach(function (color) {
        stockData[color] = products[color].stock;
    });

    try {
        localStorage.setItem(
            "elan-cart",
            JSON.stringify({
                count: cartCount,
                stock: stockData
            })
        );
    } catch (error) {
        console.log("Cart could not be saved.");
    }
}

// Display sizes based on selected colour

function renderSizes() {
    sizeOptions.innerHTML = "";

    sizes.forEach(function (size) {

        const button = document.createElement("button");
        const quantity = products[selectedColor].stock[size];

        button.type = "button";
        button.textContent = size;
        button.classList.add("size-btn");

        button.setAttribute(
            "aria-pressed",
            String(selectedSize === size)
        );

        if (quantity === 0) {
            button.disabled = true;
            button.setAttribute(
                "aria-label",
                size + " - Out of stock"
            );
        } else {
            button.setAttribute(
                "aria-label",
                size + " - In stock"
            );
        }

        if (selectedSize === size && quantity > 0) {
            button.classList.add("active");
        }

        button.addEventListener("click", function () {
            selectedSize = size;
            cartMessage.textContent = "";

            renderSizes();
            updateStockStatus();

            const activeButton =
                sizeOptions.querySelector(".active");

            if (activeButton) {
                activeButton.focus();
            }
        });

        sizeOptions.appendChild(button);
    });
}

// Update stock message and cart button

function updateStockStatus() {
    stockStatus.className = "stock-status";

    if (selectedSize === null) {
        sizeName.textContent = "Select a size";
        stockStatus.textContent = "Please select a size";

        addToCart.disabled = true;
        addToCart.textContent = "SELECT A SIZE";
        return;
    }

    sizeName.textContent = selectedSize;

    const quantity =
        products[selectedColor].stock[selectedSize];

    if (quantity > 0) {
        stockStatus.classList.add("in-stock");

        if (quantity <= 3) {
            stockStatus.textContent =
                "● Only " + quantity + " left in stock";
        } else {
            stockStatus.textContent = "● In stock";
        }

        addToCart.disabled = false;
        addToCart.textContent = "ADD TO CART";

    } else {
        stockStatus.classList.add("out-of-stock");
        stockStatus.textContent = "Out of stock";

        addToCart.disabled = true;
        addToCart.textContent = "OUT OF STOCK";
    }
}

// Handle colour selection

colorButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        selectedColor = button.dataset.color;
        selectedSize = null;

        const product = products[selectedColor];

        productImage.src = product.image;
        productImage.alt =
            "Essential oversized tee in " + product.name;

        colorName.textContent = product.name;

        colorButtons.forEach(function (item) {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        cartMessage.textContent = "";

        renderSizes();
        updateStockStatus();
    });
});

// Add selected product to cart

addToCart.addEventListener("click", function () {

    if (selectedSize === null) {
        return;
    }

    const product = products[selectedColor];

    if (product.stock[selectedSize] <= 0) {
        return;
    }

    // Increase cart count
    cartCount++;

    // Reduce available stock
    product.stock[selectedSize]--;

    // Update visible cart counter
    cartCounter.textContent = cartCount;

    cartMessage.textContent =
        "✓ " + product.name + " / " +
        selectedSize + " added to your cart!";

    saveCart();
    renderSizes();
    updateStockStatus();
});

// Recommendation carousel

const productRow = document.getElementById("product-row");
const prevButton = document.getElementById("prev-btn");
const nextButton = document.getElementById("next-btn");

function getScrollDistance() {
    const card = productRow.querySelector(".product-card");

    const styles = window.getComputedStyle(productRow);
    const gap = parseFloat(styles.columnGap) || 0;

    return card.getBoundingClientRect().width + gap;
}

function scrollProducts(direction) {
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    productRow.scrollBy({
        left: direction * getScrollDistance(),
        behavior: reducedMotion ? "auto" : "smooth"
    });
}

prevButton.addEventListener("click", function () {
    scrollProducts(-1);
});

nextButton.addEventListener("click", function () {
    scrollProducts(1);
});

function updateCarouselButtons() {
    const maxScroll =
        productRow.scrollWidth - productRow.clientWidth;

    prevButton.disabled = productRow.scrollLeft <= 2;

    nextButton.disabled =
        productRow.scrollLeft >= maxScroll - 2;
}

productRow.addEventListener(
    "scroll",
    updateCarouselButtons
);

window.addEventListener(
    "resize",
    updateCarouselButtons
);

// Initialize the page

renderSizes();
updateStockStatus();
updateCarouselButtons();
