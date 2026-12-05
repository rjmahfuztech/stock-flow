// Main application entry point: handles navigation, storage init, and responsive sidebar
import {
  initStorage,
  resetDemoData,
  getProducts,
  getOrders,
  getActivityLog,
} from "./storage.js";
import { showToast, showConfirm } from "./utils.js";
import { renderActivityView } from "./modules/activity.js";
import { renderProductsView } from "./modules/products.js";
import { renderInventoryView } from "./modules/inventory.js";
import { renderOrdersView } from "./modules/orders.js";

const PAGE_TITLES = {
  dashboard: "Dashboard",
  products: "Product Management",
  inventory: "Inventory Management",
  orders: "Order Management",
  activity: "Activity Log",
};

let currentView = "dashboard";

// DOM Elements
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebar-overlay");
const openSidebarBtn = document.getElementById("open-sidebar-btn");
const closeSidebarBtn = document.getElementById("close-sidebar-btn");
const pageTitle = document.getElementById("page-title");
const appContent = document.getElementById("app-content");
const navButtons = document.querySelectorAll(".nav-btn");
const resetDemoBtn = document.getElementById("reset-demo-btn");

// Open mobile sidebar
function openSidebar() {
  sidebar.classList.remove("-translate-x-full");
  sidebarOverlay.classList.remove("hidden");
}

// Close mobile sidebar
function closeSidebar() {
  sidebar.classList.add("-translate-x-full");
  sidebarOverlay.classList.add("hidden");
}

// Highlight the active navigation button
function updateActiveNav(viewName) {
  navButtons.forEach((btn) => {
    const isActive = btn.dataset.view === viewName;
    if (isActive) {
      btn.classList.add("bg-blue-50", "text-blue-600");
      btn.classList.remove("text-gray-600", "hover:bg-gray-100");
    } else {
      btn.classList.remove("bg-blue-50", "text-blue-600");
      btn.classList.add("text-gray-600", "hover:bg-gray-100");
    }
  });
}

// Render the selected view
function renderView(viewName) {
  currentView = viewName;
  pageTitle.textContent = PAGE_TITLES[viewName] || "Dashboard";
  updateActiveNav(viewName);

  if (viewName === "products") {
    renderProductsView(appContent);
    return;
  }

  if (viewName === "inventory") {
    renderInventoryView(appContent);
    return;
  }

  if (viewName === "orders") {
    renderOrdersView(appContent);
    return;
  }

  if (viewName === "activity") {
    renderActivityView(appContent);
    return;
  }

  const productCount = getProducts().length;
  const orderCount = getOrders().length;
  const logCount = getActivityLog().length;

  appContent.innerHTML = `
    <div class="bg-white border border-gray-200 rounded-lg p-6">
      <h2 class="text-lg font-semibold text-gray-800 mb-2">${PAGE_TITLES[viewName]}</h2>
      <p class="text-sm text-gray-600 mb-4">
        LocalStorage is initialized! Current stored records:
      </p>
      <div class="flex flex-wrap gap-3 text-sm">
        <span class="px-3 py-1 bg-blue-50 text-blue-700 rounded-md font-medium">Products: ${productCount}</span>
        <span class="px-3 py-1 bg-green-50 text-green-700 rounded-md font-medium">Orders: ${orderCount}</span>
        <span class="px-3 py-1 bg-gray-100 text-gray-700 rounded-md font-medium">Activity Logs: ${logCount}</span>
      </div>
    </div>
  `;

  // Refresh Lucide icons after updating HTML
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Setup event listeners
function initApp() {
  initStorage();

  openSidebarBtn.addEventListener("click", openSidebar);
  closeSidebarBtn.addEventListener("click", closeSidebar);
  sidebarOverlay.addEventListener("click", closeSidebar);

  resetDemoBtn.addEventListener("click", () => {
    showConfirm(
      "Reset Demo Data",
      "This will replace all current products, orders, and logs with the initial sample data. Continue?",
      () => {
        resetDemoData();
        renderView(currentView);
        showToast("Demo data restored successfully.", "success");
      },
      "Reset Data",
    );
  });

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const viewName = btn.dataset.view;
      renderView(viewName);
      closeSidebar();
    });
  });

  // Load default view on startup
  renderView(currentView);
}

initApp();
