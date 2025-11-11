import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getUserActiveSubscription, checkFeatureAccess } from '@/lib/subscription-server';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { feature, value } = await request.json();

    const subscription = await getUserActiveSubscription(user.id);
    const hasAccess = checkFeatureAccess(subscription, feature, value);

    return NextResponse.json({
      hasAccess,
      subscription: subscription ? {
        id: subscription.id,
        plan_name: subscription.plan_name,
        status: subscription.status,
        end_date: subscription.end_date,
      } : null
    });
  } catch (error) {
    console.error('Error checking subscription feature:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}