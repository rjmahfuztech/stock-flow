// Order Management module (Step 8: Orders List, Create Order & Stock Deduction)
import { getOrders, saveOrders, getProducts, saveProducts } from "../storage.js";
import {
  formatCurrency,
  formatDate,
  generateId,
  renderEmptyState,
  showToast,
} from "../utils.js";
import { logActivity } from "./activity.js";
import { recordStockHistory } from "./inventory.js";

let currentContainer = null;

// Return badge styles based on order status
function getOrderStatusBadge(status) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Processing: "bg-blue-50 text-blue-700 border-blue-200",
    Completed: "bg-green-50 text-green-700 border-green-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };
  const cls = styles[status] || "bg-gray-100 text-gray-700 border-gray-200";
  return `<span class="px-2.5 py-0.5 text-xs font-medium rounded-full border ${cls}">${status}</span>`;
}

// Build one product line-item row for the Create Order modal
function createOrderItemRow(products) {
  const row = document.createElement("div");
  row.className = "order-item-row flex flex-col sm:flex-row gap-2 items-stretch sm:items-center";

  const productOptions = products
    .map(
      (p) =>
        `<option value="${p.id}" ${p.stock === 0 ? "disabled" : ""}>
          ${p.name} (${formatCurrency(p.price)}) — Stock: ${p.stock}
        </option>`
    )
    .join("");

  row.innerHTML = `
    <select
      class="order-product-select flex-1 px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="">-- Select a product --</option>
      ${productOptions}
    </select>
    <input
      type="number"
      min="1"
      step="1"
      value="1"
      class="order-qty-input w-full sm:w-24 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      placeholder="Qty"
    />
    <button
      type="button"
      class="remove-item-btn p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg self-end sm:self-center"
      title="Remove item"
    >
      <i data-lucide="trash-2" class="w-4 h-4"></i>
    </button>
  `;

  return row;
}

