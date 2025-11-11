"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StoreSettingsForm } from "@/components/settings/store-settings"
import { UserManagement } from "@/components/settings/user-management"
import { BusinessHoursForm } from "@/components/settings/business-hours"
import { SystemSettingsNav } from "@/components/settings/system-settings-nav"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { Settings, Store, Users, Clock, Receipt, ListEnd as System, Hash, DollarSign, CreditCard, User, Package, Utensils, Printer, Database, Code } from "lucide-react"
import type { AppSettings } from "@/lib/settings"
import TaxSettings from '@/components/settings/tax-settings';
import SubscriptionPage from '@/app/settings/subscription/page';

export default function SettingsPage() {
  const { user } = useAuth()
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/settings")
      const data = await response.json()
      setSettings(data)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch settings",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleStoreSettingsSave = (storeSettings: any) => {
    if (settings) {
      setSettings({ ...settings, store: storeSettings })
      toast({
        title: "Success",
        description: "Store settings updated successfully",
      })
    }
  }

  const handleBusinessHoursSave = (businessHours: any) => {
    if (settings) {
      setSettings({ ...settings, businessHours })
      toast({
        title: "Success",
        description: "Business hours updated successfully",
      })
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive">Error Loading Settings</h1>
          <p className="text-muted-foreground">Unable to load application settings.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PosTopBar
        leftContent={
          <>
            <Settings className="h-5 w-5 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Settings & Configuration</h1>
              <p className="text-sm text-muted-foreground">Manage your store settings, users, and system preferences</p>
            </div>
          </>
        }
        user={user}
      />
      <div className="flex-1 p-6 space-y-6">

      <Tabs defaultValue="store" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7"> {/* Adjusted grid-cols for new tab */}
          <TabsTrigger value="store" className="gap-2">
            <Store className="h-4 w-4" />
            Store
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2">
            <Users className="h-4 w-4" />
            Users
          </TabsTrigger>
          <TabsTrigger value="hours" className="gap-2">
            <Clock className="h-4 w-4" />
            Hours
          </TabsTrigger>
          <TabsTrigger value="tax" className="gap-2">
            <Receipt className="h-4 w-4" />
            Tax
          </TabsTrigger>
          <TabsTrigger value="receipt" className="gap-2">
            <Receipt className="h-4 w-4" />
            Receipt
          </TabsTrigger>
          <TabsTrigger value="system" className="gap-2">
            <System className="h-4 w-4" />
            System
          </TabsTrigger>
          <TabsTrigger value="subscription" className="gap-2"> {/* New tab */}
            <DollarSign className="h-4 w-4" />
            Subscription
          </TabsTrigger>
        </TabsList>

        <TabsContent value="store">
          <StoreSettingsForm settings={settings.store} onSave={handleStoreSettingsSave} />
        </TabsContent>

        <TabsContent value="users">
          <UserManagement />
        </TabsContent>

        <TabsContent value="hours">
          <BusinessHoursForm hours={settings.businessHours} onSave={handleBusinessHoursSave} />
        </TabsContent>

        <TabsContent value="tax">
          <TaxSettings />
        </TabsContent>

        <TabsContent value="receipt">
          <div className="text-center py-12 text-muted-foreground">
            <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Receipt Settings</h3>
            <p>Receipt customization coming soon...</p>
          </div>
        </TabsContent>

        <TabsContent value="system">
          <SystemSettingsContent />
        </TabsContent>

        <TabsContent value="subscription">
          <SubscriptionPage />
        </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}

function SystemSettingsContent() {
  const searchParams = useSearchParams()
  const activeSubtab = searchParams.get("subtab") || "general"

  const handleSubtabChange = (subtab: string) => {
    // This will trigger a re-render and update the URL
    // The actual URL update is handled by the Link component in SystemSettingsNav
  }

  const renderSubtabContent = () => {
    switch (activeSubtab) {
      case "general":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">General Settings</h3>
            <p>General settings configuration coming soon...</p>
          </div>
        )
      case "numbering":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Hash className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Numbering Settings</h3>
            <p>Numbering configuration coming soon...</p>
          </div>
        )
      case "sales":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Sales Settings</h3>
            <p>Sales configuration coming soon...</p>
          </div>
        )
      case "payments":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Payment Settings</h3>
            <p>Payment configuration coming soon...</p>
          </div>
        )
      case "my-ewity":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">My Ewity Settings</h3>
            <p>My Ewity configuration coming soon...</p>
          </div>
        )
      case "product":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Product Settings</h3>
            <p>Product configuration coming soon...</p>
          </div>
        )
      case "customer":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Customer Settings</h3>
            <p>Customer configuration coming soon...</p>
          </div>
        )
      case "transfer":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Transfer Settings</h3>
            <p>Transfer configuration coming soon...</p>
          </div>
        )
      case "purchases":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Purchases Settings</h3>
            <p>Purchases configuration coming soon...</p>
          </div>
        )
      case "restaurant":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Utensils className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Restaurant Settings</h3>
            <p>Restaurant configuration coming soon...</p>
          </div>
        )
      case "inventory":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Inventory Settings</h3>
            <p>Inventory configuration coming soon...</p>
          </div>
        )
      case "discounts":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Discounts Settings</h3>
            <p>Discounts configuration coming soon...</p>
          </div>
        )
      case "service-fees":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Service Fees Settings</h3>
            <p>Service Fees configuration coming soon...</p>
          </div>
        )
      case "printing":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Printer className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Printing Settings</h3>
            <p>Printing configuration coming soon...</p>
          </div>
        )
      case "local-data":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Local Data Settings</h3>
            <p>Local Data configuration coming soon...</p>
          </div>
        )
      case "developers":
        return (
          <div className="text-center py-12 text-muted-foreground">
            <Code className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Developers Settings</h3>
            <p>Developers configuration coming soon...</p>
          </div>
        )
      default:
        return (
          <div className="text-center py-12 text-muted-foreground">
            <System className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">System Preferences</h3>
            <p>Select a sub-category from the left.</p>
          </div>
        )
    }
  }

  return (
    <div className="flex">
      <SystemSettingsNav activeSubtab={activeSubtab} onSubtabChange={handleSubtabChange} />
      <div className="flex-1">{renderSubtabContent()}</div>
    </div>
  )
}
