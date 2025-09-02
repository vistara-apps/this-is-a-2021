import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase, getCurrentUser, getSession, signIn, signUp, signOut } from '../lib/supabase'
import { userService } from '../lib/db'

// Create the auth context
const AuthContext = createContext()

// Custom hook to use the auth context
export const useAuth = () => {
  return useContext(AuthContext)
}

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Initialize auth state
  useEffect(() => {
    async function loadUserSession() {
      try {
        setLoading(true)
        
        // Get current session
        const currentSession = await getSession()
        setSession(currentSession)
        
        // Get user if session exists
        if (currentSession) {
          const currentUser = await getCurrentUser()
          setUser(currentUser)
          
          // Get user profile data
          if (currentUser) {
            const { data: profile } = await userService.getProfile(currentUser.id)
            if (profile) {
              setUser(prev => ({ ...prev, profile }))
            }
          }
        }
      } catch (err) {
        console.error('Error loading user session:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    loadUserSession()
    
    // Subscribe to auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session)
        
        if (event === 'SIGNED_IN' && session) {
          const user = await getCurrentUser()
          setUser(user)
          
          // Get user profile data
          const { data: profile } = await userService.getProfile(user.id)
          if (profile) {
            setUser(prev => ({ ...prev, profile }))
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null)
        }
      }
    )
    
    // Cleanup subscription
    return () => {
      if (authListener) authListener.subscription.unsubscribe()
    }
  }, [])

  // Sign up function
  const handleSignUp = async (email, password, userData) => {
    try {
      setError(null)
      const { data, error } = await signUp(email, password, userData)
      
      if (error) {
        setError(error.message)
        return { error }
      }
      
      // Create user profile
      if (data.user) {
        const profile = {
          userId: data.user.id,
          email: data.user.email,
          name: userData.name,
          currencyPreference: userData.currencyPreference || 'USD'
        }
        
        await userService.createProfile(profile)
      }
      
      return { data }
    } catch (err) {
      console.error('Error during sign up:', err)
      setError(err.message)
      return { error: err }
    }
  }

  // Sign in function
  const handleSignIn = async (email, password) => {
    try {
      setError(null)
      const { data, error } = await signIn(email, password)
      
      if (error) {
        setError(error.message)
      }
      
      return { data, error }
    } catch (err) {
      console.error('Error during sign in:', err)
      setError(err.message)
      return { error: err }
    }
  }

  // Sign out function
  const handleSignOut = async () => {
    try {
      setError(null)
      const { error } = await signOut()
      
      if (error) {
        setError(error.message)
      }
      
      return { error }
    } catch (err) {
      console.error('Error during sign out:', err)
      setError(err.message)
      return { error: err }
    }
  }

  // Update user profile
  const updateProfile = async (updates) => {
    try {
      setError(null)
      
      if (!user) {
        throw new Error('User not authenticated')
      }
      
      const { data, error } = await userService.updateProfile(user.id, updates)
      
      if (error) {
        setError(error.message)
        return { error }
      }
      
      // Update local user state
      setUser(prev => ({
        ...prev,
        profile: { ...prev.profile, ...updates }
      }))
      
      return { data }
    } catch (err) {
      console.error('Error updating profile:', err)
      setError(err.message)
      return { error: err }
    }
  }

  // Check if user has premium subscription
  const isPremium = () => {
    if (!user || !user.profile) return false
    return user.profile.subscriptionTier === 'premium'
  }

  // Context value
  const value = {
    user,
    session,
    loading,
    error,
    signUp: handleSignUp,
    signIn: handleSignIn,
    signOut: handleSignOut,
    updateProfile,
    isPremium
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext

