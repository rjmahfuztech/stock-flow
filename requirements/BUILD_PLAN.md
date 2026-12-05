# StockFlow – Step-by-Step Build Plan

## Tech Stack & Architecture

- **HTML5 + Tailwind CSS (CDN)** — Zero build tools; responsive layout using Tailwind utility classes (`sm:`, `md:`, `lg:`).
- **Lucide Icons (CDN)** — Clean, free icon library (`<i data-lucide="..."></i>`).
- **Vanilla JavaScript (ES6+ Modules)** — Cleanly separated into small, easy-to-read files.
- **LocalStorage** — Persists products, orders, stock history, and activity logs in the browser.

## Design & Code Guidelines

- **Standard, Clean UI** — Keep the design simple, neat, and practical (clean cards, readable tables, clear badges and buttons) without overly fancy animations or complex layouts.
- **Junior-Friendly Code** — Write straightforward, easy-to-follow vanilla JS and Tailwind classes with clear naming and helpful comments so every part is easy to understand and explain.

## Project Folder Structure

```text
stock-flow/
├── index.html                 # Main layout shell, modals & script entry
├── css/
│   └── styles.css             # Small custom styles (scrollbars, transitions)
├── js/
│   ├── app.js                 # App startup, sidebar navigation, view switching
│   ├── storage.js             # LocalStorage load/save + initial demo seed data
│   ├── utils.js               # Helpers: IDs, currency/date format, toasts, confirm modal
│   └── modules/
│       ├── dashboard.js       # Dynamic stats, low-stock list, recent & top orders
│       ├── products.js        # Product CRUD, search, filter, sort, validation
│       ├── inventory.js       # Stock +/- adjustments, thresholds, adjustment history
│       ├── orders.js          # Create/view/filter orders, status & cancel rules
│       └── activity.js        # Timestamped activity log writer & viewer
└── requirements/
    ├── StockFlow_task.txt
    └── BUILD_PLAN.md
```

---

## Core Application (Steps 1–10)

### Step 1: Project Setup & Responsive Layout Shell

- Create the folder structure (`css/`, `js/`, `js/modules/`), `index.html`, and `css/styles.css`.
- Add Tailwind CSS + Lucide Icons CDNs.
- Build a responsive dashboard shell: desktop sidebar, mobile slide-out menu, top header, and view switching in `js/app.js`.

### Step 2: Data Layer (`LocalStorage`) & Sample Seed Data

- Build `js/storage.js` to read/write `products`, `orders`, `stockHistory`, and `activityLog`.
- Add starter sample data (so the app has realistic items on first load) and a "Reset Demo Data" button.
- Add basic formatting helpers (`formatCurrency`, `formatDate`, `generateId`) in `js/utils.js`.

### Step 3: Shared UI Feedback (Toasts, Confirm Modal, Empty States)

- Build reusable `showToast(message, type)` for success/error messages.
- Build `showConfirm(title, message, onConfirm)` for destructive actions (deleting products, cancelling orders).
- Add simple empty-state and loading-state helpers.

### Step 4: Activity Log Module

- Build `js/modules/activity.js` with a shared `logActivity(actionType, description)` function.
- Render the Activity Log view (newest first, with category filter) so every subsequent module can automatically record actions.

### Step 5: Product Management — View, Search, Filter & Sort

- Build the product list in `js/modules/products.js` showing ID, Name, SKU, Category, Price, Stock, Threshold, and Status badge.
- Add live search (name/SKU), category filter, and sorting by price or stock.

### Step 6: Product Management — Add, Edit, Delete & Validation

- Add the Add/Edit Product modal with clear validation (required fields, unique SKU, non-negative numbers).
- Add Delete Product with confirmation modal and activity logging.

### Step 7: Inventory Management & Stock Adjustment History

- Build `js/modules/inventory.js` to highlight Low-Stock and Out-of-Stock products and edit low-stock thresholds.
- Add Increase/Decrease stock buttons with a strict guard: **stock can never become negative**.
- Save and display every stock change in **Stock Adjustment History** and **Activity Log**.

### Step 8: Order Management — Create Order & Stock Deduction

- Build the "Create Order" modal in `js/modules/orders.js` (customer name + multiple product line items).
- Enforce business rules:
  - Block order creation if sufficient stock is unavailable.
  - Automatically deduct product stock when an order is created.

### Step 9: Order Management — Details, Filter, Status & Cancellation Rules

- Add order search, status filtering, and an Order Details modal.
- Enforce business rules:
  - A `Completed` order **cannot** be moved back to `Pending`.
  - Cancelling an order **restores** its stock.
  - Cancelling an already-cancelled order **cannot** restore stock a second time.

### Step 10: Dynamic Dashboard & End-to-End Verification

- Build `js/modules/dashboard.js` to calculate Total Products, Total Orders, Total Revenue, Low-Stock count, Recent Orders, and Top-Selling Products dynamically from live data.
- Verify responsiveness (desktop, tablet, mobile) and test all business rules.

---

## Bonus Features (After Core Is Complete)

### Step 11 (Bonus): Dark Mode

- Enable Tailwind `darkMode: 'class'`, add a Light/Dark toggle button in the header, and persist the theme in `localStorage`.
