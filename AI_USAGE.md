# AI Usage – StockFlow

I used AI as a coding assistant and learning partner while building **StockFlow**. Instead of generating everything at once, I built the project step by step so I could read, test, and understand every file myself.

---

## 1. Meaningful Prompts I Used

1. **Creating a Step-by-Step Plan**

   > _"See the full requirements first and give me a build plan divided into many small steps so I can review and understand each part before moving to the next step. Use Tailwind CSS, a free icon library, and simple junior-friendly Vanilla JS."_
   - Helped me organize the project into clean folders (`js/modules/`, `storage.js`, `utils.js`) and build one feature at a time.

2. **Checking Technology Rules**

   > _"In the requirements txt file it mentioned CSS library or icon library, but we are using Tailwind CSS! So is it a problem?"_
   - Confirmed that Tailwind CSS is a CSS utility library (not a JS framework like React or Vue), so it follows all project rules.

3. **Understanding ES6+ & Function Styles**

   > _"Why didn't you use arrow functions everywhere? Is normal function better when the requirements say Vanilla JavaScript (ES6+)?"_
   - Helped me understand why `function` declarations are often used for main hoisted functions while arrow functions (`=>`) are used for short callbacks like `.map()` and `.forEach()`.

4. **Learning How Libraries & UI Events Work**

   > _"Why do I need `window.lucide.createIcons()` if we already used the CDN?"_
   > _"Why did you add `closeSidebar()` inside the nav button click?"_
   - Learned that Lucide's CDN only loads the library, and `createIcons()` converts `<i data-lucide="...">` tags into SVG icons after JavaScript updates the page. Also learned how `closeSidebar()` improves mobile menu UX.

5. **Debugging Without Auto-Fix**

   > _"Explain what this problem is—don't fix it first, tell me why (`products.js` line 167 says `'}' expected.`)."_
   - Helped me practice finding and understanding syntax errors on my own instead of blindly accepting AI fixes.

6. **Fixing Real Mobile & UI Bugs I Found**
   > _"In mobile view, table columns and status badges are breaking onto two lines—add a minimum width to every table so content shows properly."_
   > _"The toast message is visible on desktop bottom-right, but not visible on mobile/tablet. Let's move it to top-center."_

---

## 2. Examples of AI-Generated Code I Used

### A. Safe `LocalStorage` Loader (`js/storage.js`)

```js
function loadData(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error(`Failed to load ${key}:`, error);
    return fallback;
  }
}
```

Reads saved JSON from `localStorage` and safely returns an empty array (`fallback`) if nothing is saved yet or if JSON is broken.

### B. Unique Category Filter (`js/modules/products.js`)

```js
const categories = ["All", ...new Set(products.map((p) => p.category))].sort(
  (a, b) => (a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)),
);
```

Builds a sorted dropdown list of unique categories while keeping `"All"` at the top.

### C. Double-Cancel Stock Protection (`js/modules/orders.js`)

```js
if (order.status === "Cancelled") {
  showToast("This order is already cancelled.", "error");
  return;
}
```

Prevents cancelling the same order twice so stock is never restored more than once.

---

## 3. Modifications I Made to AI-Generated Code

- **Kept the UI Simple:** I updated `requirements/BUILD_PLAN.md` before coding so the UI stayed clean, standard, and easy to understand rather than overly fancy.
- **Fixed Syntax Error in `js/modules/products.js`:** Removed a leftover unclosed placeholder `.forEach()` block (lines 140–146) after understanding why it broke line 167.
- **Removed Leftover Step 5 Toast:** Spotted an old `"Add Product form will be built in Step 6."` toast still firing inside `#add-product-btn` in `js/modules/products.js` and had it removed.
- **Improved Mobile Responsiveness:** Added minimum column widths (`min-w-[...]`) and `whitespace-nowrap` to all tables and status badges (`products.js`, `inventory.js`, `orders.js`, `dashboard.js`), and moved `#toast-container` in `index.html` to top-center so alerts are clearly visible on mobile and tablet.

---

## 4. How I Tested the Generated Code

- **Browser & Console Testing:** Ran the project on a local server (required for ES6 modules) and checked the browser DevTools console for errors after each step.
- **Responsive Testing:** Tested desktop, tablet, and mobile screen sizes in DevTools, which helped me catch and fix squished table badges and off-screen toast alerts.
- **Feature & Business Rule Testing:**
  - **Products:** Added, edited, and deleted products; tested duplicate SKU error, search, category filter, and sorting.
  - **Inventory:** Tested `+1`, `-1`, and custom stock adjustments; verified stock cannot go below `0`; updated low-stock thresholds; checked Stock Adjustment History.
  - **Orders:** Created multi-item orders and verified stock decreased automatically; tested blocking orders with insufficient stock; verified `Completed` orders cannot go back to `Pending`; tested cancelling an order restores stock once and locks the Cancel button.
  - **Dashboard & Activity Log:** Verified all KPI numbers, Low-Stock alerts, Top-Selling products, Recent Orders, and Activity Logs updated live after every action.

---

## 5. Example of an Incorrect AI Suggestion & How I Handled It

- **What happened:** In **Step 6**, when updating `js/modules/products.js` to wire up the Edit and Delete buttons, the AI's edit accidentally left behind part of the old Step 5 placeholder code without its closing `});`:
  ```js
  wrapper
    .querySelectorAll(".edit-product-btn, .delete-product-btn")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        showToast("Add, Edit, and Delete will be added in Step 6.", "info");
      });
  ```
  This caused a `'}' expected.` syntax error at line 167 (`function validateProductInput`).
- **How I handled it:** Instead of letting the AI auto-fix it right away, I asked it to **explain the error without editing the file**. Once I saw the unclosed `.forEach` block, I removed the leftover lines myself and confirmed the error was gone.
- **Other catches during testing:** Later while testing, I also noticed the AI had left an old Step 5 `showToast` inside `#add-product-btn`, and its initial table and toast CSS didn't fit narrow mobile screens cleanly—I caught both through manual testing and fixed them.
