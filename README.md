# SliceWorks — Pizza Chain Ordering

A complete, realistic pizza-chain ordering website for the fictional SliceWorks brand: wood-fired identity in deep tomato red, charcoal, cream and basil green, with bold display typography and real food photography throughout.

## Pages

- **index.html** — Hero with postcode delivery checker, featured pizzas, deals, how-it-works, reviews, locations teaser
- **menu.html** — 31 items across Pizzas / Sides / Drinks / Desserts with search, category tabs, vegetarian & spicy filters, favourites filter and five sort orders
- **product.html?id=…** — Size (S/M/L/XL), five crusts, twelve extra toppings with prices, quantity, nutrition, ingredients/allergens, reviews (including publishing your own), related items
- **builder.html** — Build-your-own pizza with a live SVG preview that redraws sauce, cheese and every topping, running price, chef's random stack, and named saved creations
- **deals.html** — Six bundle deals with savings, a live countdown to midnight, and tap-to-copy promo codes
- **locations.html** — 8 kitchens with hours, open/closed status, ratings, search, and a postcode delivery checker returning kitchen, ETA and fee
- **cart.html** — Quantity controls, remove/clear, free-delivery progress bar, upsell row, order summary
- **checkout.html** — Delivery or pickup, validated address forms with live ETA/fee from postcode, card/cash/wallet payment with format validation, promo codes (SLICE20, FIRSTPIZZA, FREEDEL and deal codes), SlicePoints redemption, order placement with generated order number
- **tracking.html** — Live five-stage order timeline (received → preparing → oven → on its way → delivered) advancing in real time, order details and reorder
- **login.html / signup.html / forgot.html** — Accounts stored in the browser with salted SHA-256 password hashes (Web Crypto), password strength meter, and a 6-digit email-code reset flow
- **dashboard.html** — Overview stats, order history with reorder, favourites, saved creations, SlicePoints balance with Bronze–Platinum tiers, address book, profile and password settings
- **about.html / contact.html / faq.html** — Brand story, validated contact form with topic routing, searchable FAQ accordion

Shared across every page: sticky header with cart/favourite badges, dark/light theme toggle (persisted), mobile navigation, toast notifications, newsletter signup with validation, phone-responsive layout. Cart, favourites, account, orders, points, creations, addresses and reviews all persist in `localStorage` across reloads. Passwords are never stored in plain text and never leave the browser.

## Tech

Static HTML/CSS/JavaScript with no build step and no external dependencies — GitHub Pages compatible. Each HTML file is a small shell; `app.js` renders the shared chrome and page content, `style.css` holds the design system (CSS variables drive the light/dark themes).

## Images

38 real photographs downloaded from Pexels under the Pexels License (free use, no attribution required), stored locally in `images/` — no hotlinking. Every file's subject, source URL and license is recorded in `images/SOURCES.md`, and each photo was visually checked before being assigned to a menu item.

## Run locally

```bash
cd sliceworks
python3 -m http.server 8000
# open http://localhost:8000
```

Any static file server works; opening `index.html` directly from disk also works in most browsers.
