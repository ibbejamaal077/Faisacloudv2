import { existsSync, readFileSync, writeFileSync } from "fs"
import path from "path"

export interface StoreSettings {
  name: string
  address: string
  phone: string
  email: string
  website?: string
  logo?: string
  taxId?: string
}

export interface TaxSettings {
  defaultTaxRate: number
  taxName: string
  taxIncluded: boolean
}

export interface BusinessHours {
  day: string
  isOpen: boolean
  openTime: string
  closeTime: string
}

export interface ReceiptSettings {
  showLogo: boolean
  showAddress: boolean
  showPhone: boolean
  showEmail: boolean
  footerMessage: string
  printAutomatically: boolean
}

export interface SystemSettings {
  currency: string
  dateFormat: string
  timeFormat: "12h" | "24h"
  lowStockThreshold: number
  autoBackup: boolean
  backupFrequency: "daily" | "weekly" | "monthly"
}

export interface AppSettings {
  store: StoreSettings
  tax: TaxSettings
  businessHours: BusinessHours[]
  receipt: ReceiptSettings
  system: SystemSettings
}

const SETTINGS_FILE = path.resolve(process.cwd(), ".qodo/app-settings.json")

const DEFAULT_SETTINGS: AppSettings = {
  store: {
    name: "My Retail Store",
    address: "123 Business Street, City, State 12345",
    phone: "+1-555-0123",
    email: "info@mystore.com",
    website: "www.mystore.com",
    taxId: "TAX123456789",
  },
  tax: {
    defaultTaxRate: 8.0,
    taxName: "Sales Tax",
    taxIncluded: false,
  },
  businessHours: [
    { day: "Monday", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "Tuesday", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "Wednesday", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "Thursday", isOpen: true, openTime: "09:00", closeTime: "18:00" },
    { day: "Friday", isOpen: true, openTime: "09:00", closeTime: "20:00" },
    { day: "Saturday", isOpen: true, openTime: "10:00", closeTime: "18:00" },
    { day: "Sunday", isOpen: false, openTime: "10:00", closeTime: "16:00" },
  ],
  receipt: {
    showLogo: true,
    showAddress: true,
    showPhone: true,
    showEmail: false,
    footerMessage: "Thank you for your business!",
    printAutomatically: false,
  },
  system: {
    currency: "USD",
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12h",
    lowStockThreshold: 10,
    autoBackup: true,
    backupFrequency: "daily",
  },
}

let appSettings: AppSettings = DEFAULT_SETTINGS

function load() {
  if (existsSync(SETTINGS_FILE)) {
    try {
      const raw = readFileSync(SETTINGS_FILE, "utf-8")
      const data = JSON.parse(raw)
      appSettings = { ...DEFAULT_SETTINGS, ...data }
    } catch (e) {
      console.error("Failed to load app settings, using defaults", e)
      appSettings = DEFAULT_SETTINGS
    }
  } else {
    save()
  }
}

function save() {
  try {
    writeFileSync(SETTINGS_FILE, JSON.stringify(appSettings, null, 2), "utf-8")
  } catch (e) {
    console.error("Failed to save app settings", e)
  }
}

load()

export function getSettings(): AppSettings {
  return appSettings
}

export function updateStoreSettings(settings: Partial<StoreSettings>): StoreSettings {
  appSettings.store = { ...appSettings.store, ...settings }
  save()
  return appSettings.store
}

export function updateTaxSettings(settings: Partial<TaxSettings>): TaxSettings {
  appSettings.tax = { ...appSettings.tax, ...settings }
  save()
  return appSettings.tax
}

export function updateBusinessHours(hours: BusinessHours[]): BusinessHours[] {
  appSettings.businessHours = hours
  save()
  return appSettings.businessHours
}

export function updateReceiptSettings(settings: Partial<ReceiptSettings>): ReceiptSettings {
  appSettings.receipt = { ...appSettings.receipt, ...settings }
  save()
  return appSettings.receipt
}

export function updateSystemSettings(settings: Partial<SystemSettings>): SystemSettings {
  appSettings.system = { ...appSettings.system, ...settings }
  save()
  return appSettings.system
}

export function resetSettings(): AppSettings {
  appSettings = { ...DEFAULT_SETTINGS }
  save()
  return appSettings
}
