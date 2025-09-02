# TripBudget Buddy API Endpoints

This document describes the available API endpoints for the TripBudget Buddy application.

## Base URL

All API endpoints are relative to the Supabase project URL:

```
https://your-supabase-project.supabase.co
```

## Authentication Endpoints

### Sign Up

Create a new user account.

```
POST /auth/v1/signup
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "data": {
    "name": "John Doe",
    "currencyPreference": "USD"
  }
}
```

**Response:**

```json
{
  "access_token": "jwt_token",
  "token_type": "bearer",
  "expires_in": 3600,
  "refresh_token": "refresh_token",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "app_metadata": {},
    "user_metadata": {
      "name": "John Doe",
      "currencyPreference": "USD"
    }
  }
}
```

### Sign In

Sign in with email and password.

```
POST /auth/v1/token?grant_type=password
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**

```json
{
  "access_token": "jwt_token",
  "token_type": "bearer",
  "expires_in": 3600,
  "refresh_token": "refresh_token",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "app_metadata": {},
    "user_metadata": {
      "name": "John Doe",
      "currencyPreference": "USD"
    }
  }
}
```

### Sign Out

Sign out the current user.

```
POST /auth/v1/logout
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```json
{
  "message": "Signed out successfully"
}
```

## User Endpoints

### Get User Profile

Get the current user's profile.

```
GET /rest/v1/users?user_id=eq.{user_id}&select=*
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```json
[
  {
    "user_id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "currency_preference": "USD",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
]
```

### Update User Profile

Update the current user's profile.

```
PATCH /rest/v1/users?user_id=eq.{user_id}
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "John Smith",
  "currency_preference": "EUR"
}
```

**Response:**

```
204 No Content
```

## Trip Endpoints

### Get All Trips

Get all trips for the current user.

```
GET /rest/v1/trips?user_id=eq.{user_id}&select=*
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```json
[
  {
    "trip_id": "trip_id",
    "user_id": "user_id",
    "trip_name": "Europe Summer 2024",
    "start_date": "2024-06-01",
    "end_date": "2024-06-15",
    "currency": "USD",
    "budget_amount": 5000.00,
    "actual_amount": 4500.00,
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
]
```

### Get Trip with Categories

Get a trip with its expense categories.

```
GET /rest/v1/trips?trip_id=eq.{trip_id}&select=*,categories:expense_categories(*)
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```json
[
  {
    "trip_id": "trip_id",
    "user_id": "user_id",
    "trip_name": "Europe Summer 2024",
    "start_date": "2024-06-01",
    "end_date": "2024-06-15",
    "currency": "USD",
    "budget_amount": 5000.00,
    "actual_amount": 4500.00,
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z",
    "categories": [
      {
        "category_id": "category_id",
        "trip_id": "trip_id",
        "category_name": "Accommodation",
        "estimated_amount": 2000.00,
        "actual_amount": 1800.00,
        "created_at": "2023-01-01T00:00:00Z",
        "updated_at": "2023-01-01T00:00:00Z"
      }
    ]
  }
]
```

### Create Trip

Create a new trip.

```
POST /rest/v1/trips
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "user_id": "user_id",
  "trip_name": "Europe Summer 2024",
  "start_date": "2024-06-01",
  "end_date": "2024-06-15",
  "currency": "USD",
  "budget_amount": 5000.00
}
```

**Response:**

```json
{
  "trip_id": "trip_id",
  "user_id": "user_id",
  "trip_name": "Europe Summer 2024",
  "start_date": "2024-06-01",
  "end_date": "2024-06-15",
  "currency": "USD",
  "budget_amount": 5000.00,
  "actual_amount": 0.00,
  "created_at": "2023-01-01T00:00:00Z",
  "updated_at": "2023-01-01T00:00:00Z"
}
```

### Update Trip

Update an existing trip.

```
PATCH /rest/v1/trips?trip_id=eq.{trip_id}
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "trip_name": "Europe Summer 2024 - Updated",
  "budget_amount": 5500.00
}
```

**Response:**

```
204 No Content
```

### Delete Trip

Delete a trip.

```
DELETE /rest/v1/trips?trip_id=eq.{trip_id}
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```
204 No Content
```

## Expense Category Endpoints

### Get Categories for Trip

Get all expense categories for a trip.

```
GET /rest/v1/expense_categories?trip_id=eq.{trip_id}&select=*
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```json
[
  {
    "category_id": "category_id",
    "trip_id": "trip_id",
    "category_name": "Accommodation",
    "estimated_amount": 2000.00,
    "actual_amount": 1800.00,
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
]
```

### Create Category

Create a new expense category.

```
POST /rest/v1/expense_categories
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "trip_id": "trip_id",
  "category_name": "Food & Dining",
  "estimated_amount": 1000.00
}
```

**Response:**

```json
{
  "category_id": "category_id",
  "trip_id": "trip_id",
  "category_name": "Food & Dining",
  "estimated_amount": 1000.00,
  "actual_amount": 0.00,
  "created_at": "2023-01-01T00:00:00Z",
  "updated_at": "2023-01-01T00:00:00Z"
}
```

### Update Category

Update an existing expense category.

```
PATCH /rest/v1/expense_categories?category_id=eq.{category_id}
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "category_name": "Food & Dining - Updated",
  "estimated_amount": 1200.00
}
```

**Response:**

```
204 No Content
```

### Delete Category

Delete an expense category.

```
DELETE /rest/v1/expense_categories?category_id=eq.{category_id}
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```
204 No Content
```

## Trip Expense Endpoints

### Get Expenses for Trip

Get all expenses for a trip.

