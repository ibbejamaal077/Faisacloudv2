import { NextResponse } from 'next/server';
import { getUserActiveSubscription, checkFeatureAccess } from '@/lib/subscription-server';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const userSubscription = await getUserActiveSubscription(user.id);
    const canAccessAdvancedReports = checkFeatureAccess(userSubscription, 'reports_access', 'advanced');

    return NextResponse.json({ userSubscription, canAccessAdvancedReports });
  } catch (error) {
    console.error('Failed to fetch subscription status:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}