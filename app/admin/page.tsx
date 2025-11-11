'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserManagement } from '@/components/settings/user-management';
import { StoreSettingsForm } from '@/components/settings/store-settings';
import { BusinessHoursForm } from '@/components/settings/business-hours';
import TaxSettings from '@/components/settings/tax-settings'; // Assuming this component exists
import SubscriptionManagement from '@/components/admin/subscription-management'; // New import

export default function AdminPage() {
  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-5"> {/* Adjusted grid-cols for new tab */}
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="store">Store</TabsTrigger>
          <TabsTrigger value="business-hours">Business Hours</TabsTrigger>
          <TabsTrigger value="tax">Tax</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger> {/* New tab */}
        </TabsList>
        <TabsContent value="users">
          <UserManagement />
        </TabsContent>
        <TabsContent value="store">
          <StoreSettingsForm settings={{ name: '', address: '', phone: '', email: '', website: '', taxId: '' }} onSave={() => {}} />
        </TabsContent>
        <TabsContent value="business-hours">
          <BusinessHoursForm hours={[]} onSave={() => {}} />
        </TabsContent>
        <TabsContent value="tax">
          <TaxSettings />
        </TabsContent>
        <TabsContent value="subscriptions"> {/* New tab content */}
          <SubscriptionManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}