# StockFlow – Inventory & Order Management System

A responsive Inventory and Order Management web app built with **HTML5**, **Tailwind CSS**, **Lucide Icons**, and **Vanilla JavaScript (ES6+)** using `localStorage`.

## How to Download & Run

### 1. Download or Clone the Project
```bash
git clone https://github.com/rjmahfuztech/stock-flow.git
cd stock-flow
```
*(Or click **Code → Download ZIP** on GitHub, extract it, and open the `stock-flow` folder in VS Code.)*

### 2. Run the Project
Because this project uses ES6 JavaScript modules (`type="module"`), open it using a local server instead of double-clicking `index.html`:

1. Open the `stock-flow` folder in **VS Code**.
2. Install the **Live Server** extension (if not already installed).
3. Right-click `index.html` and click **Open with Live Server**.

---

## Project Structure

```text
stock-flow/
├── index.html                 # Main layout shell, modals & script entry
├── css/
│   └── styles.css             # Custom scrollbar & dark mode surface styles
├── js/
│   ├── app.js                 # App startup, navigation, theme toggle, demo reset
│   ├── storage.js             # LocalStorage helpers & starter demo data
│   ├── utils.js               # IDs, formatting, toasts, confirm modal, empty states
│   └── modules/
│       ├── dashboard.js       # Live KPIs, low-stock alerts, recent & top products
│       ├── products.js        # Product CRUD, search, filter, sort, validation
│       ├── inventory.js       # Stock +/- adjustments, thresholds, adjustment history
│       ├── orders.js          # Create/view/filter orders, status & cancel rules
│       └── activity.js        # Timestamped activity log & filter
├── requirements/
│   └── BUILD_PLAN.md
├── AI_USAGE.md
└── README.md
```

---

## Features

- **Dashboard:** Live Total Products, Total Orders, Total Revenue, Low-Stock Alerts, Top-Selling Products, and Recent Orders.
- **Product Management:** Add, edit, and delete products with SKU uniqueness & form validation, search, category filter, and price/stock sorting.
- **Inventory Management:** Increase/decrease stock (never goes below 0), configure low-stock thresholds, and view Stock Adjustment History.
- **Order Management:** Create multi-item orders with automatic stock deduction, block orders when stock is insufficient, prevent moving Completed orders back to Pending, and restore stock once on cancellation.
- **Activity Log:** Records Product, Inventory, and Order actions with timestamps and filtering.
- **UI/UX:** Responsive layout (desktop, tablet, mobile), Dark Mode toggle, confirmation modals, toast alerts, and Reset Demo Data.
