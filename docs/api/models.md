# TripBudget Buddy Data Models

This document describes the data models used in the TripBudget Buddy API.

## User

The User model represents a user account in the system.

| Field | Type | Description |
|-------|------|-------------|
| userId | UUID | Primary key, references auth.users(id) |
| email | String | User's email address (unique) |
| name | String | User's full name |
| currencyPreference | String | User's preferred currency (default: USD) |
| createdAt | Timestamp | When the user was created |
| updatedAt | Timestamp | When the user was last updated |

## Trip

The Trip model represents a travel trip with budget information.

| Field | Type | Description |
|-------|------|-------------|
| tripId | UUID | Primary key |
| userId | UUID | Foreign key to User |
| tripName | String | Name of the trip |
| startDate | Date | Trip start date |
| endDate | Date | Trip end date |
| currency | String | Currency for the trip (default: USD) |
| budgetAmount | Decimal | Total budget for the trip |
| actualAmount | Decimal | Actual amount spent on the trip |
| createdAt | Timestamp | When the trip was created |
| updatedAt | Timestamp | When the trip was last updated |

## ExpenseCategory

The ExpenseCategory model represents a category of expenses for a trip.

| Field | Type | Description |
|-------|------|-------------|
| categoryId | UUID | Primary key |
| tripId | UUID | Foreign key to Trip |
| categoryName | String | Name of the category |
| estimatedAmount | Decimal | Estimated amount for this category |
| actualAmount | Decimal | Actual amount spent in this category |
| createdAt | Timestamp | When the category was created |
| updatedAt | Timestamp | When the category was last updated |

## TripExpense

The TripExpense model represents an individual expense for a trip.

| Field | Type | Description |
|-------|------|-------------|
| expenseId | UUID | Primary key |
| tripId | UUID | Foreign key to Trip |
| categoryId | UUID | Foreign key to ExpenseCategory |
| description | String | Description of the expense |
| amount | Decimal | Amount of the expense |
| date | Timestamp | Date of the expense |
| payerId | UUID | Foreign key to User who paid |
| sharedWith | JSON | Array of users this expense is shared with |
| createdAt | Timestamp | When the expense was created |
| updatedAt | Timestamp | When the expense was last updated |

### SharedWith JSON Structure

The `sharedWith` field is a JSON array with the following structure:

```json
[
  {
    "userId": "uuid",
    "amount": 10.50,
    "percentage": 25.0
  },
  {
    "userId": "uuid",
    "amount": 31.50,
    "percentage": 75.0
  }
]
```

## SharedTripMember

The SharedTripMember model represents a user who has access to a shared trip.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| tripId | UUID | Foreign key to Trip |
| userId | UUID | Foreign key to User |
| createdAt | Timestamp | When the sharing was created |

## Subscription

The Subscription model represents a user's subscription status.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| tier | String | Subscription tier (free, premium) |
| status | String | Subscription status (active, cancelled, expired) |
| subscriptionId | String | External subscription ID (e.g., from Stripe) |
| customerId | String | External customer ID (e.g., from Stripe) |
| startedAt | Timestamp | When the subscription started |
| expiresAt | Timestamp | When the subscription expires |
| createdAt | Timestamp | When the record was created |
| updatedAt | Timestamp | When the record was last updated |

## Relationships

- A User can have many Trips
- A Trip belongs to a User
- A Trip can have many ExpenseCategories
- An ExpenseCategory belongs to a Trip
- A Trip can have many TripExpenses
- A TripExpense belongs to a Trip
- A TripExpense can belong to an ExpenseCategory
- A Trip can have many SharedTripMembers
- A SharedTripMember belongs to a Trip and a User
- A User can have one Subscription

