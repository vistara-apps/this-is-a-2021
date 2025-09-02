import React, { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import { subscriptionService } from '../lib/db'

// Create the subscription context
const SubscriptionContext = createContext()

// Custom hook to use the subscription context
export const useSubscription = () => {
  return useContext(SubscriptionContext)
}

// Subscription provider component
export const SubscriptionProvider = ({ children }) => {
  const { user } = useAuth()
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load user subscription when user changes
  useEffect(() => {
    async function loadSubscription() {
      if (!user) {
        setSubscription(null)
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const { data, error } = await subscriptionService.getUserSubscription(user.id)
        
        if (error) {
          console.error('Error loading subscription:', error)
          setError(error.message)
        } else {
          setSubscription(data)
        }
      } catch (err) {
        console.error('Error in subscription loading:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadSubscription()
  }, [user])

  // Check if user has premium features
  const hasPremium = () => {
    if (!subscription) return false
    return subscription.tier === 'premium' && new Date(subscription.expiresAt) > new Date()
  }

  // Get subscription details
  const getSubscriptionDetails = () => {
    if (!subscription) return {
      tier: 'free',
      status: 'active',
      expiresAt: null,
      features: {
        tripLimit: 3,
        unlimitedCategories: false,
        advancedAnalytics: false,
        exportData: false
      }
    }

    // Premium subscription features
    if (subscription.tier === 'premium') {
      return {
        ...subscription,
        features: {
          tripLimit: Infinity,
          unlimitedCategories: true,
          advancedAnalytics: true,
          exportData: true
        }
      }
    }

    // Free tier features
    return {
      ...subscription,
      features: {
        tripLimit: 3,
        unlimitedCategories: false,
        advancedAnalytics: false,
        exportData: false
      }
    }
  }

  // Update subscription
  const updateSubscription = async (subscriptionData) => {
    try {
      setError(null)
      
      if (!user) {
        throw new Error('User not authenticated')
      }
      
      const subscription = {
        userId: user.id,
        ...subscriptionData
      }
      
      const { data, error } = await subscriptionService.updateSubscription(subscription)
      
      if (error) {
        setError(error.message)
        return { error }
      }
      
      setSubscription(data)
      return { data }
    } catch (err) {
      console.error('Error updating subscription:', err)
      setError(err.message)
      return { error: err }
    }
  }

  // Context value
  const value = {
    subscription,
    loading,
    error,
    hasPremium,
    getSubscriptionDetails,
    updateSubscription
  }

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  )
}

export default SubscriptionContext

