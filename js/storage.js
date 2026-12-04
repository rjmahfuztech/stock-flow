// Handles all LocalStorage reading, writing, and starter demo data

const STORAGE_KEYS = {
  products: "stockflow_products",
  orders: "stockflow_orders",
  stockHistory: "stockflow_stock_history",
  activityLog: "stockflow_activity_log",
};

// Starter sample data so the app is ready to test on first load
function getSeedData() {
  const now = new Date();
  const hoursAgo = (h) =>
    new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();

  const products = [
    {
      id: "PRD-1001",
      name: "Wireless Mouse",
      sku: "WM-001",
      category: "Electronics",
      price: 29.99,
      stock: 42,
      lowStockThreshold: 10,
      createdAt: hoursAgo(72),
    },
    {
      id: "PRD-1002",
      name: "Mechanical Keyboard",
      sku: "MK-002",
      category: "Electronics",
      price: 89.5,
      stock: 15,
      lowStockThreshold: 8,
      createdAt: hoursAgo(65),
    },
    {
      id: "PRD-1003",
      name: "USB-C Hub 7-in-1",
      sku: "UH-003",
      category: "Accessories",
      price: 45.0,
      stock: 4, // Low stock example
      lowStockThreshold: 8,
      createdAt: hoursAgo(50),
    },
    {
      id: "PRD-1004",
      name: "Laptop Stand Aluminum",
      sku: "LS-004",
      category: "Office",
      price: 39.99,
      stock: 0, // Out of stock example
      lowStockThreshold: 5,
      createdAt: hoursAgo(40),
    },
    {
      id: "PRD-1005",
      name: "Noise Cancelling Headphones",
      sku: "NH-005",
      category: "Audio",
      price: 149.0,
      stock: 19,
      lowStockThreshold: 5,
      createdAt: hoursAgo(30),
    },
    {
      id: "PRD-1006",
      name: "Desk Mat XL",
      sku: "DM-006",
      category: "Office",
      price: 22.0,
      stock: 6, // Low stock example
      lowStockThreshold: 10,
      createdAt: hoursAgo(20),
    },
  ];

  const orders = [
    {
      id: "ORD-5001",
      customerName: "Alice Johnson",
      items: [
        {
          productId: "PRD-1001",
          productName: "Wireless Mouse",
          quantity: 2,
          price: 29.99,
        },
        {
          productId: "PRD-1006",
          productName: "Desk Mat XL",
          quantity: 1,
          price: 22.0,
        },
      ],
      total: 81.98,
      status: "Completed",
      createdAt: hoursAgo(24),
    },
    {
      id: "ORD-5002",
      customerName: "Brian Smith",
      items: [
        {
          productId: "PRD-1002",
          productName: "Mechanical Keyboard",
          quantity: 1,
          price: 89.5,
        },
      ],
      total: 89.5,
      status: "Processing",
      createdAt: hoursAgo(10),
    },
    {
      id: "ORD-5003",
      customerName: "Clara Davis",
      items: [
        {
          productId: "PRD-1005",
          productName: "Noise Cancelling Headphones",
          quantity: 1,
          price: 149.0,
        },
        {
          productId: "PRD-1003",
          productName: "USB-C Hub 7-in-1",
          quantity: 1,
          price: 45.0,
        },
      ],
      total: 194.0,
      status: "Pending",
      createdAt: hoursAgo(3),
    },
  ];

  const stockHistory = [
    {
      id: "STK-9001",
      productId: "PRD-1001",
      productName: "Wireless Mouse",
      change: -2,
      previousStock: 44,
      newStock: 42,
      reason: "Order ORD-5001 created",
      createdAt: hoursAgo(24),
    },
    {
      id: "STK-9002",
      productId: "PRD-1002",
      productName: "Mechanical Keyboard",
      change: 5,
      previousStock: 10,
      newStock: 15,
      reason: "Manual restock",
      createdAt: hoursAgo(12),
    },
  ];

  const activityLog = [
    {
      id: "ACT-7001",
      type: "Order",
      description: "Order ORD-5003 created for Clara Davis ($194.00)",
      createdAt: hoursAgo(3),
    },
    {
      id: "ACT-7002",
      type: "Inventory",
      description: "Adjusted stock for Mechanical Keyboard (+5)",
      createdAt: hoursAgo(12),
    },
    {
      id: "ACT-7003",
      type: "Order",
      description: "Order ORD-5001 marked as Completed",
      createdAt: hoursAgo(20),
    },
  ];

  return { products, orders, stockHistory, activityLog };
}

// Generic helper to read JSON safely from LocalStorage
function loadData(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error(`Failed to load ${key}:`, error);
    return fallback;
  }
}

// Generic helper to save data as JSON to LocalStorage
function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Specific getters & setters
export function getProducts() {
  return loadData(STORAGE_KEYS.products, []);
}

export function saveProducts(products) {
  saveData(STORAGE_KEYS.products, products);
}

export function getOrders() {
  return loadData(STORAGE_KEYS.orders, []);
}

export function saveOrders(orders) {
  saveData(STORAGE_KEYS.orders, orders);
}

export function getStockHistory() {
  return loadData(STORAGE_KEYS.stockHistory, []);
}

export function saveStockHistory(history) {
  saveData(STORAGE_KEYS.stockHistory, history);
}

export function getActivityLog() {
  return loadData(STORAGE_KEYS.activityLog, []);
}

export function saveActivityLog(logs) {
  saveData(STORAGE_KEYS.activityLog, logs);
}

// Seed LocalStorage only if products have not been initialized yet
export function initStorage() {
  const existingProducts = localStorage.getItem(STORAGE_KEYS.products);
  if (existingProducts === null) {
    resetDemoData();
  }
}

// Reset all data back to the initial starter dataset
export function resetDemoData() {
  const seed = getSeedData();
  saveProducts(seed.products);
  saveOrders(seed.orders);
  saveStockHistory(seed.stockHistory);
  saveActivityLog(seed.activityLog);
}
