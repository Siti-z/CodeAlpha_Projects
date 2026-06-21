const API_URL = 'http://localhost:5000/api';

// --- Utility Functions ---
const getUser = () => JSON.parse(localStorage.getItem('user'));
const getCart = () => JSON.parse(localStorage.getItem('cart')) || [];
const saveCart = (cart) => localStorage.setItem('cart', JSON.stringify(cart));

// --- NEW: Theme Toggle Logic ---
function initTheme() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    
    // Update the navbar icon instantly
    updateNav();
}

// --- Toast Notification System ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? '✓' : '✕';
    toast.innerHTML = `<strong>${icon}</strong> ${message}`;

    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400); 
    }, 3000);
}

// --- Navbar Scroll Effect ---
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (navbar) {
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    }
});

// --- UI Updates (Now includes the Dark Mode Button!) ---
function updateNav() {
    const user = getUser();
    const navLinks = document.getElementById('nav-links');
    if (!navLinks) return;

    const cartCount = getCart().length;
    const cartHTML = `<a href="cart.html" class="cart-link">Cart <span class="cart-badge">${cartCount}</span></a>`;
    
    // Determine which icon to show (Sun or Moon)
    const isDark = document.body.classList.contains('dark-mode');
    const themeIcon = isDark ? '☀️' : '🌙';
    
    // The clickable Theme Button HTML
    const themeBtnHTML = `<li><button onclick="toggleTheme()" style="background:none; border:none; color:var(--text-main); font-size:1.3rem; cursor:pointer; padding:0; box-shadow:none; transform: translateY(2px);">${themeIcon}</button></li>`;

    if (user) {
        let adminLink = '';
        if (user.role === 'admin') {
            adminLink = `<li><a href="admin.html" style="color: var(--accent); font-weight: 600;">Admin Dashboard</a></li>`;
        }

        navLinks.innerHTML = `
            <li>Hi, ${user.name}</li>
            ${adminLink}
            <li>${cartHTML}</li>
            <li><a href="#" onclick="logout()" style="color: var(--text-muted);">Logout</a></li>
            ${themeBtnHTML}
        `;
    } else {
        navLinks.innerHTML = `
            <li><a href="login.html">Login / Register</a></li>
            <li>${cartHTML}</li>
            ${themeBtnHTML}
        `;
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// --- Product Logic (For index.html) ---
async function loadProducts() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    try {
        const res = await fetch(`${API_URL}/products`);
        const products = await res.json();
        
        grid.innerHTML = products.map(product => `
            <div class="card">
                <div class="badge">Premium</div>
                <div class="img-wrapper">
                    <img src="${product.imageUrl}" alt="${product.name}">
                </div>
                <div class="stars">★★★★★</div>
                <h3>${product.name}</h3>
                <p>₹${product.price.toFixed(2)}</p>
                <button onclick="addToCart('${product._id}', '${product.name.replace(/'/g, "\\'")}', ${product.price})">
                    Add to Cart
                </button>
            </div>
        `).join('');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.card').forEach(card => observer.observe(card));

    } catch (err) {
        grid.innerHTML = '<p style="color: var(--danger);">Error loading products.</p>';
    }
}

function addToCart(id, name, price) {
    let cart = getCart();
    const existing = cart.find(item => item.product === id);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ product: id, name, price, quantity: 1 });
    }
    
    saveCart(cart);
    updateNav();
    showToast(`${name} added to your cart!`, 'success');
}

// --- Cart & Checkout Logic (For cart.html) ---
function loadCart() {
    const container = document.getElementById('cart-container');
    const summary = document.getElementById('cart-summary');
    if (!container || !summary) return;

    const cart = getCart();
    if (cart.length === 0) {
        container.innerHTML = '<div style="padding: 40px; text-align: center; color: var(--text-muted);">Your cart is empty. Time to shop!</div>';
        summary.innerHTML = '';
        return;
    }

    let total = 0;
    container.innerHTML = cart.map(item => {
        total += item.price * item.quantity;
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>₹${item.price} <span style="color:var(--text-main); font-weight:700;">x ${item.quantity}</span></p>
                </div>
                <button class="danger-btn" onclick="removeFromCart('${item.product}')">Remove</button>
            </div>
        `;
    }).join('');

    summary.innerHTML = `
        <h3 style="margin-bottom: 20px; color: var(--primary);">Order Summary</h3>
        <div class="cart-total">Total: ₹${total.toFixed(2)}</div>
        <div style="margin-bottom: 20px;">
            <label style="display:block; margin-bottom:8px; font-weight:500;">Shipping Address</label>
            <input type="text" id="address" placeholder="Enter full address...">
        </div>
        <button onclick="checkout(${total})" style="width:100%; padding: 16px; font-size: 1.1rem;">Secure Checkout</button>
    `;
}

function removeFromCart(id) {
    let cart = getCart().filter(item => item.product !== id);
    saveCart(cart);
    loadCart();
    updateNav();
    showToast('Item removed from cart', 'error');
}

async function checkout(totalPrice) {
    const user = getUser();
    if (!user) {
        showToast('Please login to checkout', 'error');
        setTimeout(() => window.location.href = 'login.html', 1500);
        return;
    }

    const address = document.getElementById('address').value;
    if (!address) return showToast('Please enter a shipping address', 'error');

    try {
        const res = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user.token}`
            },
            body: JSON.stringify({
                orderItems: getCart(),
                shippingAddress: address,
                totalPrice: totalPrice
            })
        });

        if (res.ok) {
            localStorage.removeItem('cart');
            showToast('Order placed successfully! Redirecting...', 'success');
            setTimeout(() => window.location.href = 'index.html', 2000);
        } else {
            const data = await res.json();
            showToast(data.message || 'Checkout failed', 'error');
        }
    } catch (err) {
        showToast('Server error during checkout', 'error');
    }
}

// --- Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme(); // Applies dark mode instantly if saved
    updateNav();
    loadProducts();
    loadCart();
});