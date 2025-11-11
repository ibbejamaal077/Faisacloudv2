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

    const { planId, paymentDetails } = await request.json();

    if (!planId) {
      return NextResponse.json({ message: 'Plan ID is required' }, { status: 400 });
    }

    // Fetch the plan details to calculate end_date
    const planResult = await query('SELECT * FROM SUBSCRIPTION_PLANS WHERE id = $1', [planId]);
    if (planResult.rows.length === 0) {
      return NextResponse.json({ message: 'Subscription plan not found' }, { status: 404 });
    }
    const plan = planResult.rows[0];

    const startDate = new Date();
    let endDate = new Date(startDate);

    switch (plan.duration_unit) {
      case 'DAY':
        endDate.setDate(startDate.getDate() + plan.duration_value);
        break;
      case 'MONTH':
        endDate.setMonth(startDate.getMonth() + plan.duration_value);
        break;
      case 'YEAR':
        endDate.setFullYear(startDate.getFullYear() + plan.duration_value);
        break;
      default:
        return NextResponse.json({ message: 'Invalid plan duration unit' }, { status: 400 });
    }

    // For manual payments, status is PENDING_PAYMENT, and paymentDetails can be a reference
    const subscriptionId = uuidv4();
    const status = 'PENDING_PAYMENT'; // Or 'ACTIVE' if payment is automatically verified

    await query(
      `INSERT INTO USER_SUBSCRIPTIONS (id, user_id, plan_id, start_date, end_date, status, payment_gateway_subscription_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [subscriptionId, user.id, planId, startDate, endDate, status, JSON.stringify(paymentDetails)]
    );

    return NextResponse.json({ message: 'Subscription initiated successfully', subscriptionId, status }, { status: 200 });
  } catch (error) {
    console.error('Error subscribing user:', error);
    return NextResponse.json({ message: 'Error subscribing user' }, { status: 500 });
  }
}