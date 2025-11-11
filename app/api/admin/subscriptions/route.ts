import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const result = await query(`
      SELECT
        us.id,
        us.user_id,
        us.plan_id,
        us.start_date,
        us.end_date,
        us.status,
        us.payment_gateway_subscription_id,
        us.created_at,
        us.updated_at,
        u.email AS user_email,
        u.name AS user_name,
        u.role AS user_role,
        sp.name AS plan_name,
        sp.price AS plan_price,
        sp.currency AS plan_currency,
        sp.duration_unit AS plan_duration_unit,
        sp.duration_value AS plan_duration_value
      FROM "USER_SUBSCRIPTIONS" us
      JOIN "USERS" u ON us.user_id = u.id
      JOIN "SUBSCRIPTION_PLANS" sp ON us.plan_id = sp.id
      ORDER BY us.created_at DESC
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching all subscriptions:', error);

    // Fallback to mock data for development
    console.log('Using mock subscription data for development.');
    const mockSubscriptions = [
      {
        id: 'sub_1',
        user_id: '1',
        user_email: 'admin@pos.com',
        user_name: 'Admin User',
        user_role: 'admin',
        plan_id: 'basic_monthly',
        plan_name: 'Basic Tier',
        plan_price: 19.99,
        plan_currency: 'USD',
        plan_duration_unit: 'MONTH',
        plan_duration_value: 1,
        start_date: '2024-01-01T00:00:00.000Z',
        end_date: '2024-02-01T00:00:00.000Z',
        status: 'ACTIVE',
        payment_gateway_subscription_id: null,
        created_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
      },
      {
        id: 'sub_2',
        user_id: '2',
        user_email: 'manager@pos.com',
        user_name: 'Store Manager',
        user_role: 'manager',
        plan_id: 'premium_monthly',
        plan_name: 'Premium Tier',
        plan_price: 49.99,
        plan_currency: 'USD',
        plan_duration_unit: 'MONTH',
        plan_duration_value: 1,
        start_date: '2024-01-01T00:00:00.000Z',
        end_date: '2024-02-01T00:00:00.000Z',
        status: 'PENDING_PAYMENT',
        payment_gateway_subscription_id: null,
        created_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
      },
      {
        id: 'sub_3',
        user_id: '3',
        user_email: 'cashier@pos.com',
        user_name: 'Cashier User',
        user_role: 'cashier',
        plan_id: 'free_monthly',
        plan_name: 'Free Tier',
        plan_price: 0,
        plan_currency: 'USD',
        plan_duration_unit: 'MONTH',
        plan_duration_value: 1,
        start_date: '2024-01-15T00:00:00.000Z',
        end_date: '2024-02-15T00:00:00.000Z',
        status: 'ACTIVE',
        payment_gateway_subscription_id: null,
        created_at: '2024-01-15T00:00:00.000Z',
        updated_at: '2024-01-15T00:00:00.000Z',
      },
    ];

    return NextResponse.json(mockSubscriptions);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { subscriptionId, userId, planId, status, endDate } = await request.json();

    if (!subscriptionId) {
      return NextResponse.json({ message: 'Subscription ID is required' }, { status: 400 });
    }

    // Check if this is an update or create operation
    const existingSub = await query('SELECT * FROM "USER_SUBSCRIPTIONS" WHERE id = $1', [subscriptionId]);

    if (existingSub.rows.length === 0) {
      // Create new subscription
      if (!userId || !planId) {
        return NextResponse.json({ message: 'User ID and Plan ID are required for new subscriptions' }, { status: 400 });
      }

      // Fetch the plan details to calculate end_date
      const planResult = await query('SELECT * FROM "SUBSCRIPTION_PLANS" WHERE id = $1', [planId]);
      if (planResult.rows.length === 0) {
        return NextResponse.json({ message: 'Subscription plan not found' }, { status: 404 });
      }
      const plan = planResult.rows[0];

      const startDate = new Date();
      let calculatedEndDate = new Date(startDate);

      switch (plan.duration_unit) {
        case 'DAY':
          calculatedEndDate.setDate(startDate.getDate() + plan.duration_value);
          break;
        case 'MONTH':
          calculatedEndDate.setMonth(startDate.getMonth() + plan.duration_value);
          break;
        case 'YEAR':
          calculatedEndDate.setFullYear(startDate.getFullYear() + plan.duration_value);
          break;
        default:
          return NextResponse.json({ message: 'Invalid plan duration unit' }, { status: 400 });
      }

      const newSubscriptionId = uuidv4();

      await query(
        `INSERT INTO "USER_SUBSCRIPTIONS" (id, user_id, plan_id, start_date, end_date, status)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [newSubscriptionId, userId, planId, startDate, calculatedEndDate, status || 'ACTIVE']
      );

      return NextResponse.json({
        message: 'Subscription created successfully',
        subscriptionId: newSubscriptionId
      }, { status: 201 });
    } else {
      // Update existing subscription
      const updateFields = [];
      const updateValues = [];
      let paramCount = 1;

      if (status && status !== existingSub.rows[0].status) {
        updateFields.push(`status = $${paramCount}`);
        updateValues.push(status);
        paramCount++;
      }

      if (planId && planId !== existingSub.rows[0].plan_id) {
        updateFields.push(`plan_id = $${paramCount}`);
        updateValues.push(planId);
        paramCount++;
      }

      if (endDate) {
        updateFields.push(`end_date = $${paramCount}`);
        updateValues.push(new Date(endDate));
        paramCount++;
      }

      if (updateFields.length > 0) {
        updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
        updateValues.push(subscriptionId); // Add subscriptionId at the end

        const updateQuery = `
          UPDATE "USER_SUBSCRIPTIONS"
          SET ${updateFields.join(', ')}
          WHERE id = $${paramCount}
        `;

        await query(updateQuery, updateValues);

        return NextResponse.json({
          message: 'Subscription updated successfully',
          subscriptionId
        }, { status: 200 });
      } else {
        return NextResponse.json({
          message: 'No changes to update',
          subscriptionId
        }, { status: 200 });
      }
    }
  } catch (error) {
    console.error('Error processing subscription:', error);
    return NextResponse.json({ message: 'Error processing subscription' }, { status: 500 });
  }
}