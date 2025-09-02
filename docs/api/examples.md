# TripBudget Buddy API Usage Examples

This document provides examples of how to use the TripBudget Buddy API for common operations.

## Authentication

### Sign Up a New User

```javascript
const signUp = async (email, password, userData) => {
  const response = await fetch('https://your-supabase-project.supabase.co/auth/v1/signup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': 'your-supabase-anon-key'
    },
    body: JSON.stringify({
      email,
      password,
      data: userData
    })
  });
  
  return await response.json();
};

// Example usage
const result = await signUp(
  'user@example.com',
  'securepassword',
  {
    name: 'John Doe',
    currencyPreference: 'USD'
  }
);

console.log(result.access_token); // JWT token
console.log(result.user.id); // User ID
```

### Sign In

```javascript
const signIn = async (email, password) => {
  const response = await fetch('https://your-supabase-project.supabase.co/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': 'your-supabase-anon-key'
    },
    body: JSON.stringify({
      email,
      password
    })
  });
  
  return await response.json();
};

// Example usage
const result = await signIn('user@example.com', 'securepassword');

console.log(result.access_token); // JWT token
console.log(result.user.id); // User ID
```

## Trip Management

### Create a New Trip

```javascript
const createTrip = async (token, tripData) => {
  const response = await fetch('https://your-supabase-project.supabase.co/rest/v1/trips', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': 'your-supabase-anon-key',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(tripData)
  });
  
  return await response.json();
};

// Example usage
const tripData = {
  user_id: 'user_id', // From authentication
  trip_name: 'Europe Summer 2024',
  start_date: '2024-06-01',
  end_date: '2024-06-15',
  currency: 'USD',
  budget_amount: 5000.00
};

const newTrip = await createTrip(token, tripData);
console.log(newTrip.trip_id); // New trip ID
```

### Add Categories to a Trip

```javascript
const addCategories = async (token, categories) => {
  const response = await fetch('https://your-supabase-project.supabase.co/rest/v1/expense_categories', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': 'your-supabase-anon-key',
      'Authorization': `Bearer ${token}`,
      'Prefer': 'return=representation'
    },
    body: JSON.stringify(categories)
  });
  
  return await response.json();
};

// Example usage
const categories = [
  {
    trip_id: 'trip_id', // From createTrip
    category_name: 'Accommodation',
    estimated_amount: 2000.00
  },
  {
    trip_id: 'trip_id', // From createTrip
    category_name: 'Food & Dining',
    estimated_amount: 1000.00
  },
  {
    trip_id: 'trip_id', // From createTrip
    category_name: 'Activities',
    estimated_amount: 800.00
  }
];

const newCategories = await addCategories(token, categories);
console.log(newCategories); // Array of created categories
```

### Get All Trips for a User

```javascript
const getUserTrips = async (token, userId) => {
  const response = await fetch(
    `https://your-supabase-project.supabase.co/rest/v1/trips?user_id=eq.${userId}&select=*,categories:expense_categories(*)`,
    {
      method: 'GET',
      headers: {
        'apikey': 'your-supabase-anon-key',
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  return await response.json();
};

// Example usage
const trips = await getUserTrips(token, 'user_id');
console.log(trips); // Array of trips with categories
```

## Expense Tracking

### Add an Expense

```javascript
const addExpense = async (token, expenseData) => {
  const response = await fetch('https://your-supabase-project.supabase.co/rest/v1/trip_expenses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': 'your-supabase-anon-key',
      'Authorization': `Bearer ${token}`,
      'Prefer': 'return=representation'
    },
    body: JSON.stringify(expenseData)
  });
  
  return await response.json();
};

// Example usage
const expenseData = {
  trip_id: 'trip_id', // From createTrip
  category_id: 'category_id', // From addCategories
  description: 'Hotel in Paris',
  amount: 500.00,
  date: new Date().toISOString(),
  payer_id: 'user_id', // From authentication
  shared_with: [] // Empty array for personal expense
};

