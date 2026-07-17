# FASHIONHUB

A responsive multi-page fashion ecommerce demo website.

## Pages

All pages are connected through the same navigation, footer, shared stylesheet, and shared JavaScript state:

- `Ecommerce website project/index.html` - homepage
- `Ecommerce website project/products.html` - searchable/filterable product catalogue
- `Ecommerce website project/deals.html` - offers and discounted products
- `Ecommerce website project/about.html` - brand story and reviews
- `Ecommerce website project/contact.html` - contact/support form demo
- `Ecommerce website project/account.html` - login, sign-up, social sign-in demo, and order history
- `Ecommerce website project/cart.html` - cart, checkout, and order confirmation

## Working demo features

- Email/password sign-up
- Email/password login
- Logout
- Demo Google, Facebook, and Apple sign-in buttons
- Product search, category filtering, and sorting
- Add-to-cart from homepage, products, and deals pages
- Cart quantity updates and item removal
- Delivery fee calculation
- Checkout requires a signed-in account
- Order confirmation
- Order history shown on the account page
- Browser-based state shared across every page with `localStorage`

## Important security note

This is a front-end demo. It stores demo users, sessions, carts, and orders in the browser using `localStorage`. For a real production store, connect the website to a secure backend, database, payment provider, and real authentication service. Never store real user passwords in browser storage.

## Enabling real Google sign-in

The Google Identity Services script is already loaded on `account.html`, and the app is wired to use it.

1. Create a Google OAuth web client ID in Google Cloud Console.
2. Add your local/production site URL to the authorized JavaScript origins.
3. Open `Ecommerce website project/auth.js`.
4. Replace:

```js
const GOOGLE_CLIENT_ID = "";
```

with:

```js
const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";
```

When a valid client ID is added, the page shows the official Google sign-in button. Until then, Google/Facebook/Apple sign-in works in demo mode for testing the website flow.
