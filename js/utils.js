// Small reusable helper functions used across the app

// Generate a simple unique ID with a prefix, e.g. "PRD-17100000-482"
export function generateId(prefix = "ID") {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${timestamp}-${random}`;
}

// Format a number as US Dollar currency, e.g. "$49.99"
export function formatCurrency(amount) {
  const numericAmount = Number(amount) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(numericAmount);
}

// Format an ISO date string into a readable date and time
export function formatDate(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Show a temporary toast message ("success", "error", or "info")
export function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const styles = {
    success: "bg-green-600 text-white",
    error: "bg-red-600 text-white",
    info: "bg-gray-800 text-white",
  };

  const icons = {
    success: "check-circle",
    error: "alert-circle",
    info: "info",
  };

  const toast = document.createElement("div");
  toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-lg shadow-md text-sm font-medium ${styles[type] || styles.info}`;
  toast.innerHTML = `
    <i data-lucide="${icons[type] || icons.info}" class="w-4 h-4 shrink-0"></i>
    <span class="flex-1">${message}</span>
  `;

  container.appendChild(toast);

  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Auto-remove toast after 3 seconds
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Show a confirmation modal before destructive actions
export function showConfirm(
  title,
  message,
  onConfirm,
  confirmText = "Confirm",
) {
  const modal = document.getElementById("confirm-modal");
  const titleEl = document.getElementById("confirm-title");
  const messageEl = document.getElementById("confirm-message");
  const cancelBtn = document.getElementById("confirm-cancel-btn");
  const okBtn = document.getElementById("confirm-ok-btn");

  titleEl.textContent = title;
  messageEl.textContent = message;
  okBtn.textContent = confirmText;

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  if (window.lucide) {
    window.lucide.createIcons();
  }

  function closeModal() {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    okBtn.onclick = null;
    cancelBtn.onclick = null;
  }

  cancelBtn.onclick = closeModal;

  okBtn.onclick = () => {
    closeModal();
    if (typeof onConfirm === "function") {
      onConfirm();
    }
  };
}

// Reusable HTML for empty states
export function renderEmptyState(iconName, title, subtitle) {
  return `
    <div class="text-center py-12 px-4">
      <div class="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
        <i data-lucide="${iconName}" class="w-6 h-6"></i>
      </div>
      <h3 class="text-sm font-semibold text-gray-900">${title}</h3>
      <p class="mt-1 text-sm text-gray-500">${subtitle}</p>
    </div>
  `;
}

// Reusable HTML for loading states
export function renderLoadingState(message = "Loading...") {
  return `
    <div class="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
      <i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i>
      <span>${message}</span>
    </div>
  `;
}
