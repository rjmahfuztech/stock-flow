// Inventory Management module: stock levels, adjustments, thresholds, and history
import {
  getProducts,
  saveProducts,
  getStockHistory,
  saveStockHistory,
} from "../storage.js";
import {
  formatDate,
  generateId,
  renderEmptyState,
  showToast,
} from "../utils.js";
import { logActivity } from "./activity.js";

let stockFilter = "All"; // All | Low Stock | Out of Stock | Healthy
let currentContainer = null;

// Shared helper to add a record to stock adjustment history (also used by Orders)
export function recordStockHistory(
  productId,
  productName,
  change,
  previousStock,
  newStock,
  reason,
) {
  const history = getStockHistory();
  history.unshift({
    id: generateId("STK"),
    productId,
    productName,
    change,
    previousStock,
    newStock,
    reason,
    createdAt: new Date().toISOString(),
  });
  saveStockHistory(history);
}

// Adjust stock by a positive or negative amount, preventing negative stock
function adjustStock(productId, changeAmount, reason = "Manual adjustment") {
  if (!changeAmount || !Number.isInteger(changeAmount)) {
    showToast("Adjustment amount must be a non-zero whole number.", "error");
    return false;
  }

  const products = getProducts();
  const product = products.find((p) => p.id === productId);
  if (!product) return false;

  const previousStock = product.stock;
  const newStock = previousStock + changeAmount;

  // Business rule: stock must never become negative
  if (newStock < 0) {
    showToast(
      `Cannot reduce stock below 0 (current stock: ${previousStock}).`,
      "error",
    );
    return false;
  }

  product.stock = newStock;
  saveProducts(products);

  recordStockHistory(
    product.id,
    product.name,
    changeAmount,
    previousStock,
    newStock,
    reason,
  );

  const sign = changeAmount > 0 ? `+${changeAmount}` : `${changeAmount}`;
  logActivity(
    "Inventory",
    `Adjusted stock for "${product.name}" (${sign}) — New stock: ${newStock}`,
  );
  showToast(`Stock updated for ${product.name} (${sign}).`, "success");

  if (currentContainer) {
    renderInventoryView(currentContainer);
  }
  return true;
}

// Update low-stock threshold for a product
function updateThreshold(productId, newThreshold) {
  if (
    isNaN(newThreshold) ||
    newThreshold < 0 ||
    !Number.isInteger(newThreshold)
  ) {
    showToast("Threshold must be a whole number (0 or more).", "error");
    return;
  }

  const products = getProducts();
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  product.lowStockThreshold = newThreshold;
  saveProducts(products);

  logActivity(
    "Inventory",
    `Updated low-stock threshold for "${product.name}" to ${newThreshold}`,
  );
  showToast(`Threshold saved for ${product.name}.`, "success");

  if (currentContainer) {
    renderInventoryView(currentContainer);
  }
}

// Get status badge for stock level
function getStatusBadge(product) {
  if (product.stock === 0) {
    return `<span class="inline-block whitespace-nowrap px-2.5 py-0.5 text-xs font-medium rounded-full bg-red-50 text-red-700 border border-red-200">Out of Stock</span>`;
  }
  if (product.stock <= product.lowStockThreshold) {
    return `<span class="inline-block whitespace-nowrap px-2.5 py-0.5 text-xs font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200">Low Stock</span>`;
  }
  return `<span class="inline-block whitespace-nowrap px-2.5 py-0.5 text-xs font-medium rounded-full bg-green-50 text-green-700 border border-green-200">In Stock</span>`;
}

