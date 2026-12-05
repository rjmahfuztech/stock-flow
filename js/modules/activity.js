// Activity Log module: records and displays important system actions
import { getActivityLog, saveActivityLog } from "../storage.js";
import { generateId, formatDate, renderEmptyState } from "../utils.js";

// Track current filter selection
let selectedType = "All";

// Record a new activity entry (called by Products, Inventory, and Orders modules)
export function logActivity(type, description) {
  const logs = getActivityLog();
  const newEntry = {
    id: generateId("ACT"),
    type,
    description,
    createdAt: new Date().toISOString(),
  };

  // Put newest activity at the top
  logs.unshift(newEntry);
  saveActivityLog(logs);
}

// Pick badge colors based on activity type
function getTypeBadgeClass(type) {
  const styles = {
    Product: "bg-blue-50 text-blue-700 border-blue-200",
    Inventory: "bg-amber-50 text-amber-700 border-amber-200",
    Order: "bg-green-50 text-green-700 border-green-200",
  };
  return styles[type] || "bg-gray-100 text-gray-700 border-gray-200";
}

// Render the Activity Log view
export function renderActivityView(container) {
  const allLogs = getActivityLog();

  const filteredLogs =
    selectedType === "All"
      ? allLogs
      : allLogs.filter((log) => log.type === selectedType);

  container.innerHTML = `
    <div class="bg-white border border-gray-200 rounded-lg">
      <!-- Header & Filter -->
      <div class="p-4 sm:p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-gray-900">System Activity</h2>
          <p class="text-sm text-gray-500">
            Showing ${filteredLogs.length} of ${allLogs.length} recorded actions
          </p>
        </div>

        <div class="flex items-center gap-2">
          <label for="activity-filter" class="text-sm text-gray-600">Filter:</label>
          <select
            id="activity-filter"
            class="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All" ${selectedType === "All" ? "selected" : ""}>All Actions</option>
            <option value="Product" ${selectedType === "Product" ? "selected" : ""}>Product</option>
            <option value="Inventory" ${selectedType === "Inventory" ? "selected" : ""}>Inventory</option>
            <option value="Order" ${selectedType === "Order" ? "selected" : ""}>Order</option>
          </select>
        </div>
      </div>

      <!-- Activity List -->
      <div class="divide-y divide-gray-200">
        ${
          filteredLogs.length === 0
            ? renderEmptyState(
                "history",
                "No activity found",
                "Actions like adding products, adjusting stock, and managing orders will appear here.",
              )
            : filteredLogs
                .map(
                  (log) => `
                <div class="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div class="flex items-start sm:items-center gap-3">
                    <span class="px-2.5 py-0.5 text-xs font-medium rounded-full border shrink-0 ${getTypeBadgeClass(log.type)}">
                      ${log.type}
                    </span>
                    <p class="text-sm text-gray-800">${log.description}</p>
                  </div>
                  <span class="text-xs text-gray-500 shrink-0">
                    ${formatDate(log.createdAt)}
                  </span>
                </div>
              `,
                )
                .join("")
        }
      </div>
    </div>
  `;

  // Re-render when filter changes
  const filterSelect = document.getElementById("activity-filter");
  if (filterSelect) {
    filterSelect.addEventListener("change", (e) => {
      selectedType = e.target.value;
      renderActivityView(container);
    });
  }

  if (window.lucide) {
    window.lucide.createIcons();
  }
}
