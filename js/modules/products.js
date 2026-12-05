// Product Management module (View, Search, Filter, Sort, Add, Edit, Delete)
import { getProducts, saveProducts } from "../storage.js";
import {
  formatCurrency,
  generateId,
  renderEmptyState,
  showConfirm,
  showToast,
} from "../utils.js";
import { logActivity } from "./activity.js";

// Keep reference to main container for full re-renders after Add/Edit/Delete
let currentContainer = null;

// Current filter and sort state
let searchTerm = "";
let selectedCategory = "All";
let sortBy = "default";

// Determine stock status badge based on stock and threshold
function getStockStatusBadge(product) {
  if (product.stock === 0) {
    return `<span class="inline-block whitespace-nowrap px-2.5 py-0.5 text-xs font-medium rounded-full bg-red-50 text-red-700 border border-red-200">Out of Stock</span>`;
  }
  if (product.stock <= product.lowStockThreshold) {
    return `<span class="inline-block whitespace-nowrap px-2.5 py-0.5 text-xs font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200">Low Stock</span>`;
  }
  return `<span class="inline-block whitespace-nowrap px-2.5 py-0.5 text-xs font-medium rounded-full bg-green-50 text-green-700 border border-green-200">In Stock</span>`;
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
      <table class="w-full min-w-[720px] text-left border-collapse">
        <thead>
          <tr class="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600 uppercase whitespace-nowrap">
            <th class="py-3 px-4 min-w-[160px]">Product</th>
            <th class="py-3 px-4 min-w-[90px]">SKU</th>
            <th class="py-3 px-4 min-w-[100px]">Category</th>
            <th class="py-3 px-4 min-w-[85px]">Price</th>
            <th class="py-3 px-4 min-w-[85px]">Stock</th>
            <th class="py-3 px-4 min-w-[115px]">Status</th>
            <th class="py-3 px-4 min-w-[90px] text-right">Actions</th>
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
              <td class="py-3 px-4 font-mono text-xs text-gray-700 whitespace-nowrap">${product.sku}</td>
              <td class="py-3 px-4 text-gray-700 whitespace-nowrap">${product.category}</td>
              <td class="py-3 px-4 font-medium text-gray-900 whitespace-nowrap">${formatCurrency(product.price)}</td>
              <td class="py-3 px-4 whitespace-nowrap">
                <div class="font-medium text-gray-900">${product.stock}</div>
                <div class="text-xs text-gray-500">Min: ${product.lowStockThreshold}</div>
              </td>
              <td class="py-3 px-4 whitespace-nowrap">${getStockStatusBadge(product)}</td>
              <td class="py-3 px-4 text-right whitespace-nowrap">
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

  // Wire up Edit and Delete buttons for each row
  wrapper.querySelectorAll(".edit-product-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const product = allProducts.find((p) => p.id === btn.dataset.id);
      if (product) openProductModal(product);
    });
  });

  wrapper.querySelectorAll(".delete-product-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      handleDeleteProduct(btn.dataset.id);
    });
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Validate product form fields and return an error message (or null if valid)
function validateProductInput(data, editingId = null) {
  if (!data.name) return "Product name is required.";
  if (!data.sku) return "SKU is required.";
  if (!data.category) return "Category is required.";

  if (isNaN(data.price) || data.price <= 0) {
    return "Price must be a number greater than 0.";
  }
  if (isNaN(data.stock) || data.stock < 0 || !Number.isInteger(data.stock)) {
    return "Stock quantity must be a whole number (0 or more).";
  }
  if (
    isNaN(data.lowStockThreshold) ||
    data.lowStockThreshold < 0 ||
    !Number.isInteger(data.lowStockThreshold)
  ) {
    return "Low-stock threshold must be a whole number (0 or more).";
  }

  // Check SKU uniqueness (ignore the current product when editing)
  const products = getProducts();
  const duplicateSku = products.find(
    (p) => p.sku.toLowerCase() === data.sku.toLowerCase() && p.id !== editingId,
  );
  if (duplicateSku) {
    return `SKU "${data.sku}" is already used by "${duplicateSku.name}".`;
  }

  return null;
}