// Open custom Stock Adjustment Modal (for larger +/- changes and reason)
function openAdjustModal(product) {
  const modal = document.getElementById("adjust-stock-modal");
  const nameEl = document.getElementById("adjust-product-name");
  const currentEl = document.getElementById("adjust-current-stock");
  const form = document.getElementById("adjust-stock-form");
  const errorEl = document.getElementById("adjust-form-error");

  nameEl.textContent = `${product.name} (${product.sku})`;
  currentEl.textContent = product.stock;
  errorEl.classList.add("hidden");
  form.reset();
  form.elements["actionType"].value = "add";
  form.elements["quantity"].value = 1;

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  function closeModal() {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  document.getElementById("close-adjust-modal-btn").onclick = closeModal;
  document.getElementById("cancel-adjust-modal-btn").onclick = closeModal;

  form.onsubmit = (e) => {
    e.preventDefault();
    const actionType = form.elements["actionType"].value;
    const qty = Number(form.elements["quantity"].value);
    const reason =
      form.elements["reason"].value.trim() ||
      (actionType === "add" ? "Manual restock" : "Manual deduction");

    if (isNaN(qty) || qty <= 0 || !Number.isInteger(qty)) {
      errorEl.textContent = "Quantity must be a whole number greater than 0.";
      errorEl.classList.remove("hidden");
      return;
    }

    const changeAmount = actionType === "add" ? qty : -qty;
    if (product.stock + changeAmount < 0) {
      errorEl.textContent = `Cannot remove ${qty} units. Only ${product.stock} in stock.`;
      errorEl.classList.remove("hidden");
      return;
    }

    closeModal();
    adjustStock(product.id, changeAmount, reason);
  };
}

// Render the Inventory Management view
export function renderInventoryView(container) {
  currentContainer = container;
  const products = getProducts();
  const history = getStockHistory();

  // Summary counts
  const outOfStockCount = products.filter((p) => p.stock === 0).length;
  const lowStockCount = products.filter(
    (p) => p.stock > 0 && p.stock <= p.lowStockThreshold,
  ).length;

  // Apply stock filter
  const filteredProducts = products.filter((p) => {
    if (stockFilter === "Out of Stock") return p.stock === 0;
    if (stockFilter === "Low Stock")
      return p.stock > 0 && p.stock <= p.lowStockThreshold;
    if (stockFilter === "Healthy") return p.stock > p.lowStockThreshold;
    return true;
  });

  container.innerHTML = `
    <div class="space-y-6">
      <!-- Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white border border-gray-200 rounded-lg p-4">
          <p class="text-xs font-medium text-gray-500 uppercase">Total SKUs</p>
          <p class="mt-1 text-2xl font-bold text-gray-900">${products.length}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-lg p-4">
          <p class="text-xs font-medium text-amber-600 uppercase">Low Stock</p>
          <p class="mt-1 text-2xl font-bold text-amber-600">${lowStockCount}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-lg p-4">
          <p class="text-xs font-medium text-red-600 uppercase">Out of Stock</p>
          <p class="mt-1 text-2xl font-bold text-red-600">${outOfStockCount}</p>
        </div>
      </div>

      <!-- Current Stock Table -->
      <div class="bg-white border border-gray-200 rounded-lg">
        <div class="p-4 sm:p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 class="text-base font-semibold text-gray-900">Stock Levels &amp; Thresholds</h2>
            <p class="text-sm text-gray-500">Adjust stock quantities or update low-stock alerts.</p>
          </div>

          <select
            id="inventory-filter-select"
            class="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All" ${stockFilter === "All" ? "selected" : ""}>All Products</option>
            <option value="Low Stock" ${stockFilter === "Low Stock" ? "selected" : ""}>Low Stock</option>
            <option value="Out of Stock" ${stockFilter === "Out of Stock" ? "selected" : ""}>Out of Stock</option>
            <option value="Healthy" ${stockFilter === "Healthy" ? "selected" : ""}>In Stock (Healthy)</option>
          </select>
        </div>

        ${
          filteredProducts.length === 0
            ? renderEmptyState(
                "warehouse",
                "No matching products",
                "No products match the selected stock filter.",
              )
            : `
          <div class="overflow-x-auto">
            <table class="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr class="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600 uppercase whitespace-nowrap">
                  <th class="py-3 px-4 min-w-[160px]">Product</th>
                  <th class="py-3 px-4 min-w-[90px]">Current Stock</th>
                  <th class="py-3 px-4 min-w-[115px]">Status</th>
                  <th class="py-3 px-4 min-w-[150px]">Low-Stock Threshold</th>
                  <th class="py-3 px-4 min-w-[140px] text-right">Quick Adjust</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200 text-sm">
                ${filteredProducts
                  .map(
                    (product) => `
                  <tr class="hover:bg-gray-50">
                    <td class="py-3 px-4">
                      <div class="font-medium text-gray-900">${product.name}</div>
                      <div class="text-xs text-gray-500 font-mono">${product.sku}</div>
                    </td>
                    <td class="py-3 px-4 font-semibold text-gray-900">${product.stock}</td>
                    <td class="py-3 px-4">${getStatusBadge(product)}</td>
                    <td class="py-3 px-4">
                      <div class="inline-flex items-center gap-1.5">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value="${product.lowStockThreshold}"
                          data-id="${product.id}"
                          class="threshold-input w-20 px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          data-id="${product.id}"
                          class="save-threshold-btn px-2.5 py-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-md"
                        >
                          Save
                        </button>
                      </div>
                    </td>
                    <td class="py-3 px-4 text-right">
                      <div class="inline-flex items-center gap-1.5">
                        <button
                          data-id="${product.id}"
                          class="dec-stock-btn p-1.5 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                          title="Decrease by 1"
                          ${product.stock === 0 ? "disabled" : ""}
                        >
                          <i data-lucide="minus" class="w-4 h-4"></i>
                        </button>
                        <button
                          data-id="${product.id}"
                          class="inc-stock-btn p-1.5 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
                          title="Increase by 1"
                        >
                          <i data-lucide="plus" class="w-4 h-4"></i>
                        </button>
                        <button
                          data-id="${product.id}"
                          class="open-adjust-btn px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md border border-blue-200"
                        >
                          Adjust
                        </button>
                      </div>
                    </td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        `
        }
      </div>

      <!-- Stock Adjustment History -->
      <div class="bg-white border border-gray-200 rounded-lg">
        <div class="p-4 sm:p-5 border-b border-gray-200">
          <h2 class="text-base font-semibold text-gray-900">Stock Adjustment History</h2>
          <p class="text-sm text-gray-500">Recent stock increases, deductions, and order movements.</p>
        </div>

        ${
          history.length === 0
            ? renderEmptyState(
                "clipboard-list",
                "No stock adjustments yet",
                "Every stock change will be recorded here.",
              )
            : `
          <div class="overflow-x-auto">
            <table class="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr class="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600 uppercase whitespace-nowrap">
                  <th class="py-3 px-4 min-w-[150px]">Product</th>
                  <th class="py-3 px-4 min-w-[80px]">Change</th>
                  <th class="py-3 px-4 min-w-[100px]">Stock Level</th>
                  <th class="py-3 px-4 min-w-[150px]">Reason</th>
                  <th class="py-3 px-4 min-w-[130px]">Date</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200 text-sm">
                ${history
                  .slice(0, 20)
                  .map((entry) => {
                    const isPositive = entry.change > 0;
                    const changeText = isPositive
                      ? `+${entry.change}`
                      : `${entry.change}`;
                    const changeColor = isPositive
                      ? "text-green-700 bg-green-50 border-green-200"
                      : "text-red-700 bg-red-50 border-red-200";
                    return `
                      <tr class="hover:bg-gray-50">
                        <td class="py-3 px-4 font-medium text-gray-900">${entry.productName}</td>
                        <td class="py-3 px-4">
                          <span class="px-2 py-0.5 text-xs font-semibold rounded-full border ${changeColor}">
                            ${changeText}
                          </span>
                        </td>
                        <td class="py-3 px-4 text-gray-700">
                          ${entry.previousStock} &rarr; <span class="font-semibold text-gray-900">${entry.newStock}</span>
                        </td>
                        <td class="py-3 px-4 text-gray-600">${entry.reason}</td>
                        <td class="py-3 px-4 text-xs text-gray-500">${formatDate(entry.createdAt)}</td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        `
        }
      </div>
    </div>

    <!-- Custom Stock Adjustment Modal -->
    <div
      id="adjust-stock-modal"
      class="fixed inset-0 z-50 hidden items-center justify-center bg-black/50 p-4"
    >
      <div class="bg-white rounded-lg border border-gray-200 shadow-lg max-w-md w-full p-6">
        <div class="flex items-center justify-between pb-3 border-b border-gray-200">
          <h3 class="text-base font-semibold text-gray-900">Adjust Stock</h3>
          <button
            id="close-adjust-modal-btn"
            type="button"
            class="p-1 text-gray-400 hover:text-gray-600 rounded-md"
          >
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <form id="adjust-stock-form" class="mt-4 space-y-4">
          <div class="p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm">
            <div id="adjust-product-name" class="font-medium text-gray-900"></div>
            <div class="text-gray-600 mt-0.5">
              Current Stock: <span id="adjust-current-stock" class="font-semibold text-gray-900"></span>
            </div>
          </div>

          <div
            id="adjust-form-error"
            class="hidden p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
          ></div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Action</label>
              <select
                name="actionType"
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="add">Add Stock (+)</option>
                <option value="remove">Remove Stock (-)</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
              <input
                name="quantity"
                type="number"
                min="1"
                step="1"
                value="1"
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Reason (Optional)</label>
            <input
              name="reason"
              type="text"
              placeholder="e.g. Supplier restock, Damaged item"
              class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div class="pt-2 flex justify-end gap-2">
            <button
              id="cancel-adjust-modal-btn"
              type="button"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Apply Adjustment
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Wire up filter
  document
    .getElementById("inventory-filter-select")
    .addEventListener("change", (e) => {
      stockFilter = e.target.value;
      renderInventoryView(container);
    });

  // Wire up -1 / +1 / Adjust buttons
  container.querySelectorAll(".dec-stock-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      adjustStock(btn.dataset.id, -1, "Quick decrease (-1)");
    });
  });

  container.querySelectorAll(".inc-stock-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      adjustStock(btn.dataset.id, 1, "Quick increase (+1)");
    });
  });

  container.querySelectorAll(".open-adjust-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const product = products.find((p) => p.id === btn.dataset.id);
      if (product) openAdjustModal(product);
    });
  });

  // Wire up Save Threshold buttons
  container.querySelectorAll(".save-threshold-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const input = container.querySelector(
        `.threshold-input[data-id="${id}"]`,
      );
      if (input) {
        updateThreshold(id, Number(input.value));
      }
    });
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}
