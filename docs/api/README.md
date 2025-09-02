# TripBudget Buddy API Documentation

This documentation provides details about the TripBudget Buddy API, including endpoints, data models, and usage examples.

## Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Data Models](models.md)
- [API Endpoints](endpoints.md)
- [Usage Examples](examples.md)

## Overview

TripBudget Buddy uses [Supabase](https://supabase.com/) as its backend service, which provides a PostgreSQL database with a RESTful API interface. The API allows you to:

- Manage user accounts and profiles
- Create and manage trips and budgets
- Track expenses and categories
- Share trips with other users
- Manage subscriptions

## Authentication

TripBudget Buddy uses JWT (JSON Web Tokens) for authentication. All API requests (except for sign-up and sign-in) require a valid JWT token in the Authorization header.

### Authentication Flow

1. User signs up or signs in using email/password
2. Supabase returns a JWT token
3. The token is stored in the client (localStorage)
4. The token is included in all subsequent API requests

### Authentication Headers

```
Authorization: Bearer <jwt_token>
```

### Authentication Endpoints

- `POST /auth/v1/signup` - Create a new user account
- `POST /auth/v1/token?grant_type=password` - Sign in with email/password
- `POST /auth/v1/logout` - Sign out (invalidate token)

See the [Endpoints](endpoints.md) documentation for more details on these endpoints.

## Rate Limiting

The API has rate limiting to prevent abuse. The current limits are:

- 100 requests per minute per IP address
- 1000 requests per hour per IP address

If you exceed these limits, you will receive a 429 Too Many Requests response.

## Error Handling

The API returns standard HTTP status codes to indicate the success or failure of a request:

- 200 OK - The request was successful
- 201 Created - The resource was successfully created
- 400 Bad Request - The request was invalid
- 401 Unauthorized - Authentication failed
- 403 Forbidden - The authenticated user doesn't have permission
- 404 Not Found - The requested resource was not found
- 429 Too Many Requests - Rate limit exceeded
- 500 Internal Server Error - An error occurred on the server

Error responses include a JSON body with an error message:

```json
{
  "error": "Error message",
  "details": "Additional error details"
}
```

## Next Steps

- [Data Models](models.md) - Learn about the data models used in the API
- [API Endpoints](endpoints.md) - View the available API endpoints
- [Usage Examples](examples.md) - See examples of how to use the API

