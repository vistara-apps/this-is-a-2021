import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const ProtectedRoute = ({ children, requireAuth = true }) => {
  const { user, loading } = useAuth()
  const location = useLocation()
  
  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }
  
  // If authentication is required but user is not logged in, redirect to login
  if (requireAuth && !user) {
    return <Navigate to="/signin" state={{ from: location }} replace />
  }
  
  // If user is logged in but trying to access auth pages (login/signup), redirect to dashboard
  if (!requireAuth && user) {
    return <Navigate to="/dashboard" replace />
  }
  
  // Render the protected component
  return children
}

export default ProtectedRoute

