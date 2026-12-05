// Product Management module (Step 5: View, Search, Filter, Sort)
import { getProducts } from "../storage.js";
import { formatCurrency, renderEmptyState, showToast } from "../utils.js";

// Current filter and sort state
let searchTerm = "";
let selectedCategory = "All";
let sortBy = "default";

// Determine stock status badge based on stock and threshold
function getStockStatusBadge(product) {
  if (product.stock === 0) {
    return `<span class="px-2.5 py-0.5 text-xs font-medium rounded-full bg-red-50 text-red-700 border border-red-200">Out of Stock</span>`;
  }
  if (product.stock <= product.lowStockThreshold) {
    return `<span class="px-2.5 py-0.5 text-xs font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200">Low Stock</span>`;
  }
  return `<span class="px-2.5 py-0.5 text-xs font-medium rounded-full bg-green-50 text-green-700 border border-green-200">In Stock</span>`;
}

// Apply search, category filter, and sorting
function getFilteredProducts(products) {
  const query = searchTerm.trim().toLowerCase();

  let result = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query);
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Sort a copy so we don't mutate the original order unexpectedly
  if (sortBy === "price-asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    result.sort((a, b) => b.price - a.price);
  } else if (sortBy === "stock-asc") {
    result.sort((a, b) => a.stock - b.stock);
  } else if (sortBy === "stock-desc") {
    result.sort((a, b) => b.stock - a.stock);
  }

  return result;
}

// Render only the table wrapper (keeps search input focused while typing)
function renderProductsTable() {
  const wrapper = document.getElementById("products-table-wrapper");
  const countEl = document.getElementById("products-count");
  if (!wrapper) return;

  const allProducts = getProducts();
  const filtered = getFilteredProducts(allProducts);

  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} of ${allProducts.length} products`;
  }

  if (filtered.length === 0) {
    wrapper.innerHTML = renderEmptyState(
      "package-x",
      "No products found",
      "Try changing your search keyword or category filter.",
    );
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  wrapper.innerHTML = `
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600 uppercase">
            <th class="py-3 px-4">Product</th>
            <th class="py-3 px-4">SKU</th>
            <th class="py-3 px-4">Category</th>
            <th class="py-3 px-4">Price</th>
            <th class="py-3 px-4">Stock</th>
            <th class="py-3 px-4">Status</th>
            <th class="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 text-sm">
          ${filtered
            .map(
              (product) => `
            <tr class="hover:bg-gray-50">
              <td class="py-3 px-4">
                <div class="font-medium text-gray-900">${product.name}</div>
                <div class="text-xs text-gray-500">${product.id}</div>
              </td>
              <td class="py-3 px-4 font-mono text-xs text-gray-700">${product.sku}</td>
              <td class="py-3 px-4 text-gray-700">${product.category}</td>
              <td class="py-3 px-4 font-medium text-gray-900">${formatCurrency(product.price)}</td>
              <td class="py-3 px-4">
                <div class="font-medium text-gray-900">${product.stock}</div>
                <div class="text-xs text-gray-500">Min: ${product.lowStockThreshold}</div>
              </td>
              <td class="py-3 px-4">${getStockStatusBadge(product)}</td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    class="edit-product-btn p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md"
                    data-id="${product.id}"
                    title="Edit product"
                  >
                    <i data-lucide="pencil" class="w-4 h-4"></i>
                  </button>
                  <button
                    class="delete-product-btn p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md"
                    data-id="${product.id}"
                    title="Delete product"
                  >
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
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
  `;

  // Placeholder click handlers until Step 6 adds Add/Edit/Delete modals
  wrapper
    .querySelectorAll(".edit-product-btn, .delete-product-btn")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        showToast("Add, Edit, and Delete will be added in Step 6.", "info");
      });
    });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Render the full Products view
export function renderProductsView(container) {
  const products = getProducts();

  // Build unique sorted category list from existing products
  const categories = ["All", ...new Set(products.map((p) => p.category))].sort(
    (a, b) => (a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)),
  );

  container.innerHTML = `
    <div class="bg-white border border-gray-200 rounded-lg">
      <!-- Top Bar -->
      <div class="p-4 sm:p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-gray-900">Products</h2>
          <p id="products-count" class="text-sm text-gray-500"></p>
        </div>

        <button
          id="add-product-btn"
          class="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
        >
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Add Product</span>
        </button>
      </div>

      <!-- Search, Filter & Sort Controls -->
      <div class="p-4 sm:px-5 border-b border-gray-200 bg-gray-50/50 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <!-- Search -->
        <div class="relative">
          <i data-lucide="search" class="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
          <input
            id="product-search-input"
            type="text"
            value="${searchTerm}"
            placeholder="Search by name or SKU..."
            class="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <!-- Category Filter -->
        <select
          id="product-category-filter"
          class="px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          ${categories
            .map(
              (cat) =>
                `<option value="${cat}" ${selectedCategory === cat ? "selected" : ""}>${
                  cat === "All" ? "All Categories" : cat
                }</option>`,
            )
            .join("")}
        </select>

        <!-- Sort -->
        <select
          id="product-sort-select"
          class="px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="default" ${sortBy === "default" ? "selected" : ""}>Sort: Default</option>
          <option value="price-asc" ${sortBy === "price-asc" ? "selected" : ""}>Price: Low to High</option>
          <option value="price-desc" ${sortBy === "price-desc" ? "selected" : ""}>Price: High to Low</option>
          <option value="stock-asc" ${sortBy === "stock-asc" ? "selected" : ""}>Stock: Low to High</option>
          <option value="stock-desc" ${sortBy === "stock-desc" ? "selected" : ""}>Stock: High to Low</option>
        </select>
      </div>

      <!-- Table Container -->
      <div id="products-table-wrapper"></div>
    </div>
  `;

  // Wire up controls
  document
    .getElementById("product-search-input")
    .addEventListener("input", (e) => {
      searchTerm = e.target.value;
      renderProductsTable();
    });

  document
    .getElementById("product-category-filter")
    .addEventListener("change", (e) => {
      selectedCategory = e.target.value;
      renderProductsTable();
    });

  document
    .getElementById("product-sort-select")
    .addEventListener("change", (e) => {
      sortBy = e.target.value;
      renderProductsTable();
    });

  document.getElementById("add-product-btn").addEventListener("click", () => {
    showToast("Add Product form will be built in Step 6.", "info");
  });

  // Render initial table
  renderProductsTable();
}
