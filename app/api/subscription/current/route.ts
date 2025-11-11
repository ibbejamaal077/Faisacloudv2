import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser(request);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.id;

    const result = await query(
      `SELECT
        us.id,
        us.start_date,
        us.end_date,
        us.status,
        sp.name AS plan_name,
        sp.description AS plan_description,
        sp.price AS plan_price,
        sp.currency AS plan_currency,
        sp.duration_unit AS plan_duration_unit,
        sp.duration_value AS plan_duration_value,
        sp.features_included AS plan_features_included
      FROM "USER_SUBSCRIPTIONS" us
      JOIN "SUBSCRIPTION_PLANS" sp ON us.plan_id = sp.id
      WHERE us.user_id = $1 AND us.status = 'ACTIVE'
      ORDER BY us.end_date DESC
      LIMIT 1`,
      [userId]
    );

    if (result.rows.length > 0) {
      return NextResponse.json(result.rows[0]);
    } else {
      // Return null for no active subscription (this is expected for new users)
      return NextResponse.json(null);
    }
  } catch (error) {
    console.error('Error fetching current subscription:', error);

    // Fallback to mock data for development - return null (no active subscription)
    console.log('Using mock current subscription data for development (no active subscription).');
    return NextResponse.json(null);
  }
}