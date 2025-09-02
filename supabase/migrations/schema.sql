-- Create schema for TripBudget Buddy

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  currency_preference TEXT DEFAULT 'USD',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create trips table
CREATE TABLE IF NOT EXISTS trips (
  trip_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  trip_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  currency TEXT DEFAULT 'USD',
  budget_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  actual_amount DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create expense categories table
CREATE TABLE IF NOT EXISTS expense_categories (
  category_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
  category_name TEXT NOT NULL,
  estimated_amount DECIMAL(10, 2) DEFAULT 0,
  actual_amount DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create trip expenses table
CREATE TABLE IF NOT EXISTS trip_expenses (
  expense_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
  category_id UUID REFERENCES expense_categories(category_id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  payer_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
  shared_with JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create shared trip members table
CREATE TABLE IF NOT EXISTS shared_trip_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(trip_id, user_id)
);

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  tier TEXT NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'active',
  subscription_id TEXT,
  customer_id TEXT,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Set up Row Level Security policies

-- Users table policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY users_select_own ON users
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY users_insert_own ON users
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY users_update_own ON users
  FOR UPDATE USING (auth.uid() = user_id);

-- Trips table policies
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;

CREATE POLICY trips_select_own ON trips
  FOR SELECT USING (
    auth.uid() = user_id OR 
    auth.uid() IN (
      SELECT user_id FROM shared_trip_members WHERE trip_id = trips.trip_id
    )
  );

CREATE POLICY trips_insert_own ON trips
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY trips_update_own ON trips
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY trips_delete_own ON trips
  FOR DELETE USING (auth.uid() = user_id);

-- Expense categories table policies
ALTER TABLE expense_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY expense_categories_select_own ON expense_categories
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = expense_categories.trip_id 
      AND (
        trips.user_id = auth.uid() OR 
        auth.uid() IN (
          SELECT user_id FROM shared_trip_members WHERE trip_id = trips.trip_id
        )
      )
    )
  );

CREATE POLICY expense_categories_insert_own ON expense_categories
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = expense_categories.trip_id 
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY expense_categories_update_own ON expense_categories
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = expense_categories.trip_id 
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY expense_categories_delete_own ON expense_categories
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = expense_categories.trip_id 
      AND trips.user_id = auth.uid()
    )
  );

-- Trip expenses table policies
ALTER TABLE trip_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY trip_expenses_select_own ON trip_expenses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = trip_expenses.trip_id 
      AND (
        trips.user_id = auth.uid() OR 
        auth.uid() IN (
          SELECT user_id FROM shared_trip_members WHERE trip_id = trips.trip_id
        )
      )
    )
  );

CREATE POLICY trip_expenses_insert_own ON trip_expenses
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = trip_expenses.trip_id 
      AND (
        trips.user_id = auth.uid() OR 
        auth.uid() IN (
          SELECT user_id FROM shared_trip_members WHERE trip_id = trips.trip_id
        )
      )
    )
  );

CREATE POLICY trip_expenses_update_own ON trip_expenses
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = trip_expenses.trip_id 
      AND (
        trips.user_id = auth.uid() OR 
        payer_id = auth.uid()
      )
    )
  );

CREATE POLICY trip_expenses_delete_own ON trip_expenses
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = trip_expenses.trip_id 
      AND (
        trips.user_id = auth.uid() OR 
        payer_id = auth.uid()
      )
    )
  );

-- Shared trip members table policies
ALTER TABLE shared_trip_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY shared_trip_members_select_own ON shared_trip_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = shared_trip_members.trip_id 
      AND (
        trips.user_id = auth.uid() OR 
        auth.uid() IN (
          SELECT user_id FROM shared_trip_members WHERE trip_id = trips.trip_id
        )
      )
    )
  );

CREATE POLICY shared_trip_members_insert_own ON shared_trip_members
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = shared_trip_members.trip_id 
      AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY shared_trip_members_delete_own ON shared_trip_members
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM trips 
      WHERE trips.trip_id = shared_trip_members.trip_id 
      AND trips.user_id = auth.uid()
    )
  );

-- Subscriptions table policies
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY subscriptions_select_own ON subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY subscriptions_insert_own ON subscriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY subscriptions_update_own ON subscriptions
  FOR UPDATE USING (auth.uid() = user_id);

-- Create functions and triggers

-- Function to update trip actual amount when expenses change
CREATE OR REPLACE FUNCTION update_trip_actual_amount()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE trips
  SET actual_amount = (
    SELECT COALESCE(SUM(amount), 0)
    FROM trip_expenses
    WHERE trip_id = NEW.trip_id
  ),
  updated_at = NOW()
  WHERE trip_id = NEW.trip_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updating trip actual amount
CREATE TRIGGER trip_expenses_after_insert_update
AFTER INSERT OR UPDATE OR DELETE ON trip_expenses
FOR EACH ROW
EXECUTE FUNCTION update_trip_actual_amount();

-- Function to update category actual amount when expenses change
CREATE OR REPLACE FUNCTION update_category_actual_amount()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.category_id IS NOT NULL THEN
      UPDATE expense_categories
      SET actual_amount = (
        SELECT COALESCE(SUM(amount), 0)
        FROM trip_expenses
        WHERE category_id = OLD.category_id
      ),
      updated_at = NOW()
      WHERE category_id = OLD.category_id;
    END IF;
  ELSE
    IF NEW.category_id IS NOT NULL THEN
      UPDATE expense_categories
      SET actual_amount = (
        SELECT COALESCE(SUM(amount), 0)
        FROM trip_expenses
        WHERE category_id = NEW.category_id
      ),
      updated_at = NOW()
      WHERE category_id = NEW.category_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updating category actual amount
CREATE TRIGGER trip_expenses_category_after_insert_update
AFTER INSERT OR UPDATE OR DELETE ON trip_expenses
FOR EACH ROW
EXECUTE FUNCTION update_category_actual_amount();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updating timestamps
CREATE TRIGGER users_update_timestamp
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER trips_update_timestamp
BEFORE UPDATE ON trips
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER expense_categories_update_timestamp
BEFORE UPDATE ON expense_categories
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER trip_expenses_update_timestamp
BEFORE UPDATE ON trip_expenses
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER subscriptions_update_timestamp
BEFORE UPDATE ON subscriptions
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

