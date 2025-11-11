'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Receipt, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface TaxSettingsData {
  taxEnabled: boolean;
  taxRate: number;
  taxName: string;
}

export default function TaxSettings() {
  const [settings, setSettings] = useState<TaxSettingsData>({
    taxEnabled: true,
    taxRate: 7.5,
    taxName: 'Sales Tax',
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // In a real application, you would send this data to your API
    console.log('Saving tax settings:', settings);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

    toast({
      title: 'Success',
      description: 'Tax settings updated successfully.',
    });
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Tax Settings
        </CardTitle>
        <CardDescription>Configure your sales tax rates and options.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="tax-enabled">Enable Sales Tax</Label>
            <Switch
              id="tax-enabled"
              checked={settings.taxEnabled}
              onCheckedChange={(checked: boolean) => setSettings({ ...settings, taxEnabled: checked })}
            />
          </div>

          {settings.taxEnabled && (
            <>
              <div className="space-y-2">
                <Label htmlFor="tax-name">Tax Name</Label>
                <Input
                  id="tax-name"
                  value={settings.taxName}
                  onChange={(e) => setSettings({ ...settings, taxName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tax-rate">Tax Rate (%)</Label>
                <Input
                  id="tax-rate"
                  type="number"
                  step="0.01"
                  value={settings.taxRate}
                  onChange={(e) => setSettings({ ...settings, taxRate: parseFloat(e.target.value) })}
                  required
                />
              </div>
            </>
          )}

          <Button type="submit" disabled={isLoading} className="gap-2">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Tax Settings'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}