// Main application entry point: handles navigation and responsive sidebar

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  products: 'Product Management',
  inventory: 'Inventory Management',
  orders: 'Order Management',
  activity: 'Activity Log',
};

let currentView = 'dashboard';

// DOM Elements
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const openSidebarBtn = document.getElementById('open-sidebar-btn');
const closeSidebarBtn = document.getElementById('close-sidebar-btn');
const pageTitle = document.getElementById('page-title');
const appContent = document.getElementById('app-content');
const navButtons = document.querySelectorAll('.nav-btn');

// Open mobile sidebar
function openSidebar() {
  sidebar.classList.remove('-translate-x-full');
  sidebarOverlay.classList.remove('hidden');
}

// Close mobile sidebar
function closeSidebar() {
  sidebar.classList.add('-translate-x-full');
  sidebarOverlay.classList.add('hidden');
}

// Highlight the active navigation button
function updateActiveNav(viewName) {
  navButtons.forEach((btn) => {
    const isActive = btn.dataset.view === viewName;
    if (isActive) {
      btn.classList.add('bg-blue-50', 'text-blue-600');
      btn.classList.remove('text-gray-600', 'hover:bg-gray-100');
    } else {
      btn.classList.remove('bg-blue-50', 'text-blue-600');
      btn.classList.add('text-gray-600', 'hover:bg-gray-100');
    }
  });
}

// Render the selected view (placeholder until each module is built)
function renderView(viewName) {
  currentView = viewName;
  pageTitle.textContent = PAGE_TITLES[viewName] || 'Dashboard';
  updateActiveNav(viewName);

  appContent.innerHTML = `
    <div class="bg-white border border-gray-200 rounded-lg p-6">
      <h2 class="text-lg font-semibold text-gray-800 mb-2">${PAGE_TITLES[viewName]}</h2>
      <p class="text-sm text-gray-600">
        This section is ready. We will build its features in the upcoming steps.
      </p>
    </div>
  `;

  // Refresh Lucide icons after updating HTML
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Setup event listeners
function initApp() {
  openSidebarBtn.addEventListener('click', openSidebar);
  closeSidebarBtn.addEventListener('click', closeSidebar);
  sidebarOverlay.addEventListener('click', closeSidebar);

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const viewName = btn.dataset.view;
      renderView(viewName);
      closeSidebar();
    });
  });

  // Load default view on startup
  renderView(currentView);
}

initApp();
