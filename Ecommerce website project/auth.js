const GOOGLE_CLIENT_ID = ""; // Add your Google OAuth web client ID for real Google sign-in.

(function () {
    const USERS_KEY = "fashionHubUsers";
    const SESSION_KEY = "fashionHubSession";
    const CART_KEY = "fashionHubCart";
    const ORDERS_KEY = "fashionHubOrders";
    let googleInitAttempts = 0;

    const products = [
        { id: "jordan-air", name: "Jordan Air", price: 2500, image: "images/product 1.jpg", category: "Sneakers", rating: 4, badge: "Best seller", featured: true, deal: false, description: "Comfortable street sneakers for everyday wear." },
        { id: "lakers-bomber", name: "Lakers Bomber", price: 1500, image: "images/product 2.jpg", category: "Jackets", rating: 3, badge: "Streetwear", featured: true, deal: true, oldPrice: 1900, description: "A bold bomber jacket for cool casual fits." },
        { id: "unisex-pants", name: "Unisex Pants", price: 1750, image: "images/product 3.jpg", category: "Clothing", rating: 4, badge: "Unisex", featured: true, deal: false, description: "Easy-to-style pants with a relaxed fit." },
        { id: "mens-leather-shoes", name: "Men's Leather Shoes", price: 4500, image: "images/product 4.jpg", category: "Formal", rating: 4, badge: "Premium", featured: true, deal: false, description: "Smart leather shoes for clean formal looks." },
        { id: "canvas-sneakers", name: "Canvas Sneakers", price: 3500, image: "images/product 5.jpg", category: "Sneakers", rating: 4, badge: "Classic", featured: true, deal: false, description: "Classic canvas sneakers that match almost anything." },
        { id: "louis-virgil-tee", name: "Louis Virgil T-shirt", price: 500, image: "images/product 6.jpg", category: "T-shirts", rating: 4, badge: "New", featured: true, deal: true, oldPrice: 750, description: "Soft cotton tee for comfortable daily outfits." },
        { id: "celine-tee", name: "Unisex Celine T-shirt", price: 350, image: "images/product 7.jpg", category: "T-shirts", rating: 4, badge: "Deal", featured: false, deal: true, oldPrice: 550, description: "Affordable unisex tee with a clean graphic look." },
        { id: "nike-air-force", name: "Nike Air Force", price: 2500, image: "images/product 8.jpg", category: "Sneakers", rating: 4, badge: "Popular", featured: true, deal: false, description: "Fresh white sneakers for modern street style." },
        { id: "nike-air", name: "Nike Air", price: 2500, image: "images/product 9.jpg", category: "Sneakers", rating: 4, badge: "Fresh", featured: false, deal: false, description: "Sport-inspired shoes for casual rotation." },
        { id: "leather-boots", name: "Unisex Leather Boots", price: 5500, image: "images/product 10.jpg", category: "Boots", rating: 4, badge: "Durable", featured: false, deal: false, description: "Tough leather boots made for long wear." },
        { id: "brown-leather-boots", name: "Brown Leather Boots", price: 5500, image: "images/product 11.jpg", category: "Boots", rating: 4, badge: "Durable", featured: false, deal: false, description: "A strong boot option for both casual and smart fits." },
        { id: "versace-style", name: "Versace Style", price: 4500, image: "images/product 12.jpg", category: "Formal", rating: 4, badge: "Premium", featured: false, deal: true, oldPrice: 5200, description: "Statement shoes with a luxury-inspired finish." },
        { id: "gold-versace-style", name: "Gold Versace Style", price: 4500, image: "images/product 13.jpg", category: "Formal", rating: 4, badge: "Premium", featured: false, deal: false, description: "Standout shoes for special occasions." },
        { id: "floaters", name: "Floaters", price: 500, image: "images/product 14.jpg", category: "Sandals", rating: 4, badge: "Easy wear", featured: false, deal: true, oldPrice: 700, description: "Light sandals for relaxed days." },
        { id: "nike-canvas", name: "Nike Canvas", price: 3500, image: "images/product 15.jpg", category: "Sneakers", rating: 4, badge: "Classic", featured: false, deal: false, description: "Canvas kicks with a clean sporty profile." },
        { id: "classic-canvas", name: "Classic Canvas", price: 3500, image: "images/product 16.jpg", category: "Sneakers", rating: 4, badge: "Classic", featured: false, deal: false, description: "Reliable canvas sneakers for everyday plans." },
        { id: "prada-style", name: "Prada Style", price: 4500, image: "images/product 17.jpg", category: "Formal", rating: 4, badge: "Smart", featured: false, deal: false, description: "Sharp dress shoes for a polished look." },
        { id: "nike-air-one", name: "Nike Air 1", price: 2500, image: "images/product 18.jpg", category: "Sneakers", rating: 4, badge: "Fresh", featured: false, deal: false, description: "A street-ready sneaker with everyday comfort." }
    ];

    function safeJsonParse(value, fallback) {
        try {
            return JSON.parse(value) || fallback;
        } catch (error) {
            return fallback;
        }
    }

    function save(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function load(key, fallback) {
        return safeJsonParse(localStorage.getItem(key), fallback);
    }

    function uuid(prefix = "FH") {
        const randomPart = window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
        return `${prefix}-${randomPart}`.toUpperCase();
    }

    function formatMoney(value) {
        return `Ksh ${Number(value || 0).toLocaleString("en-KE")}`;
    }

    function normaliseEmail(email) {
        return String(email || "").trim().toLowerCase();
    }

    function getUsers() {
        return load(USERS_KEY, []);
    }

    function saveUsers(users) {
        save(USERS_KEY, users);
    }

    function getSession() {
        return load(SESSION_KEY, null);
    }

    function getOrders() {
        return load(ORDERS_KEY, []);
    }

    function saveSession(user) {
        const session = {
            name: user.name,
            email: user.email,
            phone: user.phone || "",
            provider: user.provider || "Email",
            avatar: user.avatar || "",
            signedInAt: new Date().toISOString()
        };
        save(SESSION_KEY, session);
        updateAccountUI();
        return session;
    }

    function getCart() {
        return load(CART_KEY, []);
    }

    function saveCart(cart) {
        save(CART_KEY, cart);
        updateCartCount();
    }

    function getProduct(id) {
        return products.find((product) => product.id === id);
    }

    function cartDetails() {
        const items = getCart()
            .map((item) => ({ ...item, product: getProduct(item.id) }))
            .filter((item) => item.product);
        const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
        const shipping = subtotal === 0 || subtotal >= 5000 ? 0 : 250;
        const total = subtotal + shipping;
        return { items, subtotal, shipping, total };
    }

    function updateCartCount() {
        const count = getCart().reduce((sum, item) => sum + item.qty, 0);
        document.querySelectorAll("[data-cart-count]").forEach((target) => {
            target.textContent = count;
            target.hidden = count === 0;
        });
    }

    function showToast(message) {
        let toast = document.querySelector(".site-toast");
        if (!toast) {
            toast = document.createElement("div");
            toast.className = "site-toast";
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add("show");
        window.clearTimeout(showToast.timer);
        showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
    }

    function addToCart(productId, quantity = 1) {
        const product = getProduct(productId);
        if (!product) return;
        const cart = getCart();
        const existing = cart.find((item) => item.id === productId);
        if (existing) {
            existing.qty += quantity;
        } else {
            cart.push({ id: productId, qty: quantity });
        }
        saveCart(cart);
        renderCartPage();
        showToast(`${product.name} added to cart.`);
    }

    function changeCartQuantity(productId, quantity) {
        let cart = getCart();
        cart = cart.map((item) => item.id === productId ? { ...item, qty: Math.max(1, quantity) } : item);
        saveCart(cart);
        renderCartPage();
    }

    function removeFromCart(productId) {
        const product = getProduct(productId);
        const cart = getCart().filter((item) => item.id !== productId);
        saveCart(cart);
        renderCartPage();
        if (product) showToast(`${product.name} removed from cart.`);
    }

    function clearCart() {
        saveCart([]);
        renderCartPage();
    }

    function ratingMarkup(rating) {
        return Array.from({ length: 5 }, (_, index) => `<i class="fa ${index < rating ? "fa-star" : "fa-star-o"}" aria-hidden="true"></i>`).join("");
    }

    function productCard(product) {
        const oldPrice = product.oldPrice ? `<span class="old-price">${formatMoney(product.oldPrice)}</span>` : "";
        return `
            <article class="product-card">
                <a class="product-image-link" href="products.html?product=${product.id}" aria-label="View ${product.name}">
                    <img src="${product.image}" alt="${product.name}">
                    <span class="product-badge">${product.badge}</span>
                </a>
                <div class="product-info">
                    <p class="product-category">${product.category}</p>
                    <h3>${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="rating" aria-label="${product.rating} out of 5 stars">${ratingMarkup(product.rating)}</div>
                    <div class="product-bottom">
                        <p class="product-price">${formatMoney(product.price)} ${oldPrice}</p>
                        <button class="mini-btn" type="button" data-add-to-cart="${product.id}">Add</button>
                    </div>
                </div>
            </article>
        `;
    }

    function renderProductCollections() {
        document.querySelectorAll("[data-featured-products]").forEach((grid) => {
            const limit = Number(grid.dataset.limit || 8);
            grid.innerHTML = products.filter((product) => product.featured).slice(0, limit).map(productCard).join("");
        });

        document.querySelectorAll("[data-deal-products]").forEach((grid) => {
            grid.innerHTML = products.filter((product) => product.deal).map(productCard).join("");
        });
    }

    function renderProductsPage() {
        const grid = document.querySelector("[data-products-grid]");
        if (!grid) return;

        const searchInput = document.querySelector("[data-product-search]");
        const categorySelect = document.querySelector("[data-product-category]");
        const sortSelect = document.querySelector("[data-product-sort]");
        const emptyState = document.querySelector("[data-products-empty]");
        const productDetail = document.querySelector("[data-product-detail]");
        const params = new URLSearchParams(window.location.search);
        const requestedCategory = params.get("category");
        const requestedProduct = params.get("product");

        if (categorySelect && requestedCategory) {
            categorySelect.value = requestedCategory;
        }

        function renderDetail() {
            if (!productDetail || !requestedProduct) return;
            const product = getProduct(requestedProduct);
            if (!product) return;
            productDetail.innerHTML = `
                <div class="detail-card">
                    <img src="${product.image}" alt="${product.name}">
                    <div>
                        <span class="eyebrow">Product spotlight</span>
                        <h2>${product.name}</h2>
                        <p>${product.description}</p>
                        <div class="rating" aria-label="${product.rating} out of 5 stars">${ratingMarkup(product.rating)}</div>
                        <p class="detail-price">${formatMoney(product.price)}</p>
                        <button class="btn" type="button" data-add-to-cart="${product.id}">Add to Cart</button>
                    </div>
                </div>
            `;
            productDetail.hidden = false;
            productDetail.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        function applyFilters() {
            const search = String(searchInput?.value || "").toLowerCase();
            const category = categorySelect?.value || "all";
            const sort = sortSelect?.value || "featured";
            let result = products.filter((product) => {
                const matchesSearch = product.name.toLowerCase().includes(search) || product.category.toLowerCase().includes(search) || product.description.toLowerCase().includes(search);
                const matchesCategory = category === "all" || product.category === category;
                return matchesSearch && matchesCategory;
            });

            if (sort === "price-low") result.sort((a, b) => a.price - b.price);
            if (sort === "price-high") result.sort((a, b) => b.price - a.price);
            if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
            if (sort === "featured") result.sort((a, b) => Number(b.featured) - Number(a.featured));

            grid.innerHTML = result.map(productCard).join("");
            if (emptyState) emptyState.hidden = result.length > 0;
        }

        [searchInput, categorySelect, sortSelect].forEach((control) => {
            if (control) control.addEventListener("input", applyFilters);
        });

        applyFilters();
        renderDetail();
    }

    function renderCartPage() {
        const cartList = document.querySelector("[data-cart-list]");
        if (!cartList) return;
        const emptyState = document.querySelector("[data-cart-empty]");
        const checkoutPanel = document.querySelector("[data-checkout-panel]");
        const summarySubtotal = document.querySelector("[data-summary-subtotal]");
        const summaryShipping = document.querySelector("[data-summary-shipping]");
        const summaryTotal = document.querySelector("[data-summary-total]");
        const { items, subtotal, shipping, total } = cartDetails();

        cartList.innerHTML = items.map((item) => `
            <article class="cart-item">
                <img src="${item.product.image}" alt="${item.product.name}">
                <div class="cart-item-info">
                    <p class="product-category">${item.product.category}</p>
                    <h3>${item.product.name}</h3>
                    <p>${formatMoney(item.product.price)}</p>
                </div>
                <div class="quantity-control" aria-label="Quantity for ${item.product.name}">
                    <button type="button" data-cart-decrease="${item.product.id}">-</button>
                    <span>${item.qty}</span>
                    <button type="button" data-cart-increase="${item.product.id}">+</button>
                </div>
                <strong>${formatMoney(item.product.price * item.qty)}</strong>
                <button class="remove-btn" type="button" data-cart-remove="${item.product.id}">Remove</button>
            </article>
        `).join("");

        if (emptyState) emptyState.hidden = items.length !== 0;
        if (checkoutPanel) checkoutPanel.hidden = items.length === 0;
        if (summarySubtotal) summarySubtotal.textContent = formatMoney(subtotal);
        if (summaryShipping) summaryShipping.textContent = shipping === 0 ? "Free" : formatMoney(shipping);
        if (summaryTotal) summaryTotal.textContent = formatMoney(total);
        updateCheckoutState();
    }

    function updateCheckoutState() {
        const session = getSession();
        const loginRequired = document.querySelector("[data-login-required]");
        const checkoutForm = document.querySelector("[data-checkout-form]");
        const nameField = document.querySelector("#checkoutName");
        const emailField = document.querySelector("#checkoutEmail");
        const phoneField = document.querySelector("#checkoutPhone");

        if (loginRequired) loginRequired.hidden = Boolean(session);
        if (checkoutForm) checkoutForm.classList.toggle("disabled-form", !session);
        if (session) {
            if (nameField && !nameField.value) nameField.value = session.name;
            if (emailField && !emailField.value) emailField.value = session.email;
            if (phoneField && !phoneField.value) phoneField.value = session.phone || "";
        }
    }

    function setAuthMessage(message, type = "success") {
        const messageBox = document.querySelector("[data-auth-message]");
        if (!messageBox) return;
        messageBox.textContent = message;
        messageBox.className = `auth-message ${type}`;
        messageBox.hidden = !message;
    }

    function registerUser(formData) {
        const name = String(formData.get("name") || "").trim();
        const email = normaliseEmail(formData.get("email"));
        const phone = String(formData.get("phone") || "").trim();
        const password = String(formData.get("password") || "");
        const confirmPassword = String(formData.get("confirmPassword") || "");
        const termsAccepted = formData.get("terms") === "on";

        if (!name || !email || !password || !confirmPassword) throw new Error("Please fill in all required sign-up fields.");
        if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("Please enter a valid email address.");
        if (password.length < 6) throw new Error("Password must be at least 6 characters long.");
        if (password !== confirmPassword) throw new Error("Passwords do not match.");
        if (!termsAccepted) throw new Error("Please accept the terms before creating an account.");

        const users = getUsers();
        if (users.some((user) => user.email === email)) throw new Error("An account already exists with that email. Please log in instead.");

        const user = { id: uuid("USER"), name, email, phone, password, provider: "Email", createdAt: new Date().toISOString() };
        users.push(user);
        saveUsers(users);
        return saveSession(user);
    }

    function loginUser(formData) {
        const email = normaliseEmail(formData.get("email"));
        const password = String(formData.get("password") || "");
        if (!email || !password) throw new Error("Please enter your email and password.");
        const user = getUsers().find((item) => item.email === email && item.password === password);
        if (!user) throw new Error("Invalid email or password. If you used social sign-in, use the same social button again.");
        return saveSession(user);
    }

    function socialLogin(provider, profile = {}) {
        const providerName = provider || "Social";
        const providerKey = providerName.toLowerCase().replace(/\s+/g, "-");
        const email = normaliseEmail(profile.email) || `${providerKey}.shopper@fashionhub.local`;
        const name = String(profile.name || `${providerName} Shopper`).trim();
        const avatar = profile.avatar || profile.picture || "";
        const users = getUsers();
        let user = users.find((item) => item.email === email);

        if (!user) {
            user = { id: uuid("USER"), name, email, phone: "", password: "", provider: providerName, avatar, createdAt: new Date().toISOString() };
            users.push(user);
            saveUsers(users);
        }

        const session = saveSession({ ...user, provider: providerName, avatar });
        const oauthHint = providerName === "Google" && !GOOGLE_CLIENT_ID ? " Google is in demo mode until you add a Google Client ID." : "";
        setAuthMessage(`${providerName} sign-in successful. Welcome, ${session.name}!${oauthHint}`, "success");
        showSignedInPanel();
        redirectAfterAuth();
        return session;
    }

    function logoutUser() {
        localStorage.removeItem(SESSION_KEY);
        updateAccountUI();
        showAuthForms();
        setAuthMessage("You have been logged out.", "success");
        updateCheckoutState();
    }

    function redirectAfterAuth() {
        const next = new URLSearchParams(window.location.search).get("next");
        if (!next || next.startsWith("http") || next.startsWith("//")) return;
        window.setTimeout(() => { window.location.href = next; }, 900);
    }

    function decodeJwtPayload(token) {
        try {
            const payload = token.split(".")[1];
            const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
            return JSON.parse(decodeURIComponent(decoded.split("").map((char) => `%${(`00${char.charCodeAt(0).toString(16)}`).slice(-2)}`).join("")));
        } catch (error) {
            return null;
        }
    }

    function handleGoogleCredential(response) {
        const profile = decodeJwtPayload(response.credential);
        if (!profile) {
            setAuthMessage("Google sign-in could not be completed. Please try again.", "error");
            return;
        }
        socialLogin("Google", { name: profile.name, email: profile.email, avatar: profile.picture });
    }

    function initGoogleButton() {
        const googleButtonContainer = document.getElementById("googleSignInButton");
        const googleFallbackButton = document.querySelector("[data-social-provider='Google']");
        const googleHint = document.querySelector("[data-google-hint]");
        if (!googleButtonContainer) return;

        if (!GOOGLE_CLIENT_ID) {
            googleButtonContainer.hidden = true;
            if (googleFallbackButton) googleFallbackButton.hidden = false;
            if (googleHint) googleHint.hidden = false;
            return;
        }

        if (!window.google || !window.google.accounts) {
            googleButtonContainer.hidden = true;
            if (googleFallbackButton) googleFallbackButton.hidden = false;
            if (googleHint) googleHint.hidden = false;
            if (googleInitAttempts < 10) {
                googleInitAttempts += 1;
                window.setTimeout(initGoogleButton, 500);
            }
            return;
        }

        googleInitAttempts = 0;
        googleButtonContainer.hidden = false;
        if (googleFallbackButton) googleFallbackButton.hidden = true;
        if (googleHint) googleHint.hidden = true;

        window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleGoogleCredential });
        window.google.accounts.id.renderButton(googleButtonContainer, { theme: "outline", size: "large", width: googleButtonContainer.offsetWidth || 320 });
    }

    function updateAccountUI() {
        const session = getSession();
        document.querySelectorAll("[data-auth-label]").forEach((label) => {
            label.textContent = session ? session.name.split(" ")[0] : "Account";
        });
        document.querySelectorAll("[data-auth-link]").forEach((link) => {
            link.classList.toggle("is-signed-in", Boolean(session));
        });
        document.querySelectorAll("[data-user-name]").forEach((target) => {
            target.textContent = session ? session.name : "Fashion Hub Shopper";
        });
        document.querySelectorAll("[data-user-email]").forEach((target) => {
            target.textContent = session ? session.email : "Not signed in";
        });
        document.querySelectorAll("[data-user-provider]").forEach((target) => {
            target.textContent = session ? session.provider : "Guest";
        });
        document.querySelectorAll("[data-user-avatar]").forEach((target) => {
            if (session && session.avatar) {
                target.innerHTML = `<img src="${session.avatar}" alt="${session.name}">`;
            } else {
                target.textContent = session ? session.name.charAt(0).toUpperCase() : "F";
            }
        });
        updateCheckoutState();
    }

    function showSignedInPanel() {
        const authForms = document.querySelector("[data-auth-forms]");
        const accountPanel = document.querySelector("[data-account-panel]");
        if (authForms) authForms.hidden = true;
        if (accountPanel) accountPanel.hidden = false;
        renderOrders();
        updateAccountUI();
    }

    function showAuthForms() {
        const authForms = document.querySelector("[data-auth-forms]");
        const accountPanel = document.querySelector("[data-account-panel]");
        if (authForms) authForms.hidden = false;
        if (accountPanel) accountPanel.hidden = true;
        updateAccountUI();
    }

    function setActiveAuthTab(tabName) {
        const panels = document.querySelectorAll("[data-auth-panel]");
        const tabs = document.querySelectorAll(".auth-tabs [data-auth-tab]");
        panels.forEach((panel) => { panel.hidden = panel.dataset.authPanel !== tabName; });
        tabs.forEach((tab) => {
            const isActive = tab.dataset.authTab === tabName;
            tab.classList.toggle("active", isActive);
            tab.setAttribute("aria-selected", String(isActive));
        });
    }

    function setupAuthPage() {
        const loginForm = document.getElementById("loginForm");
        const signupForm = document.getElementById("signupForm");
        const logoutButtons = document.querySelectorAll("[data-logout]");
        const socialButtons = document.querySelectorAll("[data-social-provider]");
        const tabButtons = document.querySelectorAll("[data-auth-tab]");
        if (!loginForm && !signupForm && !logoutButtons.length) return;

        if (getSession()) {
            showSignedInPanel();
        } else {
            showAuthForms();
            setActiveAuthTab(location.hash === "#signup" ? "signup" : "login");
        }

        window.addEventListener("hashchange", () => {
            if (location.hash === "#signup") setActiveAuthTab("signup");
            if (location.hash === "#login") setActiveAuthTab("login");
        });

        tabButtons.forEach((button) => {
            button.addEventListener("click", (event) => {
                event.preventDefault();
                setActiveAuthTab(button.dataset.authTab);
                setAuthMessage("");
            });
        });

        if (loginForm) {
            loginForm.addEventListener("submit", (event) => {
                event.preventDefault();
                try {
                    const session = loginUser(new FormData(loginForm));
                    setAuthMessage(`Welcome back, ${session.name}!`, "success");
                    showSignedInPanel();
                    loginForm.reset();
                    redirectAfterAuth();
                } catch (error) {
                    setAuthMessage(error.message, "error");
                }
            });
        }

        if (signupForm) {
            signupForm.addEventListener("submit", (event) => {
                event.preventDefault();
                try {
                    const session = registerUser(new FormData(signupForm));
                    setAuthMessage(`Account created. Welcome to Fashion Hub, ${session.name}!`, "success");
                    showSignedInPanel();
                    signupForm.reset();
                    redirectAfterAuth();
                } catch (error) {
                    setAuthMessage(error.message, "error");
                }
            });
        }

        logoutButtons.forEach((button) => button.addEventListener("click", logoutUser));
        socialButtons.forEach((button) => {
            button.addEventListener("click", () => socialLogin(button.dataset.socialProvider));
        });
    }

    function setupCartEvents() {
        document.addEventListener("click", (event) => {
            const addButton = event.target.closest("[data-add-to-cart]");
            if (addButton) addToCart(addButton.dataset.addToCart);

            const increase = event.target.closest("[data-cart-increase]");
            if (increase) {
                const item = getCart().find((cartItem) => cartItem.id === increase.dataset.cartIncrease);
                if (item) changeCartQuantity(item.id, item.qty + 1);
            }

            const decrease = event.target.closest("[data-cart-decrease]");
            if (decrease) {
                const item = getCart().find((cartItem) => cartItem.id === decrease.dataset.cartDecrease);
                if (item && item.qty > 1) changeCartQuantity(item.id, item.qty - 1);
            }

            const remove = event.target.closest("[data-cart-remove]");
            if (remove) removeFromCart(remove.dataset.cartRemove);

            const clearButton = event.target.closest("[data-clear-cart]");
            if (clearButton) clearCart();
        });
    }

    function setupCheckout() {
        const checkoutForm = document.querySelector("[data-checkout-form]");
        const orderConfirmation = document.querySelector("[data-order-confirmation]");
        if (!checkoutForm) return;

        checkoutForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const session = getSession();
            const details = cartDetails();

            if (!session) {
                showToast("Please log in or sign up before checkout.");
                window.location.href = "account.html?next=cart.html#signup";
                return;
            }

            if (!details.items.length) {
                showToast("Your cart is empty.");
                return;
            }

            const data = new FormData(checkoutForm);
            const order = {
                id: uuid("ORDER"),
                date: new Date().toISOString(),
                customer: { name: data.get("name"), email: data.get("email"), phone: data.get("phone") },
                delivery: { location: data.get("location"), notes: data.get("notes") },
                payment: data.get("payment"),
                items: details.items.map((item) => ({ id: item.id, name: item.product.name, price: item.product.price, qty: item.qty })),
                subtotal: details.subtotal,
                shipping: details.shipping,
                total: details.total,
                userEmail: session.email
            };

            const orders = getOrders();
            orders.unshift(order);
            save(ORDERS_KEY, orders);
            saveCart([]);
            renderCartPage();
            renderOrders();
            checkoutForm.reset();

            if (orderConfirmation) {
                orderConfirmation.hidden = false;
                orderConfirmation.innerHTML = `
                    <div class="success-panel">
                        <i class="fa fa-check-circle" aria-hidden="true"></i>
                        <h2>Order confirmed!</h2>
                        <p>Your order <strong>${order.id}</strong> has been placed. We will contact you on <strong>${order.customer.phone || order.customer.email}</strong> to confirm delivery.</p>
                        <p class="detail-price">${formatMoney(order.total)}</p>
                        <a class="btn" href="products.html">Keep Shopping</a>
                    </div>
                `;
                orderConfirmation.scrollIntoView({ behavior: "smooth" });
            }
            showToast("Order confirmed. Thank you for shopping with Fashion Hub!");
        });
    }

    function renderOrders() {
        const list = document.querySelector("[data-orders-list]");
        if (!list) return;
        const session = getSession();
        if (!session) {
            list.innerHTML = `<p>Sign in to see your orders.</p>`;
            return;
        }
        const orders = getOrders().filter((order) => order.userEmail === session.email);
        if (!orders.length) {
            list.innerHTML = `<p>No orders yet. When you checkout, your order history will appear here.</p>`;
            return;
        }
        list.innerHTML = orders.map((order) => `
            <article class="order-card">
                <div>
                    <strong>${order.id}</strong>
                    <span>${new Date(order.date).toLocaleDateString("en-KE", { year: "numeric", month: "short", day: "numeric" })}</span>
                </div>
                <p>${order.items.reduce((sum, item) => sum + item.qty, 0)} item(s)</p>
                <strong>${formatMoney(order.total)}</strong>
            </article>
        `).join("");
    }

    function setupContactForm() {
        const contactForm = document.querySelector("[data-contact-form]");
        const message = document.querySelector("[data-contact-message]");
        if (!contactForm) return;
        contactForm.addEventListener("submit", (event) => {
            event.preventDefault();
            contactForm.reset();
            if (message) {
                message.textContent = "Message sent! We will get back to you soon.";
                message.hidden = false;
            }
            showToast("Message sent successfully.");
        });
    }

    function setupMenu() {
        const menuItems = document.getElementById("MenuItems");
        const menuButton = document.querySelector(".menu-button");
        if (!menuItems || !menuButton) return;

        window.menutoggle = function menutoggle() {
            const isOpen = menuItems.classList.toggle("open");
            menuButton.setAttribute("aria-expanded", String(isOpen));
        };

        document.querySelectorAll(".nav-links a").forEach((link) => {
            link.addEventListener("click", () => {
                menuItems.classList.remove("open");
                menuButton.setAttribute("aria-expanded", "false");
            });
        });
    }

    function setActiveNav() {
        const page = document.body.dataset.page;
        document.querySelectorAll("[data-nav]").forEach((link) => {
            link.classList.toggle("active", link.dataset.nav === page);
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        setupMenu();
        setActiveNav();
        updateAccountUI();
        updateCartCount();
        renderProductCollections();
        renderProductsPage();
        renderCartPage();
        renderOrders();
        setupAuthPage();
        setupCartEvents();
        setupCheckout();
        setupContactForm();
        initGoogleButton();
    });

    window.handleGoogleCredential = handleGoogleCredential;
    window.FashionHub = {
        products,
        getSession,
        registerUser,
        loginUser,
        socialLogin,
        logoutUser,
        addToCart,
        getCart,
        clearCart
    };
})();
