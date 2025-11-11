'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { SubscriptionPlan, UserSubscription } from '@/lib/subscription-types';
import { useAuth } from '@/hooks/use-auth';

export default function SubscriptionPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();

  const fetchData = async () => {
    // Double-check authentication before making API calls
    if (!isAuthenticated || !token) {
      console.log('Skipping API calls - user not authenticated');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const fetchHeaders: HeadersInit = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };
      console.log('Auth token in fetchData:', token ? 'Present' : 'Not Present');
      console.log('Fetching plans from:', '/api/subscription/plans');
      console.log('Fetching current subscription from:', '/api/subscription/current');
      const [plansResult, currentSubResult] = await Promise.allSettled([
        fetch('/api/subscription/plans', { headers: fetchHeaders }),
        fetch('/api/subscription/current', { headers: fetchHeaders }),
      ]);

      // Handle plans response
      if (plansResult.status === 'fulfilled') {
        const plansRes = plansResult.value;
        if (plansRes.ok) {
          const plansData = await plansRes.json();
          setPlans(plansData);
        } else if (plansRes.status === 401) {
          // Authentication error - user needs to log in again
          console.log('Authentication expired, user needs to log in again');
          setPlans([]);
        } else {
          const errorText = await plansRes.text();
          console.error(
            `Failed to fetch plans: HTTP ${plansRes.status} ${plansRes.statusText}. Response: ${errorText}`
          );
          toast({
            title: 'Error',
            description: `Failed to load subscription plans. (${plansRes.status}: ${plansRes.statusText})`,
            variant: 'destructive',
          });
        }
      } else {
        console.error('Network error while fetching plans:', plansResult.reason);
        toast({
          title: 'Network Error',
          description: 'Unable to connect to the server for subscription plans. Please check your internet connection or try again later.',
          variant: 'destructive',
        });
      }

      // Handle current subscription response
      if (currentSubResult.status === 'fulfilled') {
        const currentSubRes = currentSubResult.value;
        if (currentSubRes.ok) {
          const currentSubData = await currentSubRes.json();
          setCurrentSubscription(currentSubData);
        } else if (currentSubRes.status === 401) {
          // Authentication error - user needs to log in again
          console.log('Authentication expired, user needs to log in again');
          setCurrentSubscription(null);
        } else if (currentSubRes.status !== 404) { // 404 means no active subscription, which is fine
          console.error('Failed to fetch current subscription:', await currentSubRes.text());
          toast({
            title: 'Error',
            description: 'Failed to load current subscription.',
            variant: 'destructive',
          });
        }
      } else {
        console.error('Network error while fetching current subscription:', currentSubResult.reason);
        toast({
          title: 'Network Error',
          description: 'Unable to connect to the server for current subscription. Please check your internet connection or try again later.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      if (error instanceof TypeError) {
        console.error('Network error while fetching subscription data:', error);
        toast({
          title: 'Network Error',
          description: 'Unable to connect to the server. Please check your internet connection or try again later.',
          variant: 'destructive',
        });
      } else {
        console.error('Error fetching subscription data:', error);
        toast({
          title: 'Error',
          description: 'An unexpected error occurred.',
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      fetchData();
    } else if (!authLoading && !isAuthenticated) {
      setLoading(false);
    }
  }, [toast, token, isAuthenticated, authLoading]);

  const handleSubscribe = async (planId: string) => {
    if (!isAuthenticated) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to subscribe to a plan.',
        variant: 'destructive',
      });
      return;
    }

    // For manual payment, we'd typically show instructions and a form to submit proof.
    // For simplicity, this example assumes a direct "initiate" action.
    try {
      const subscribeHeaders: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      };
      const res = await fetch('/api/subscription/subscribe', {
        method: 'POST',
        headers: subscribeHeaders,
        body: JSON.stringify({ planId, paymentDetails: { method: 'manual', date: new Date().toISOString() } }),
      });

      if (res.ok) {
        const data = await res.json();
        toast({
          title: 'Subscription Initiated',
          description: `Your subscription to ${planId} is ${data.status}. Awaiting admin verification.`,
        });
        // Refresh data
        fetchData();
      } else {
        const errorData = await res.json();
        toast({
          title: 'Error',
          description: errorData.message || 'Failed to initiate subscription.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error initiating subscription:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred while initiating subscription.',
        variant: 'destructive',
      });
    }
  };

  const handleCancel = async () => {
    if (!isAuthenticated) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to cancel your subscription.',
        variant: 'destructive',
      });
      return;
    }

    if (!currentSubscription) return;

    try {
      const cancelHeaders: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      };
      const res = await fetch('/api/subscription/cancel', {
        method: 'POST',
        headers: cancelHeaders,
        body: JSON.stringify({ subscriptionId: currentSubscription.id }),
      });

      if (res.ok) {
        toast({
          title: 'Subscription Canceled',
          description: 'Your subscription has been successfully canceled.',
        });
        // Refresh data
        fetchData();
      } else {
        const errorData = await res.json();
        toast({
          title: 'Error',
          description: errorData.message || 'Failed to cancel subscription.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error canceling subscription:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred while canceling subscription.',
        variant: 'destructive',
      });
    }
  };

  if (authLoading) {
    return <div className="p-4">Checking authentication...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="p-4 text-center">
        <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
        <p className="text-muted-foreground">Please log in to view your subscription details.</p>
      </div>
    );
  }

  if (loading) {
    return <div className="p-4">Loading subscription plans...</div>;
  }

  return (
    <div className="p-4 space-y-8">
      <h1 className="text-3xl font-bold">Manage Your Subscription</h1>

      {currentSubscription && (
        <Card>
          <CardHeader>
            <CardTitle>Current Subscription: {currentSubscription.plan_name}</CardTitle>
            <CardDescription>Status: {currentSubscription.status}</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Expires: {new Date(currentSubscription.end_date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</p>
            <p>{currentSubscription.plan_description}</p>
            {currentSubscription.status === 'PENDING_PAYMENT' && (
              <p className="text-orange-500 mt-2">
                Your payment is pending verification. Please ensure your manual payment has been completed.
              </p>
            )}
          </CardContent>
          <CardFooter>
            <Button variant="destructive" onClick={handleCancel} disabled={currentSubscription.status === 'CANCELED'}>
              Cancel Subscription
            </Button>
          </CardFooter>
        </Card>
      )}

      <h2 className="text-2xl font-semibold mt-8">Available Plans</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <Card key={plan.id} className={currentSubscription?.plan_id === plan.id ? 'border-primary' : ''}>
            <CardHeader>
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {plan.currency} {plan.price} / {plan.duration_value} {plan.duration_unit.toLowerCase()}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {Object.entries(plan.features_included).map(([feature, value]) => (
                  <li key={feature}>
                    {feature.replace(/_/g, ' ')}: {JSON.stringify(value)}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              {currentSubscription?.plan_id === plan.id ? (
                <Button disabled>Current Plan</Button>
              ) : (
                <Button onClick={() => handleSubscribe(plan.id)}>
                  {plan.price === 0 ? 'Select Free Plan' : 'Upgrade / Select Plan'}
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}