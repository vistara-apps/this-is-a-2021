import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from '../components/auth/ProtectedRoute'

// Auth Pages
import SignIn from '../components/auth/SignIn'
import SignUp from '../components/auth/SignUp'

// Main Layout
import Navbar from '../components/navigation/Navbar'
import Breadcrumbs from '../components/navigation/Breadcrumbs'

// Dashboard and Trip Pages
import Dashboard from '../components/Dashboard'
import TripCreator from '../components/TripCreator'
import ExpenseTracker from '../components/ExpenseTracker'

// User Pages
import UserProfile from '../components/user/UserProfile'
import UserSettings from '../components/user/UserSettings'

// Subscription Pages
import Plans from '../components/subscription/Plans'
import Checkout from '../components/subscription/Checkout'
import ManageSubscription from '../components/subscription/ManageSubscription'

// Analytics Pages
import AnalyticsDashboard from '../components/analytics/AnalyticsDashboard'

// Success Pages
const SignUpSuccess = () => (
  <div className="min-h-screen flex items-center justify-center p-4">
    <div className="w-full max-w-md text-center">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold text-text-primary mb-4">Registration Successful!</h1>
      <p className="text-text-secondary mb-8">
        Your account has been created. Please check your email to verify your account.
      </p>
      <a
        href="/signin"
        className="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all"
      >
        Sign In
      </a>
    </div>
  </div>
)

// Not Found Page
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center p-4">
    <div className="w-full max-w-md text-center">
      <h1 className="text-9xl font-bold text-primary mb-4">404</h1>
      <h2 className="text-3xl font-bold text-text-primary mb-4">Page Not Found</h2>
      <p className="text-text-secondary mb-8">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <a
        href="/dashboard"
        className="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all"
      >
        Go to Dashboard
      </a>
    </div>
  </div>
)

// Main Layout Component
const MainLayout = ({ children }) => (
  <div className="min-h-screen bg-bg">
    <Navbar />
    <main className="container mx-auto max-w-7xl px-5 py-6">
      <Breadcrumbs />
      {children}
    </main>
  </div>
)

// App Routes
const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/signin" element={
        <ProtectedRoute requireAuth={false}>
          <SignIn />
        </ProtectedRoute>
      } />
      
      <Route path="/signup" element={
        <ProtectedRoute requireAuth={false}>
          <SignUp />
        </ProtectedRoute>
      } />
      
      <Route path="/signup-success" element={
        <ProtectedRoute requireAuth={false}>
          <SignUpSuccess />
        </ProtectedRoute>
      } />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <MainLayout>
            <Dashboard />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/trips/create" element={
        <ProtectedRoute>
          <MainLayout>
            <TripCreator />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/trips/:tripId/expenses/add" element={
        <ProtectedRoute>
          <MainLayout>
            <ExpenseTracker />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/profile" element={
        <ProtectedRoute>
          <MainLayout>
            <UserProfile />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/settings" element={
        <ProtectedRoute>
          <MainLayout>
            <UserSettings />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/subscription" element={
        <ProtectedRoute>
          <MainLayout>
            <Plans />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/subscription/checkout" element={
        <ProtectedRoute>
          <MainLayout>
            <Checkout />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/subscription/manage" element={
        <ProtectedRoute>
          <MainLayout>
            <ManageSubscription />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/analytics" element={
        <ProtectedRoute>
          <MainLayout>
            <AnalyticsDashboard />
          </MainLayout>
        </ProtectedRoute>
      } />
      
      {/* Redirect root to dashboard or signin */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      
      {/* 404 Not Found */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default AppRoutes

