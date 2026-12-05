// Dashboard module: calculates live statistics, alerts, and summaries from data
import { getProducts, getOrders } from "../storage.js";
import { formatCurrency, formatDate, renderEmptyState } from "../utils.js";

// Calculate top-selling products from non-cancelled orders
function getTopSellingProducts(orders) {
  const salesMap = new Map();

  orders
    .filter((order) => order.status !== "Cancelled")
    .forEach((order) => {
      order.items.forEach((item) => {
        const existing = salesMap.get(item.productId) || {
          productId: item.productId,
          productName: item.productName,
          unitsSold: 0,
          revenue: 0,
        };
        existing.unitsSold += item.quantity;
        existing.revenue += item.price * item.quantity;
        salesMap.set(item.productId, existing);
      });
    });

  return Array.from(salesMap.values())
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 5);
}

// Get status badge for recent orders
function getOrderStatusBadge(status) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Processing: "bg-blue-50 text-blue-700 border-blue-200",
    Completed: "bg-green-50 text-green-700 border-green-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };
  const cls = styles[status] || "bg-gray-100 text-gray-700 border-gray-200";
  return `<span class="inline-block whitespace-nowrap px-2.5 py-0.5 text-xs font-medium rounded-full border ${cls}">${status}</span>`;
}

// Render the Dashboard view
export function renderDashboardView(container) {
  const products = getProducts();
  const orders = getOrders();

  // Dynamic KPI calculations
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  const lowStockProducts = products
    .filter((p) => p.stock <= p.lowStockThreshold)
    .sort((a, b) => a.stock - b.stock);

  const recentOrders = orders.slice(0, 5);
  const topSellingProducts = getTopSellingProducts(orders);

  container.innerHTML = `
    <div class="space-y-6">
      <!-- KPI Stat Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <!-- Total Products -->
        <div class="bg-white border border-gray-200 rounded-lg p-5 flex items-center justify-between">
          <div>
            <p class="text-xs font-medium text-gray-500 uppercase">Total Products</p>
            <p class="mt-1 text-2xl font-bold text-gray-900">${totalProducts}</p>
          </div>
          <div class="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <i data-lucide="package" class="w-5 h-5"></i>
          </div>
        </div>

        <!-- Total Orders -->
        <div class="bg-white border border-gray-200 rounded-lg p-5 flex items-center justify-between">
          <div>
            <p class="text-xs font-medium text-gray-500 uppercase">Total Orders</p>
            <p class="mt-1 text-2xl font-bold text-gray-900">${totalOrders}</p>
          </div>
          <div class="w-11 h-11 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <i data-lucide="shopping-cart" class="w-5 h-5"></i>
          </div>
        </div>

        <!-- Total Revenue -->
        <div class="bg-white border border-gray-200 rounded-lg p-5 flex items-center justify-between">
          <div>
            <p class="text-xs font-medium text-gray-500 uppercase">Total Revenue</p>
            <p class="mt-1 text-2xl font-bold text-gray-900">${formatCurrency(totalRevenue)}</p>
          </div>
          <div class="w-11 h-11 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
            <i data-lucide="dollar-sign" class="w-5 h-5"></i>
          </div>
        </div>

        <!-- Low-Stock Products -->
        <div class="bg-white border border-gray-200 rounded-lg p-5 flex items-center justify-between">
          <div>
            <p class="text-xs font-medium text-gray-500 uppercase">Low-Stock Alerts</p>
            <p class="mt-1 text-2xl font-bold ${lowStockProducts.length > 0 ? "text-amber-600" : "text-gray-900"}">
              ${lowStockProducts.length}
            </p>
          </div>
          <div class="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <i data-lucide="alert-triangle" class="w-5 h-5"></i>
          </div>
        </div>
      </div>

      <!-- Middle Row: Low-Stock Products & Top-Selling Products -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Low-Stock Products -->
        <div class="bg-white border border-gray-200 rounded-lg">
          <div class="p-4 sm:p-5 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h2 class="text-base font-semibold text-gray-900">Low-Stock Products</h2>
              <p class="text-xs text-gray-500">Items at or below their minimum threshold</p>
            </div>
            <span class="px-2.5 py-0.5 text-xs font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              ${lowStockProducts.length} Alert(s)
            </span>
          </div>

          <div class="divide-y divide-gray-200">
            ${
              lowStockProducts.length === 0
                ? renderEmptyState(
                    "check-circle-2",
                    "All stock levels healthy",
                    "No products are currently below their low-stock threshold.",
                  )
                : lowStockProducts
                    .map((product) => {
                      const isOut = product.stock === 0;
                      return `
                        <div class="p-4 flex items-center justify-between gap-3">
                          <div>
                            <div class="text-sm font-medium text-gray-900">${product.name}</div>
                            <div class="text-xs text-gray-500 font-mono">
                              ${product.sku} &middot; Min: ${product.lowStockThreshold}
                            </div>
                          </div>
                          <span class="inline-block whitespace-nowrap px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                            isOut
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }">
                            ${isOut ? "Out of Stock (0)" : `${product.stock} left`}
                          </span>
                        </div>
                      `;
                    })
                    .join("")
            }
          </div>
        </div>

        <!-- Top-Selling Products -->
        <div class="bg-white border border-gray-200 rounded-lg">
          <div class="p-4 sm:p-5 border-b border-gray-200">
            <h2 class="text-base font-semibold text-gray-900">Top-Selling Products</h2>
            <p class="text-xs text-gray-500">Ranked by total units sold (excluding cancelled orders)</p>
          </div>

          <div class="divide-y divide-gray-200">
            ${
              topSellingProducts.length === 0
                ? renderEmptyState(
                    "trending-up",
                    "No sales data yet",
                    "Create orders to see your best-selling products here.",
                  )
                : topSellingProducts
                    .map(
                      (item, index) => `
                    <div class="p-4 flex items-center justify-between gap-3">
                      <div class="flex items-center gap-3">
                        <span class="w-6 h-6 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold flex items-center justify-center">
                          ${index + 1}
                        </span>
                        <div>
                          <div class="text-sm font-medium text-gray-900">${item.productName}</div>
                          <div class="text-xs text-gray-500">${item.unitsSold} unit(s) sold</div>
                        </div>
                      </div>
                      <span class="text-sm font-semibold text-gray-900">
                        ${formatCurrency(item.revenue)}
                      </span>
                    </div>
                  `,
                    )
                    .join("")
            }
          </div>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="bg-white border border-gray-200 rounded-lg">
        <div class="p-4 sm:p-5 border-b border-gray-200">
          <h2 class="text-base font-semibold text-gray-900">Recent Orders</h2>
          <p class="text-xs text-gray-500">Latest 5 customer orders</p>
        </div>

        ${
          recentOrders.length === 0
            ? renderEmptyState(
                "shopping-cart",
                "No orders yet",
                "Recent customer orders will appear here.",
              )
            : `
          <div class="overflow-x-auto">
            <table class="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr class="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600 uppercase whitespace-nowrap">
                  <th class="py-3 px-4 min-w-[115px]">Order ID</th>
                  <th class="py-3 px-4 min-w-[130px]">Customer</th>
                  <th class="py-3 px-4 min-w-[80px]">Items</th>
                  <th class="py-3 px-4 min-w-[85px]">Total</th>
                  <th class="py-3 px-4 min-w-[110px]">Status</th>
                  <th class="py-3 px-4 min-w-[135px]">Date</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200 text-sm">
                ${recentOrders
                  .map((order) => {
                    const totalQty = order.items.reduce(
                      (sum, i) => sum + i.quantity,
                      0,
                    );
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
    </div>
  `;

  if (window.lucide) {
    window.lucide.createIcons();
  }
}
