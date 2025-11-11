import 'server-only';
import { query } from '@/lib/db';
import { User, getCurrentUser } from '@/lib/auth';
import type { SubscriptionPlan, UserSubscription } from './subscription-types';

export async function getUserActiveSubscription(userId: string): Promise<UserSubscription | null> {
  try {
    const result = await query(
      `SELECT
        us.id,
        us.user_id,
        us.plan_id,
        us.start_date,
        us.end_date,
        us.status,
        us.payment_gateway_subscription_id,
        sp.name AS plan_name,
        sp.description AS plan_description,
        sp.price AS plan_price,
        sp.currency AS plan_currency,
        sp.duration_unit AS plan_duration_unit,
        sp.duration_value AS plan_duration_value,
        sp.features_included AS plan_features_included
      FROM USER_SUBSCRIPTIONS us
      JOIN SUBSCRIPTION_PLANS sp ON us.plan_id = sp.id
      WHERE us.user_id = $1 AND us.status = 'ACTIVE' AND us.end_date > CURRENT_TIMESTAMP
      ORDER BY us.end_date DESC
      LIMIT 1`,
      [userId]
    );

    if (result.rows.length > 0) {
      const row = result.rows[0];
      return {
        ...row,
        start_date: new Date(row.start_date),
        end_date: new Date(row.end_date),
        plan_features_included: typeof row.plan_features_included === 'string' 
                                  ? JSON.parse(row.plan_features_included) 
                                  : row.plan_features_included,
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching user active subscription:', error);
    return null;
  }
}

export function checkFeatureAccess(
  userSubscription: UserSubscription | null,
  feature: keyof SubscriptionPlan['features_included'],
  value?: any
): boolean {
  if (!userSubscription || userSubscription.status !== 'ACTIVE') {
    // Free tier or no active subscription
    if (feature === 'max_sales' || feature === 'max_products') {
      // Default limits for free tier if no active subscription
      const freeTierLimits = { max_sales: 50, max_products: 100 };
      return (value !== undefined && typeof freeTierLimits[feature] === 'number') 
             ? (value <= freeTierLimits[feature]) 
             : false;
    }
    if (feature === 'reports_access') {
      return value === 'basic'; // Only basic reports for free tier
    }
    return false; // No access to other features without active subscription
  }

  const features = userSubscription.plan_features_included;

  if (!features || !features[feature]) {
    return false; // Feature not defined for this plan
  }

  const featureValue = features[feature];

  if (featureValue === 'unlimited') {
    return true;
  }

  if (Array.isArray(featureValue)) {
    return featureValue.includes(value);
  }

  if (typeof featureValue === 'number') {
    return (value !== undefined) ? (value <= featureValue) : true;
  }

  return false;
}

// Helper to get subscription details for a request
export async function getSubscriptionDetails(request: Request): Promise<UserSubscription | null> {
  const user = await getCurrentUser(request);
  if (!user) {
    return null;
  }
  return getUserActiveSubscription(user.id);
}