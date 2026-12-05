// Main application entry point: handles navigation, storage init, and responsive sidebar
import { initStorage, resetDemoData } from "./storage.js";
import { showToast, showConfirm } from "./utils.js";
import { renderDashboardView } from "./modules/dashboard.js";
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

  if (viewName === "dashboard") {
    renderDashboardView(appContent);
    return;
  }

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
