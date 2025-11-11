-- Create SUBSCRIPTION_PLANS table
CREATE TABLE SUBSCRIPTION_PLANS (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    duration_unit VARCHAR(50) NOT NULL, -- e.g., 'DAY', 'MONTH', 'YEAR'
    duration_value INTEGER NOT NULL,
    features_included JSONB DEFAULT '{}', -- e.g., { 'max_sales': 50, 'max_products': 100, 'reports_access': ['basic'] }
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create USER_SUBSCRIPTIONS table
CREATE TABLE USER_SUBSCRIPTIONS (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    plan_id VARCHAR(255) NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(50) NOT NULL, -- e.g., 'ACTIVE', 'CANCELED', 'EXPIRED', 'PENDING_PAYMENT'
    payment_gateway_subscription_id VARCHAR(255), -- ID from Stripe/PayPal or reference for manual payment
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES USERS(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES SUBSCRIPTION_PLANS(id) ON DELETE RESTRICT
);

-- Add initial subscription plans (example data)
INSERT INTO SUBSCRIPTION_PLANS (id, name, description, price, currency, duration_unit, duration_value, features_included) VALUES
('free_monthly', 'Free Tier', 'Limited features for evaluation', 0.00, 'USD', 'MONTH', 1, '{"max_sales": 50, "max_products": 100, "reports_access": ["basic"]}'),
('basic_monthly', 'Basic Tier', 'Full sales and inventory management', 19.99, 'USD', 'MONTH', 1, '{"max_sales": "unlimited", "max_products": "unlimited", "reports_access": ["basic", "sales_summary"]}'),
('premium_monthly', 'Premium Tier', 'All features including advanced reporting and analytics', 49.99, 'USD', 'MONTH', 1, '{"max_sales": "unlimited", "max_products": "unlimited", "reports_access": ["basic", "sales_summary", "profit_loss", "top_products", "custom_reports"]}');