const newExpense = await addExpense(token, expenseData);
console.log(newExpense.expense_id); // New expense ID
```

### Get Expenses for a Trip

```javascript
const getTripExpenses = async (token, tripId) => {
  const response = await fetch(
    `https://your-supabase-project.supabase.co/rest/v1/trip_expenses?trip_id=eq.${tripId}&select=*,category:expense_categories(category_id,category_name),payer:users(user_id,name)`,
    {
      method: 'GET',
      headers: {
        'apikey': 'your-supabase-anon-key',
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  return await response.json();
};

// Example usage
const expenses = await getTripExpenses(token, 'trip_id');
console.log(expenses); // Array of expenses with category and payer info
```

## Shared Trips

### Share a Trip with Another User

```javascript
const shareTrip = async (token, tripId, userEmail) => {
  // First, find the user by email
  const userResponse = await fetch(
    `https://your-supabase-project.supabase.co/rest/v1/users?email=eq.${encodeURIComponent(userEmail)}&select=user_id`,
    {
      method: 'GET',
      headers: {
        'apikey': 'your-supabase-anon-key',
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  const users = await userResponse.json();
  
  if (users.length === 0) {
    throw new Error('User not found');
  }
  
  const userId = users[0].user_id;
  
  // Then create the share record
  const shareResponse = await fetch('https://your-supabase-project.supabase.co/rest/v1/shared_trip_members', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': 'your-supabase-anon-key',
      'Authorization': `Bearer ${token}`,
      'Prefer': 'return=representation'
    },
    body: JSON.stringify({
      trip_id: tripId,
      user_id: userId
    })
  });
  
  return await shareResponse.json();
};

// Example usage
const shareResult = await shareTrip(token, 'trip_id', 'friend@example.com');
console.log(shareResult); // Shared trip member record
```

### Get Shared Trips

```javascript
const getSharedTrips = async (token, userId) => {
  const response = await fetch(
    `https://your-supabase-project.supabase.co/rest/v1/shared_trip_members?user_id=eq.${userId}&select=*,trip:trips(*)`,
    {
      method: 'GET',
      headers: {
        'apikey': 'your-supabase-anon-key',
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  return await response.json();
};

// Example usage
const sharedTrips = await getSharedTrips(token, 'user_id');
console.log(sharedTrips); // Array of shared trips
```

## Subscription Management

### Create or Update a Subscription

```javascript
const updateSubscription = async (token, subscriptionData) => {
  const response = await fetch('https://your-supabase-project.supabase.co/rest/v1/subscriptions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': 'your-supabase-anon-key',
      'Authorization': `Bearer ${token}`,
      'Prefer': 'return=representation'
    },
    body: JSON.stringify(subscriptionData)
  });
  
  return await response.json();
};

// Example usage
const now = new Date();
const expiresAt = new Date(now);
expiresAt.setMonth(now.getMonth() + 1); // 1 month from now

const subscriptionData = {
  user_id: 'user_id', // From authentication
  tier: 'premium',
  status: 'active',
  subscription_id: 'sub_123456', // From payment processor
  customer_id: 'cus_123456', // From payment processor
  started_at: now.toISOString(),
  expires_at: expiresAt.toISOString()
};

const subscription = await updateSubscription(token, subscriptionData);
console.log(subscription); // Subscription record
```

### Get User Subscription

```javascript
const getUserSubscription = async (token, userId) => {
  const response = await fetch(
    `https://your-supabase-project.supabase.co/rest/v1/subscriptions?user_id=eq.${userId}&select=*`,
    {
      method: 'GET',
      headers: {
        'apikey': 'your-supabase-anon-key',
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  const subscriptions = await response.json();
  return subscriptions.length > 0 ? subscriptions[0] : null;
};

// Example usage
const subscription = await getUserSubscription(token, 'user_id');
console.log(subscription); // Subscription record or null
```

## Using Supabase Client Library

The examples above use fetch directly, but you can also use the Supabase client library for a more convenient API:

```javascript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://your-supabase-project.supabase.co';
const supabaseKey = 'your-supabase-anon-key';
const supabase = createClient(supabaseUrl, supabaseKey);

// Sign up
const { data: authData, error: authError } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'securepassword',
  options: {
    data: {
      name: 'John Doe',
      currencyPreference: 'USD'
    }
  }
});

// Create a trip
const { data: tripData, error: tripError } = await supabase
  .from('trips')
  .insert({
    user_id: authData.user.id,
    trip_name: 'Europe Summer 2024',
    start_date: '2024-06-01',
    end_date: '2024-06-15',
    currency: 'USD',
    budget_amount: 5000.00
  })
  .select();

// Get trips with categories
const { data: trips, error: tripsError } = await supabase
  .from('trips')
  .select(`
    *,
    categories:expense_categories(*)
  `)
  .eq('user_id', authData.user.id);
```

