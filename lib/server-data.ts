import { readFileSync, writeFileSync, existsSync } from 'fs';
import { promises as fs } from 'fs';
import path from 'path';
import type { Sale, Customer } from './sales';

const SALES_FILE = path.resolve(process.cwd(), '.qodo/sales.json');
const CUSTOMERS_FILE = path.resolve(process.cwd(), '.qodo/customers.json');

let sales: Sale[] = [];
let customers: Customer[] = [];
let dataLoaded = false;

// Cache for frequently accessed data
let dashboardMetricsCache: { totalRevenue: number; salesToday: number } | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 30000; // 30 seconds

export async function loadSalesData() {
  if (dataLoaded) return; // Already loaded

  try {
    if (existsSync(SALES_FILE)) {
      const data = await fs.readFile(SALES_FILE, 'utf-8');
      sales = JSON.parse(data).map((s: any) => ({ ...s, createdAt: new Date(s.createdAt) }));
    }
    dataLoaded = true;
  } catch (error) {
    console.error('Failed to load sales data:', error);
  }
}

export function saveSalesData() {
  try {
    writeFileSync(SALES_FILE, JSON.stringify(sales, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save sales data:', error);
  }
}

export function getSales(): Sale[] {
  return sales;
}

export function getSalesByDateRange(startDate: Date, endDate: Date): Sale[] {
  return sales.filter((s) => s.createdAt >= startDate && s.createdAt <= endDate);
}

export function addSale(sale: Sale) {
  sales.push(sale);
  saveSalesData();
}

export function clearSales() {
  sales = [];
  saveSalesData();
}

export async function loadCustomersData() {
  if (dataLoaded) return; // Already loaded

  try {
    if (existsSync(CUSTOMERS_FILE)) {
      const data = await fs.readFile(CUSTOMERS_FILE, 'utf-8');
      customers = JSON.parse(data).map((c: any) => ({ ...c, createdAt: new Date(c.createdAt) }));
    }
    dataLoaded = true;
  } catch (error) {
    console.error('Failed to load customers data:', error);
  }
}

export function saveCustomersData() {
  try {
    writeFileSync(CUSTOMERS_FILE, JSON.stringify(customers, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save customers data:', error);
  }
}

export function getCustomers(): Customer[] {
  return customers;
}

export function addCustomer(customer: Customer) {
  customers.push(customer);
  saveCustomersData();
}

export function updateCustomerData(id: string, updates: Partial<Customer>): Customer | null {
  const index = customers.findIndex((c) => c.id === id);
  if (index === -1) return null;

  customers[index] = {
    ...customers[index],
    ...updates,
  };
  saveCustomersData();
  return customers[index];
}

export function deleteCustomerData(id: string): boolean {
  const index = customers.findIndex((c) => c.id === id);
  if (index === -1) return false;

  customers.splice(index, 1);
  saveCustomersData();
  return true;
}
export async function getDashboardMetrics() {
  await loadSalesData(); // Ensure data is loaded

  // Check cache first
  const now = Date.now();
  if (dashboardMetricsCache && (now - cacheTimestamp) < CACHE_DURATION) {
    return dashboardMetricsCache;
  }

  // Calculate metrics efficiently
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  let totalRevenue = 0;
  let salesToday = 0;

  // Single pass through sales data
  for (const sale of sales) {
    totalRevenue += sale.total;
    if (sale.createdAt >= today && sale.createdAt < tomorrow) {
      salesToday++;
    }
  }

  dashboardMetricsCache = { totalRevenue, salesToday };
  cacheTimestamp = now;

  return dashboardMetricsCache;
}

// Load data once on module initialization (async)
(async () => {
  await loadSalesData();
  await loadCustomersData();
})();