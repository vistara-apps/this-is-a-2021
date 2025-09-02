import { supabase } from './supabase'

// User related database operations
export const userService = {
  // Get user profile
  async getProfile(userId) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('userId', userId)
      .single()
    
    return { data, error }
  },
  
  // Update user profile
  async updateProfile(userId, updates) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('userId', userId)
    
    return { data, error }
  },
  
  // Create user profile (called after auth signup)
  async createProfile(profile) {
    const { data, error } = await supabase
      .from('users')
      .insert([profile])
    
    return { data, error }
  }
}

// Trip related database operations
export const tripService = {
  // Get all trips for a user
  async getTrips(userId) {
    const { data, error } = await supabase
      .from('trips')
      .select(`
        *,
        categories:expense_categories(*)
      `)
      .eq('userId', userId)
      .order('startDate', { ascending: false })
    
    return { data, error }
  },
  
  // Get shared trips for a user
  async getSharedTrips(userId) {
    const { data, error } = await supabase
      .from('shared_trip_members')
      .select(`
        *,
        trip:trips(
          *,
          categories:expense_categories(*)
        )
      `)
      .eq('userId', userId)
    
    return { data, error }
  },
  
  // Get a single trip by ID
  async getTrip(tripId) {
    const { data, error } = await supabase
      .from('trips')
      .select(`
        *,
        categories:expense_categories(*),
        members:shared_trip_members(
          *,
          user:users(userId, email, name)
        )
      `)
      .eq('tripId', tripId)
      .single()
    
    return { data, error }
  },
  
  // Create a new trip
  async createTrip(trip) {
    const { data, error } = await supabase
      .from('trips')
      .insert([trip])
      .select()
    
    return { data, error }
  },
  
  // Update a trip
  async updateTrip(tripId, updates) {
    const { data, error } = await supabase
      .from('trips')
      .update(updates)
      .eq('tripId', tripId)
      .select()
    
    return { data, error }
  },
  
  // Delete a trip
  async deleteTrip(tripId) {
    const { error } = await supabase
      .from('trips')
      .delete()
      .eq('tripId', tripId)
    
    return { error }
  },
  
  // Add expense categories to a trip
  async addCategories(categories) {
    const { data, error } = await supabase
      .from('expense_categories')
      .insert(categories)
      .select()
    
    return { data, error }
  },
  
  // Update an expense category
  async updateCategory(categoryId, updates) {
    const { data, error } = await supabase
      .from('expense_categories')
      .update(updates)
      .eq('categoryId', categoryId)
      .select()
    
    return { data, error }
  },
  
  // Delete an expense category
  async deleteCategory(categoryId) {
    const { error } = await supabase
      .from('expense_categories')
      .delete()
      .eq('categoryId', categoryId)
    
    return { error }
  },
  
  // Share a trip with another user
  async shareTrip(tripId, userEmail) {
    // First, find the user by email
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('userId')
      .eq('email', userEmail)
      .single()
    
    if (userError) return { error: userError }
    
    // Then create the share record
    const { data, error } = await supabase
      .from('shared_trip_members')
      .insert([{
        tripId,
        userId: userData.userId
      }])
      .select()
    
    return { data, error }
  },
  
  // Remove a user from a shared trip
  async removeSharedUser(tripId, userId) {
    const { error } = await supabase
      .from('shared_trip_members')
      .delete()
      .eq('tripId', tripId)
      .eq('userId', userId)
    
    return { error }
  }
}

// Expense related database operations
export const expenseService = {
  // Get all expenses for a trip
  async getExpenses(tripId) {
    const { data, error } = await supabase
      .from('trip_expenses')
      .select(`
        *,
        category:expense_categories(categoryId, categoryName),
        payer:users(userId, name)
      `)
      .eq('tripId', tripId)
      .order('date', { ascending: false })
    
    return { data, error }
  },
  
  // Add a new expense
  async addExpense(expense) {
    const { data, error } = await supabase
      .from('trip_expenses')
      .insert([expense])
      .select()
    
    return { data, error }
  },
  
  // Update an expense
  async updateExpense(expenseId, updates) {
    const { data, error } = await supabase
      .from('trip_expenses')
      .update(updates)
      .eq('expenseId', expenseId)
      .select()
    
    return { data, error }
  },
  
  // Delete an expense
  async deleteExpense(expenseId) {
    const { error } = await supabase
      .from('trip_expenses')
      .delete()
      .eq('expenseId', expenseId)
    
    return { error }
  }
}

// Subscription related database operations
export const subscriptionService = {
  // Get user subscription
  async getUserSubscription(userId) {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('userId', userId)
      .single()
    
    return { data, error }
  },
  
  // Create or update subscription
  async updateSubscription(subscription) {
    const { data, error } = await supabase
      .from('subscriptions')
      .upsert([subscription])
      .select()
    
    return { data, error }
  }
}

