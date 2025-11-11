import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const subscriptionId = params.id;
    const { status } = await request.json();

    if (!status) {
      return NextResponse.json({ message: 'Status is required' }, { status: 400 });
    }

    // Validate status
    const validStatuses = ['ACTIVE', 'PENDING_PAYMENT', 'CANCELED', 'EXPIRED'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ message: 'Invalid status' }, { status: 400 });
    }

    // Check if subscription exists
    const existingSubscription = await query(
      'SELECT * FROM "USER_SUBSCRIPTIONS" WHERE id = $1',
      [subscriptionId]
    );

    if (existingSubscription.rows.length === 0) {
      return NextResponse.json({ message: 'Subscription not found' }, { status: 404 });
    }

    // Update the subscription status
    await query(
      'UPDATE "USER_SUBSCRIPTIONS" SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [status, subscriptionId]
    );

    return NextResponse.json({ message: 'Subscription status updated successfully' });
  } catch (error) {
    console.error('Error updating subscription status:', error);
    return NextResponse.json({ message: 'Error updating subscription status' }, { status: 500 });
  }
}