export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  duration_unit: 'DAY' | 'MONTH' | 'YEAR';
  duration_value: number;
  features_included: {
    max_sales?: number | 'unlimited';
    max_products?: number | 'unlimited';
    reports_access?: string[];
    // Add other feature flags as needed
  };
  created_at: Date;
  updated_at: Date;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  plan_id: string;
  start_date: Date;
  end_date: Date;
  status: 'ACTIVE' | 'CANCELED' | 'EXPIRED' | 'PENDING_PAYMENT';
  payment_gateway_subscription_id: string | null;
  created_at: Date;
  updated_at: Date;
  plan_name?: string;
  plan_description?: string;
  plan_price?: number;
  plan_currency?: string;
  plan_duration_unit?: 'DAY' | 'MONTH' | 'YEAR';
  plan_duration_value?: number;
  plan_features_included?: SubscriptionPlan['features_included'];
}

export interface UserSubscriptionRow {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  plan_id: string;
  plan_name: string;
  start_date: string;
  end_date: string;
  status: string;
  payment_gateway_subscription_id?: string;
}

export interface SubscriptionStats {
  totalSubscriptions: number;
  activeSubscriptions: number;
  pendingPayments: number;
  canceledSubscriptions: number;
  totalRevenue: number;
  monthlyRevenue: number;
  averageSubscriptionValue: number;
  churnRate: number;
}

export interface PlanStats {
  planName: string;
  subscriberCount: number;
  revenue: number;
  percentage: number;
}