// Open Add/Edit Product Modal
function openProductModal(productToEdit = null) {
  const modal = document.getElementById("product-modal");
  const titleEl = document.getElementById("product-modal-title");
  const form = document.getElementById("product-form");
  const errorEl = document.getElementById("product-form-error");

  const isEditing = Boolean(productToEdit);
  titleEl.textContent = isEditing ? "Edit Product" : "Add New Product";
  errorEl.classList.add("hidden");
  errorEl.textContent = "";

  // Fill form values (empty for Add, existing values for Edit)
  form.elements["name"].value = isEditing ? productToEdit.name : "";
  form.elements["sku"].value = isEditing ? productToEdit.sku : "";
  form.elements["category"].value = isEditing ? productToEdit.category : "";
  form.elements["price"].value = isEditing ? productToEdit.price : "";
  form.elements["stock"].value = isEditing ? productToEdit.stock : 0;
  form.elements["lowStockThreshold"].value = isEditing
    ? productToEdit.lowStockThreshold
    : 5;

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  function closeModal() {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  document.getElementById("close-product-modal-btn").onclick = closeModal;
  document.getElementById("cancel-product-modal-btn").onclick = closeModal;

  form.onsubmit = (e) => {
    e.preventDefault();

    const formData = {
      name: form.elements["name"].value.trim(),
      sku: form.elements["sku"].value.trim().toUpperCase(),
      category: form.elements["category"].value.trim(),
      price: Number(form.elements["price"].value),
      stock: Number(form.elements["stock"].value),
      lowStockThreshold: Number(form.elements["lowStockThreshold"].value),
    };

    const errorMessage = validateProductInput(
      formData,
      isEditing ? productToEdit.id : null,
    );

    if (errorMessage) {
      errorEl.textContent = errorMessage;
      errorEl.classList.remove("hidden");
      return;
    }

    const products = getProducts();

    if (isEditing) {
      const updatedProducts = products.map((p) =>
        p.id === productToEdit.id ? { ...p, ...formData } : p,
      );
      saveProducts(updatedProducts);
      logActivity(
        "Product",
        `Updated product "${formData.name}" (${formData.sku})`,
      );
      showToast("Product updated successfully.", "success");
    } else {
      const newProduct = {
        id: generateId("PRD"),
        ...formData,
        createdAt: new Date().toISOString(),
      };
      products.unshift(newProduct);
      saveProducts(products);
      logActivity(
        "Product",
        `Added new product "${formData.name}" (${formData.sku})`,
      );
      showToast("Product added successfully.", "success");
    }

    closeModal();
    if (currentContainer) {
      renderProductsView(currentContainer);
    }
  };
}

// Delete a product after user confirmation
function handleDeleteProduct(productId) {
  const products = getProducts();
  const target = products.find((p) => p.id === productId);
  if (!target) return;

  showConfirm(
    "Delete Product",
    `Are you sure you want to delete "${target.name}" (${target.sku})? This action cannot be undone.`,
    () => {
      const remaining = products.filter((p) => p.id !== productId);
      saveProducts(remaining);
      logActivity(
        "Product",
        `Deleted product "${target.name}" (${target.sku})`,
      );
      showToast("Product deleted.", "success");

      if (currentContainer) {
        renderProductsView(currentContainer);
      }
    },
    "Delete",
  );
}

// Render the full Products view
export function renderProductsView(container) {
  currentContainer = container;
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

    <!-- Add / Edit Product Modal -->
    <div
      id="product-modal"
      class="fixed inset-0 z-50 hidden items-center justify-center bg-black/50 p-4"
    >
      <div class="bg-white rounded-lg border border-gray-200 shadow-lg max-w-lg w-full p-6">
        <div class="flex items-center justify-between pb-3 border-b border-gray-200">
          <h3 id="product-modal-title" class="text-base font-semibold text-gray-900">
            Add New Product
          </h3>
          <button
            id="close-product-modal-btn"
            type="button"
            class="p-1 text-gray-400 hover:text-gray-600 rounded-md"
          >
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <form id="product-form" class="mt-4 space-y-4">
          <!-- Validation Error Box -->
          <div
            id="product-form-error"
            class="hidden p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
          ></div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
            <input
              name="name"
              type="text"
              placeholder="e.g. Wireless Keyboard"
              class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">SKU</label>
              <input
                name="sku"
                type="text"
                placeholder="e.g. WK-007"
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <input
                name="category"
                type="text"
                list="category-suggestions"
                placeholder="e.g. Electronics"
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <datalist id="category-suggestions">
                ${categories
                  .filter((c) => c !== "All")
                  .map((c) => `<option value="${c}"></option>`)
                  .join("")}
              </datalist>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Stock Qty</label>
              <input
                name="stock"
                type="number"
                min="0"
                step="1"
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Low-Stock Min</label>
              <input
                name="lowStockThreshold"
                type="number"
                min="0"
                step="1"
                class="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div class="pt-2 flex justify-end gap-2">
            <button
              id="cancel-product-modal-btn"
              type="button"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Save Product
            </button>
          </div>
        </form>
      </div>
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
    openProductModal(null);
  });

  // Render initial table
  renderProductsTable();
}