```
GET /rest/v1/trip_expenses?trip_id=eq.{trip_id}&select=*,category:expense_categories(category_id,category_name),payer:users(user_id,name)
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```json
[
  {
    "expense_id": "expense_id",
    "trip_id": "trip_id",
    "category_id": "category_id",
    "description": "Hotel in Paris",
    "amount": 500.00,
    "date": "2024-06-02T00:00:00Z",
    "payer_id": "user_id",
    "shared_with": [
      {
        "userId": "user_id",
        "amount": 250.00,
        "percentage": 50.0
      },
      {
        "userId": "another_user_id",
        "amount": 250.00,
        "percentage": 50.0
      }
    ],
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z",
    "category": {
      "category_id": "category_id",
      "category_name": "Accommodation"
    },
    "payer": {
      "user_id": "user_id",
      "name": "John Doe"
    }
  }
]
```

### Create Expense

Create a new expense.

```
POST /rest/v1/trip_expenses
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "trip_id": "trip_id",
  "category_id": "category_id",
  "description": "Dinner in Rome",
  "amount": 120.00,
  "date": "2024-06-05T19:30:00Z",
  "payer_id": "user_id",
  "shared_with": [
    {
      "userId": "user_id",
      "amount": 60.00,
      "percentage": 50.0
    },
    {
      "userId": "another_user_id",
      "amount": 60.00,
      "percentage": 50.0
    }
  ]
}
```

**Response:**

```json
{
  "expense_id": "expense_id",
  "trip_id": "trip_id",
  "category_id": "category_id",
  "description": "Dinner in Rome",
  "amount": 120.00,
  "date": "2024-06-05T19:30:00Z",
  "payer_id": "user_id",
  "shared_with": [
    {
      "userId": "user_id",
      "amount": 60.00,
      "percentage": 50.0
    },
    {
      "userId": "another_user_id",
      "amount": 60.00,
      "percentage": 50.0
    }
  ],
  "created_at": "2023-01-01T00:00:00Z",
  "updated_at": "2023-01-01T00:00:00Z"
}
```

### Update Expense

Update an existing expense.

```
PATCH /rest/v1/trip_expenses?expense_id=eq.{expense_id}
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "description": "Dinner in Rome - Updated",
  "amount": 150.00,
  "shared_with": [
    {
      "userId": "user_id",
      "amount": 75.00,
      "percentage": 50.0
    },
    {
      "userId": "another_user_id",
      "amount": 75.00,
      "percentage": 50.0
    }
  ]
}
```

**Response:**

```
204 No Content
```

### Delete Expense

Delete an expense.

```
DELETE /rest/v1/trip_expenses?expense_id=eq.{expense_id}
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```
204 No Content
```

## Shared Trip Endpoints

### Get Shared Trips

Get all trips shared with the current user.

```
GET /rest/v1/shared_trip_members?user_id=eq.{user_id}&select=*,trip:trips(*)
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```json
[
  {
    "id": "id",
    "trip_id": "trip_id",
    "user_id": "user_id",
    "created_at": "2023-01-01T00:00:00Z",
    "trip": {
      "trip_id": "trip_id",
      "user_id": "owner_user_id",
      "trip_name": "Europe Summer 2024",
      "start_date": "2024-06-01",
      "end_date": "2024-06-15",
      "currency": "USD",
      "budget_amount": 5000.00,
      "actual_amount": 4500.00,
      "created_at": "2023-01-01T00:00:00Z",
      "updated_at": "2023-01-01T00:00:00Z"
    }
  }
]
```

### Share Trip with User

Share a trip with another user.

```
POST /rest/v1/shared_trip_members
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "trip_id": "trip_id",
  "user_id": "user_id_to_share_with"
}
```

**Response:**

```json
{
  "id": "id",
  "trip_id": "trip_id",
  "user_id": "user_id_to_share_with",
  "created_at": "2023-01-01T00:00:00Z"
}
```

### Remove User from Shared Trip

Remove a user from a shared trip.

```
DELETE /rest/v1/shared_trip_members?trip_id=eq.{trip_id}&user_id=eq.{user_id}
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```
204 No Content
```

## Subscription Endpoints

### Get User Subscription

Get the current user's subscription.

```
GET /rest/v1/subscriptions?user_id=eq.{user_id}&select=*
```

**Request Headers:**

```
Authorization: Bearer jwt_token
```

**Response:**

```json
[
  {
    "id": "id",
    "user_id": "user_id",
    "tier": "premium",
    "status": "active",
    "subscription_id": "sub_123456",
    "customer_id": "cus_123456",
    "started_at": "2023-01-01T00:00:00Z",
    "expires_at": "2024-01-01T00:00:00Z",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
]
```

### Create or Update Subscription

Create or update a user's subscription.

```
POST /rest/v1/subscriptions
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "user_id": "user_id",
  "tier": "premium",
  "status": "active",
  "subscription_id": "sub_123456",
  "customer_id": "cus_123456",
  "started_at": "2023-01-01T00:00:00Z",
  "expires_at": "2024-01-01T00:00:00Z"
}
```

**Response:**

```json
{
  "id": "id",
  "user_id": "user_id",
  "tier": "premium",
  "status": "active",
  "subscription_id": "sub_123456",
  "customer_id": "cus_123456",
  "started_at": "2023-01-01T00:00:00Z",
  "expires_at": "2024-01-01T00:00:00Z",
  "created_at": "2023-01-01T00:00:00Z",
  "updated_at": "2023-01-01T00:00:00Z"
}
```

### Cancel Subscription

Update a subscription to cancelled status.

```
PATCH /rest/v1/subscriptions?user_id=eq.{user_id}
```

**Request Headers:**

```
Authorization: Bearer jwt_token
Content-Type: application/json
```

**Request Body:**

```json
{
  "status": "cancelled"
}
```

**Response:**

```
204 No Content
```

