-- Add subscription fields to users table
ALTER TABLE users ADD COLUMN subscription_status VARCHAR(50) DEFAULT 'free_trial';
ALTER TABLE users ADD COLUMN subscription_platform VARCHAR(20); -- 'stripe', 'apple', 'google'
ALTER TABLE users ADD COLUMN subscription_tier VARCHAR(20) DEFAULT 'free'; -- 'free', 'premium'
ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR(255);
ALTER TABLE users ADD COLUMN stripe_subscription_id VARCHAR(255);
ALTER TABLE users ADD COLUMN subscription_start_date TIMESTAMP;
ALTER TABLE users ADD COLUMN subscription_end_date TIMESTAMP;
ALTER TABLE users ADD COLUMN subscription_cancel_at_period_end BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN trial_start_date TIMESTAMP;
ALTER TABLE users ADD COLUMN trial_end_date TIMESTAMP;
ALTER TABLE users ADD COLUMN ai_generations_used INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN ai_generations_reset_date DATE;
ALTER TABLE users ADD COLUMN recipes_saved_count INTEGER DEFAULT 0;

-- Create recipe generation history table (prevent gaming the system)
CREATE TABLE recipe_generation_history (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  generated_at TIMESTAMP DEFAULT NOW(),
  recipe_name VARCHAR(255),
  recipe_data JSON,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_recipe_generation_history_user_id ON recipe_generation_history(user_id);
CREATE INDEX idx_recipe_generation_history_generated_at ON recipe_generation_history(generated_at);
