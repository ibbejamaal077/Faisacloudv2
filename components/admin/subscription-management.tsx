'use client';

import { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { UserSubscription, SubscriptionPlan } from '@/lib/subscription-types';

interface AdminSubscription {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  user_role: string;
  plan_id: string;
  plan_name: string;
  plan_price: number;
  plan_currency: string;
  plan_duration_unit: string;
  plan_duration_value: number;
  start_date: string;
  end_date: string;
  status: string;
  payment_gateway_subscription_id: string | null;
  created_at: string;
  updated_at: string;
}

export default function SubscriptionManagement() {
  const [subscriptions, setSubscriptions] = useState<AdminSubscription[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { token, isAuthenticated, user } = useAuth();

  const fetchSubscriptions = async () => {
    if (!token || !isAuthenticated) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to access admin features.',
        variant: 'destructive',
      });
      setLoading(false);
      return;
    }

    if (user?.role !== 'admin') {
      toast({
        title: 'Access Denied',
        description: 'You need admin privileges to access this feature.',
        variant: 'destructive',
      });
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/subscriptions', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setSubscriptions(data);
      } else {
        console.error('Failed to fetch subscriptions:', await res.text());
        toast({
          title: 'Error',
          description: 'Failed to load subscriptions.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred while fetching subscriptions.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    if (!token) return;

    try {
      const res = await fetch('/api/subscription/plans', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setPlans(data);
      } else {
        console.error('Failed to fetch plans:', await res.text());
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      fetchSubscriptions();
      fetchPlans();
    } else if (!isAuthenticated) {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const handleUpdateSubscription = async (
    subscriptionId: string,
    currentStatus: string,
    currentPlanId: string,
  ) => {
    if (!token) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to update subscriptions.',
        variant: 'destructive',
      });
      return;
    }

    // Get current subscription details for better prompts
    const currentSub = subscriptions.find(s => s.id === subscriptionId);
    if (!currentSub) {
      toast({
        title: 'Error',
        description: 'Subscription not found.',
        variant: 'destructive',
      });
      return;
    }

    const newStatus = prompt(
      `Enter new status for subscription ${subscriptionId} (current: ${currentStatus})\nOptions: ACTIVE, CANCELED, EXPIRED, PENDING_PAYMENT:`,
      currentStatus
    );
    if (!newStatus || newStatus === currentStatus) return;

    const newPlanId = prompt(
      `Enter new plan ID (current: ${currentPlanId})\nAvailable: free_monthly, basic_monthly, premium_monthly\nLeave empty to keep current:`,
      currentPlanId
    );

    let newEndDateInput = prompt(
      `Enter new end date (current: ${new Date(currentSub.end_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })})\nFormat: YYYY-MM-DD\nLeave empty to keep current:`
    );
    let newEndDate = newEndDateInput ? new Date(newEndDateInput).toISOString() : undefined;

    try {
      const res = await fetch('/api/admin/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          subscriptionId,
          status: newStatus,
          endDate: newEndDate,
          planId: newPlanId || undefined,
        }),
      });

      if (res.ok) {
        toast({
          title: 'Subscription Updated',
          description: `Subscription ${subscriptionId} updated successfully.`,
        });
        fetchSubscriptions();
      } else {
        const errorData = await res.json();
        toast({
          title: 'Error',
          description: errorData.message || 'Failed to update subscription.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error updating subscription:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred while updating subscription.',
        variant: 'destructive',
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="p-4 text-center">
        <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
        <p className="text-muted-foreground">Please log in to access admin features.</p>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="p-4 text-center">
        <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
        <p className="text-muted-foreground">You need admin privileges to access this feature.</p>
      </div>
    );
  }

  if (loading) {
    return <div className="p-4">Loading subscriptions...</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Subscription Management</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Start Date</TableHead>
            <TableHead>End Date</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Payment Ref</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subscriptions.map((sub) => (
            <TableRow key={sub.id}>
              <TableCell>
                <div>
                  <div className="font-medium">{sub.user_name}</div>
                  <div className="text-sm text-muted-foreground">{sub.user_email}</div>
                </div>
              </TableCell>
              <TableCell>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  sub.user_role === 'admin' ? 'bg-purple-100 text-purple-800' :
                  sub.user_role === 'manager' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {sub.user_role}
                </span>
              </TableCell>
              <TableCell className="font-medium">{sub.plan_name}</TableCell>
              <TableCell>
                {sub.plan_price === 0 ? (
                  <span className="text-green-600 font-medium">Free</span>
                ) : (
                  <span>{sub.plan_currency} {sub.plan_price}</span>
                )}
              </TableCell>
              <TableCell>
                {sub.plan_duration_value} {sub.plan_duration_unit.toLowerCase()}
                {sub.plan_duration_value > 1 ? 's' : ''}
              </TableCell>
              <TableCell>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  sub.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                  sub.status === 'PENDING_PAYMENT' ? 'bg-yellow-100 text-yellow-800' :
                  sub.status === 'CANCELED' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {sub.status}
                </span>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  <div>{new Date(sub.start_date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(sub.start_date).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  <div>{new Date(sub.end_date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(sub.end_date).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  <div>{new Date(sub.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(sub.created_at).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-xs font-mono">
                {sub.payment_gateway_subscription_id || 'N/A'}
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateSubscription(sub.id, sub.status, sub.plan_id)}
                >
                  Edit
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}