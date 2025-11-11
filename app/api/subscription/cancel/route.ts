import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { subscriptionId } = await request.json();

    if (!subscriptionId) {
      return NextResponse.json({ message: 'Subscription ID is required' }, { status: 400 });
    }

    // Check if the subscription belongs to the user
    const existingSubscription = await query(
      'SELECT * FROM USER_SUBSCRIPTIONS WHERE id = $1 AND user_id = $2',
      [subscriptionId, user.id]
    );

    if (existingSubscription.rows.length === 0) {
      return NextResponse.json({ message: 'Subscription not found or does not belong to user' }, { status: 404 });
    }

    // Update the subscription status to 'CANCELED'
    await query(
      'UPDATE USER_SUBSCRIPTIONS SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['CANCELED', subscriptionId]
    );

    return NextResponse.json({ message: 'Subscription canceled successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error canceling subscription:', error);
    return NextResponse.json({ message: 'Error canceling subscription' }, { status: 500 });
  }
}