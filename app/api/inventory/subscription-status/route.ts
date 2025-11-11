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
    // Assuming 'max_products' is the feature relevant for product management
    const canAddMoreProducts = checkFeatureAccess(userSubscription, 'max_products', 0); // Check if any products can be added

    return NextResponse.json({ userSubscription, canAddMoreProducts });
  } catch (error) {
    console.error('Failed to fetch inventory subscription status:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}