// Open Create Order Modal
function openCreateOrderModal() {
  const products = getProducts();
  const modal = document.getElementById("create-order-modal");
  const form = document.getElementById("create-order-form");
  const itemsContainer = document.getElementById("order-items-container");
  const totalEl = document.getElementById("create-order-total");
  const errorEl = document.getElementById("create-order-error");

  form.reset();
  errorEl.classList.add("hidden");
  errorEl.textContent = "";
  itemsContainer.innerHTML = "";

  // Calculate live order total whenever product or quantity changes
  function updateOrderTotal() {
    let total = 0;
    itemsContainer.querySelectorAll(".order-item-row").forEach((row) => {
      const productId = row.querySelector(".order-product-select").value;
      const qty = Number(row.querySelector(".order-qty-input").value) || 0;
      const product = products.find((p) => p.id === productId);
      if (product && qty > 0) {
        total += product.price * qty;
      }
    });
    totalEl.textContent = formatCurrency(total);
  }

  // Add a new item row and attach listeners
  function addRow() {
    const row = createOrderItemRow(products);
    itemsContainer.appendChild(row);

    row.querySelector(".order-product-select").addEventListener("change", updateOrderTotal);
    row.querySelector(".order-qty-input").addEventListener("input", updateOrderTotal);
    row.querySelector(".remove-item-btn").addEventListener("click", () => {
      if (itemsContainer.querySelectorAll(".order-item-row").length > 1) {
        row.remove();
        updateOrderTotal();
      } else {
        showToast("An order must have at least one item.", "error");
      }
    });

    if (window.lucide) window.lucide.createIcons();
    updateOrderTotal();
  }

  // Start with 1 empty item row
  addRow();

  document.getElementById("add-order-item-btn").onclick = addRow;

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  function closeModal() {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  document.getElementById("close-order-modal-btn").onclick = closeModal;
  document.getElementById("cancel-order-modal-btn").onclick = closeModal;

  form.onsubmit = (e) => {
    e.preventDefault();
    errorEl.classList.add("hidden");

    const customerName = form.elements["customerName"].value.trim();
    const status = form.elements["status"].value;

    if (!customerName) {
      errorEl.textContent = "Customer name is required.";
      errorEl.classList.remove("hidden");
      return;
    }

    // Collect and merge duplicate product selections
    const requestedMap = new Map();
    const rows = itemsContainer.querySelectorAll(".order-item-row");

    for (const row of rows) {
      const productId = row.querySelector(".order-product-select").value;
      const qty = Number(row.querySelector(".order-qty-input").value);

      if (!productId) {
        errorEl.textContent = "Please select a product for every row.";
        errorEl.classList.remove("hidden");
        return;
      }
      if (isNaN(qty) || qty <= 0 || !Number.isInteger(qty)) {
        errorEl.textContent = "Quantity must be a whole number greater than 0.";
        errorEl.classList.remove("hidden");
        return;
      }

      requestedMap.set(productId, (requestedMap.get(productId) || 0) + qty);
    }

    // Load fresh products from storage and validate stock availability
    const freshProducts = getProducts();
    const orderItems = [];
    let orderTotal = 0;

    for (const [productId, qty] of requestedMap.entries()) {
      const product = freshProducts.find((p) => p.id === productId);
      if (!product) {
        errorEl.textContent = "One of the selected products no longer exists.";
        errorEl.classList.remove("hidden");
        return;
      }

      // Business rule: block order if sufficient stock is unavailable
      if (qty > product.stock) {
        errorEl.textContent = `Insufficient stock for "${product.name}" (requested: ${qty}, available: ${product.stock}).`;
        errorEl.classList.remove("hidden");
        return;
      }

      orderItems.push({
        productId: product.id,
        productName: product.name,
        quantity: qty,
        price: product.price,
      });
      orderTotal += product.price * qty;
    }

    const orderId = generateId("ORD");

    // Business rule: automatically reduce product stock
    for (const item of orderItems) {
      const product = freshProducts.find((p) => p.id === item.productId);
      const previousStock = product.stock;
      const newStock = previousStock - item.quantity;
      product.stock = newStock;

      recordStockHistory(
        product.id,
        product.name,
        -item.quantity,
        previousStock,
        newStock,
        `Order ${orderId} created`
      );
    }
    saveProducts(freshProducts);

    // Save the new order
    const orders = getOrders();
    orders.unshift({
      id: orderId,
      customerName,
      items: orderItems,
      total: Number(orderTotal.toFixed(2)),
      status,
      createdAt: new Date().toISOString(),
    });
    saveOrders(orders);

    logActivity(
      "Order",
      `Order ${orderId} created for ${customerName} (${formatCurrency(orderTotal)})`
    );
    showToast(`Order ${orderId} created and stock updated.`, "success");

    closeModal();
    if (currentContainer) {
      renderOrdersView(currentContainer);
    }
  };
}

// Render the Orders view
export function renderOrdersView(container) {
  currentContainer = container;
  const orders = getOrders();

  container.innerHTML = `
    <div class="bg-white border border-gray-200 rounded-lg">
      <!-- Top Bar -->
      <div class="p-4 sm:p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-gray-900">Orders</h2>
          <p class="text-sm text-gray-500">Total ${orders.length} customer orders</p>
        </div>

        <button
          id="open-create-order-btn"
          class="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
        >
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Create Order</span>
        </button>
      </div>

      <!-- Orders Table -->
      ${
        orders.length === 0
          ? renderEmptyState(
              "shopping-cart",
              "No orders yet",
              "Create your first customer order to start tracking sales and stock."
            )
          : `
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600 uppercase">
                <th class="py-3 px-4">Order ID</th>
                <th class="py-3 px-4">Customer</th>
                <th class="py-3 px-4">Items</th>
                <th class="py-3 px-4">Total</th>
                <th class="py-3 px-4">Status</th>
                <th class="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 text-sm">
              ${orders
                .map((order) => {
                  const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);
                  return `
                    <tr class="hover:bg-gray-50">
                      <td class="py-3 px-4 font-mono text-xs font-semibold text-gray-900">${order.id}</td>
                      <td class="py-3 px-4 font-medium text-gray-900">${order.customerName}</td>
                      <td class="py-3 px-4 text-gray-600">${totalQty} item(s)</td>
                      <td class="py-3 px-4 font-semibold text-gray-900">${formatCurrency(order.total)}</td>
                      <td class="py-3 px-4">${getOrderStatusBadge(order.status)}</td>
                      <td class="py-3 px-4 text-xs text-gray-500">${formatDate(order.createdAt)}</td>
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

    <!-- Create Order Modal -->
    <div
      id="create-order-modal"
      class="fixed inset-0 z-50 hidden items-center justify-center bg-black/50 p-4"
    >
      <div class="bg-white rounded-lg border border-gray-200 shadow-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-3 border-b border-gray-200">
          <h3 class="text-base font-semibold text-gray-900">Create Customer Order</h3>
          <button
            id="close-order-modal-btn"
            type="button"
            class="p-1 text-gray-400 hover:text-gray-600 rounded-md"
          >
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <form id="create-order-form" class="mt-4 space-y-4">
          <div
            id="create-order-error"
            class="hidden p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
          ></div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
              <input
                name="customerName"
                type="text"
                placeholder="e.g. John Doe"
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Initial Status</label>
              <select
                name="status"
                class="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
              </select>
            </div>
          </div>

          <!-- Order Line Items -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="text-sm font-medium text-gray-700">Order Items</label>
              <button
                id="add-order-item-btn"
                type="button"
                class="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                <span>Add Item</span>
              </button>
            </div>
            <div id="order-items-container" class="space-y-2"></div>
          </div>

          <!-- Total & Actions -->
          <div class="pt-3 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div class="text-sm text-gray-700">
              Order Total: <span id="create-order-total" class="text-lg font-bold text-gray-900">$0.00</span>
            </div>

            <div class="flex justify-end gap-2">
              <button
                id="cancel-order-modal-btn"
                type="button"
                class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Place Order
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `;

  document
    .getElementById("open-create-order-btn")
    .addEventListener("click", openCreateOrderModal);

  if (window.lucide) {
    window.lucide.createIcons();
  }
}
