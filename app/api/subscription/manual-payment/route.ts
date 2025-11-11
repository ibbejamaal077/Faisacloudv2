import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { subscriptionId, paymentProofDetails } = await request.json();

    if (!subscriptionId || !paymentProofDetails) {
      return NextResponse.json({ message: 'Subscription ID and payment proof details are required' }, { status: 400 });
    }

    // Check if the subscription belongs to the user and is in PENDING_PAYMENT status
    const existingSubscription = await query(
      'SELECT * FROM USER_SUBSCRIPTIONS WHERE id = $1 AND user_id = $2 AND status = $3',
      [subscriptionId, user.id, 'PENDING_PAYMENT']
    );

    if (existingSubscription.rows.length === 0) {
      return NextResponse.json({ message: 'Subscription not found, does not belong to user, or is not pending payment' }, { status: 404 });
    }

    // Store payment proof details. In a real app, this might involve uploading files
    // and storing references, or more structured data.
    // For now, we'll update the payment_gateway_subscription_id with the proof.
    await query(
      `UPDATE USER_SUBSCRIPTIONS
       SET payment_gateway_subscription_id = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [JSON.stringify(paymentProofDetails), subscriptionId]
    );

    return NextResponse.json({ message: 'Payment proof submitted successfully. Awaiting admin verification.' }, { status: 200 });
  } catch (error) {
    console.error('Error submitting manual payment proof:', error);
    return NextResponse.json({ message: 'Error submitting manual payment proof' }, { status: 500 });
  }
}