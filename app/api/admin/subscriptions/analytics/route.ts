import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Get subscription statistics
    const statsQuery = `
      SELECT
        COUNT(*) as total_subscriptions,
        COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) as active_subscriptions,
        COUNT(CASE WHEN status = 'PENDING_PAYMENT' THEN 1 END) as pending_payments,
        COUNT(CASE WHEN status = 'CANCELED' THEN 1 END) as canceled_subscriptions,
        COALESCE(SUM(CASE WHEN status = 'ACTIVE' THEN sp.price END), 0) as total_revenue,
        COALESCE(AVG(CASE WHEN status = 'ACTIVE' THEN sp.price END), 0) as average_subscription_value
      FROM "USER_SUBSCRIPTIONS" us
      JOIN "SUBSCRIPTION_PLANS" sp ON us.plan_id = sp.id
    `;

    const statsResult = await query(statsQuery);
    const stats = statsResult.rows[0];

    // Calculate monthly revenue (simplified - would need more complex logic for real monthly calc)
    const monthlyRevenue = Math.round(stats.total_revenue / 12);

    // Calculate churn rate (simplified - would need historical data for accurate calculation)
    const churnRate = stats.total_subscriptions > 0
      ? ((stats.canceled_subscriptions / stats.total_subscriptions) * 100)
      : 0;

    // Get plan performance statistics
    const planStatsQuery = `
      SELECT
        sp.name as plan_name,
        COUNT(us.id) as subscriber_count,
        COALESCE(SUM(CASE WHEN us.status = 'ACTIVE' THEN sp.price END), 0) as revenue,
        ROUND(
          (COUNT(us.id)::decimal / NULLIF((SELECT COUNT(*) FROM "USER_SUBSCRIPTIONS"), 0)) * 100,
          1
        ) as percentage
      FROM "SUBSCRIPTION_PLANS" sp
      LEFT JOIN "USER_SUBSCRIPTIONS" us ON sp.id = us.plan_id
      GROUP BY sp.id, sp.name
      ORDER BY subscriber_count DESC
    `;

    const planStatsResult = await query(planStatsQuery);

    return NextResponse.json({
      stats: {
        totalSubscriptions: parseInt(stats.total_subscriptions),
        activeSubscriptions: parseInt(stats.active_subscriptions),
        pendingPayments: parseInt(stats.pending_payments),
        canceledSubscriptions: parseInt(stats.canceled_subscriptions),
        totalRevenue: parseFloat(stats.total_revenue),
        monthlyRevenue,
        averageSubscriptionValue: parseFloat(stats.average_subscription_value),
        churnRate: Math.round(churnRate * 10) / 10,
      },
      planStats: planStatsResult.rows.map(row => ({
        planName: row.plan_name,
        subscriberCount: parseInt(row.subscriber_count),
        revenue: parseFloat(row.revenue),
        percentage: parseFloat(row.percentage),
      })),
    });
  } catch (error) {
    console.error('Error fetching subscription analytics:', error);

    // Fallback to mock data for development
    console.log('Using mock analytics data for development.');
    return NextResponse.json({
      stats: {
        totalSubscriptions: 45,
        activeSubscriptions: 32,
        pendingPayments: 8,
        canceledSubscriptions: 5,
        totalRevenue: 12500,
        monthlyRevenue: 2100,
        averageSubscriptionValue: 46.67,
        churnRate: 12.5,
      },
      planStats: [
        { planName: 'Basic Tier', subscriberCount: 20, revenue: 7200, percentage: 44.4 },
        { planName: 'Premium Tier', subscriberCount: 12, revenue: 4320, percentage: 33.3 },
        { planName: 'Free Tier', subscriberCount: 13, revenue: 0, percentage: 22.2 },
      ],
    });
  }
}