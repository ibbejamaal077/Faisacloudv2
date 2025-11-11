import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    console.log('Attempting to fetch subscription plans from database.');
    const result = await query('SELECT * FROM "SUBSCRIPTION_PLANS" ORDER BY price ASC');
    console.log('Successfully fetched subscription plans:', result.rows.length, 'plans found.');
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching subscription plans:', error);

    // Fallback to mock data for development
    console.log('Using mock subscription plans data for development.');
    const mockPlans = [
      {
        id: 'free_monthly',
        name: 'Free Tier',
        description: 'Limited features for evaluation',
        price: 0,
        currency: 'USD',
        duration_unit: 'MONTH',
        duration_value: 1,
        features_included: { max_sales: 50, max_products: 100, reports_access: ['basic'] }
      },
      {
        id: 'basic_monthly',
        name: 'Basic Tier',
        description: 'Full sales and inventory management',
        price: 19.99,
        currency: 'USD',
        duration_unit: 'MONTH',
        duration_value: 1,
        features_included: { max_sales: 'unlimited', max_products: 'unlimited', reports_access: ['basic', 'sales_summary'] }
      },
      {
        id: 'premium_monthly',
        name: 'Premium Tier',
        description: 'All features including advanced reporting and analytics',
        price: 49.99,
        currency: 'USD',
        duration_unit: 'MONTH',
        duration_value: 1,
        features_included: { max_sales: 'unlimited', max_products: 'unlimited', reports_access: ['basic', 'sales_summary', 'profit_loss', 'top_products', 'custom_reports'] }
      }
    ];

    return NextResponse.json(mockPlans);
  }
}