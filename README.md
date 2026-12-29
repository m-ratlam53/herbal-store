# HerbStore: Full-Stack E-Commerce Template

A complete online store built with the MERN stack: a customer storefront, Razorpay checkout, and an admin panel for running the business.

> This is a rebranded template version of a real store I worked on. The brand, contact details, story and product data are all placeholders, and claims such as certifications are sample copy.

![Home page](docs/screenshots/home.png)

| Shop | Admin product management |
|---|---|
| ![Shop page](docs/screenshots/shop.png) | ![Admin product management](docs/screenshots/admin.png) |

## Try it in two commands

No database, payment or email accounts are needed. The demo runs on an in-memory MongoDB with sample data.

```bash
npm run install:all
npm run demo
```

Wait for `backend ready for tests`, then open http://localhost:5173.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@e2e.test` | `AdminPass123!` |
| Customer | `shopper@e2e.test` | `ShopperPass123!` |

These accounts exist only in the local demo database. Cash on delivery works in the demo; online payment and image upload need your own Razorpay and Cloudinary keys. The first run downloads a MongoDB binary. Requires Node.js 20.19 or newer.

## Features

**Storefront**
- Product catalogue with categories, search, variants and reviews
- Cart, wishlist and coupons
- Razorpay and cash-on-delivery checkout
- Accounts with saved addresses, order history and PDF invoices
- Blog, newsletter and contact form

**Admin panel**
- Sales dashboard with charts
- Product, category, order, customer and refund management
- Editable site content, media library and store settings
- Contact inbox and audit log

## Engineering highlights

- **Payments:** signature-verified Razorpay payments, webhook handling, idempotent order creation and refunds ([paymentController.js](server/controllers/paymentController.js), [orderController.js](server/controllers/orderController.js))
- **Order lifecycle:** a state machine defines the valid status changes ([orderStateMachine.js](server/utils/orderStateMachine.js)), and a scheduled job cancels abandoned orders and restores their stock ([expirePendingOrders.js](server/jobs/expirePendingOrders.js))
- **Security:** JWT in httpOnly cookies, Zod validation, rate limiting, Helmet and role-based access
- **Testing:** Playwright tests cover customer, admin, API, security and performance flows, with a GitHub Actions workflow to run them

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, React Router, Framer Motion, React Hook Form, Recharts |
| Backend | Node.js, Express, MongoDB, Mongoose, Zod |
| Services | Razorpay, Cloudinary, Brevo or SMTP email, Sentry |
| Testing | Playwright, GitHub Actions |

## Project structure

```
client/   React storefront and admin panel
server/   Express API, models, jobs and scripts
e2e/      Playwright tests and the in-memory demo backend
```

## Run with your own services

1. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then fill in your values. For local development, set `VITE_API_URL` to `http://localhost:5000`.
2. Run `npm run seed` for sample data. **This deletes all existing products and blog posts in the connected database.**
3. Run `npm run dev`.

To rebrand, replace the logos in `client/public`, edit the store details in the admin settings, and search the code for `HerbStore` and `example.com`.

## Tests

```bash
npx playwright install
npm run test:e2e
```
