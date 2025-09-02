import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useSubscription } from '../../contexts/SubscriptionContext'
import { tripService, expenseService } from '../../lib/db'
import Card from '../ui/Card'
import Button from '../ui/Button'
import ExpenseTrends from './ExpenseTrends'
import SpendingInsights from './SpendingInsights'
import TripComparison from './TripComparison'
import { BarChart4, TrendingUp, PieChart, Calendar, Star, ArrowRight } from 'lucide-react'

const AnalyticsDashboard = () => {
  const { user } = useAuth()
  const { hasPremium } = useSubscription()
  const [trips, setTrips] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('trends')
  
  // Load trips and expenses
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        
        // Get all user trips
        const { data: tripsData, error: tripsError } = await tripService.getTrips(user.id)
        
        if (tripsError) {
          throw new Error(tripsError.message)
        }
        
        setTrips(tripsData || [])
        
        // Get expenses for all trips
        const allExpenses = []
        
        for (const trip of tripsData || []) {
          const { data: tripExpenses } = await expenseService.getExpenses(trip.tripId)
          if (tripExpenses) {
            allExpenses.push(...tripExpenses)
          }
        }
        
        setExpenses(allExpenses)
      } catch (err) {
        console.error('Error loading analytics data:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    
    loadData()
  }, [user])
  
  // If user doesn't have premium, show upgrade prompt
  if (!hasPremium()) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-semibold text-text-primary mb-8">Analytics</h1>
        
        <Card>
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Star className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-text-primary mb-4">Unlock Premium Analytics</h2>
            <p className="text-text-secondary mb-6 max-w-md mx-auto">
              Upgrade to our Premium plan to access detailed spending insights, expense trends, and trip comparisons.
            </p>
            <Button
              variant="primary"
              onClick={() => window.location.href = '/subscription'}
              className="flex items-center mx-auto"
            >
              Upgrade to Premium
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </Card>
      </div>
    )
  }
  
  // Show loading state
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-semibold text-text-primary mb-8">Analytics</h1>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }
  
  // Show error state
  if (error) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-semibold text-text-primary mb-8">Analytics</h1>
        <Card>
          <div className="p-6 text-center">
            <p className="text-red-600">Error loading analytics: {error}</p>
            <Button
              variant="primary"
              onClick={() => window.location.reload()}
              className="mt-4"
            >
              Retry
            </Button>
          </div>
        </Card>
      </div>
    )
  }
  
  // No trips yet
  if (trips.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-semibold text-text-primary mb-8">Analytics</h1>
        <Card>
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">No Trips Yet</h2>
            <p className="text-text-secondary mb-6">
              Create your first trip to start tracking expenses and see analytics.
            </p>
            <Button
              variant="primary"
              onClick={() => window.location.href = '/trips/create'}
            >
              Create a Trip
            </Button>
          </div>
        </Card>
      </div>
    )
  }
  
  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-semibold text-text-primary mb-8">Analytics</h1>
      
      {/* Analytics Tabs */}
      <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
        <button
          className={`px-4 py-2 font-medium text-sm whitespace-nowrap ${
            activeTab === 'trends'
              ? 'text-primary border-b-2 border-primary'
              : 'text-text-secondary hover:text-text-primary'
          }`}
          onClick={() => setActiveTab('trends')}
        >
          <div className="flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" />
            <span>Expense Trends</span>
          </div>
        </button>
        
        <button
          className={`px-4 py-2 font-medium text-sm whitespace-nowrap ${
            activeTab === 'insights'
              ? 'text-primary border-b-2 border-primary'
              : 'text-text-secondary hover:text-text-primary'
          }`}
          onClick={() => setActiveTab('insights')}
        >
          <div className="flex items-center">
            <PieChart className="w-4 h-4 mr-2" />
            <span>Spending Insights</span>
          </div>
        </button>
        
        <button
          className={`px-4 py-2 font-medium text-sm whitespace-nowrap ${
            activeTab === 'comparison'
              ? 'text-primary border-b-2 border-primary'
              : 'text-text-secondary hover:text-text-primary'
          }`}
          onClick={() => setActiveTab('comparison')}
        >
          <div className="flex items-center">
            <BarChart4 className="w-4 h-4 mr-2" />
            <span>Trip Comparison</span>
          </div>
        </button>
      </div>
      
      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'trends' && (
          <ExpenseTrends trips={trips} expenses={expenses} />
        )}
        
        {activeTab === 'insights' && (
          <SpendingInsights trips={trips} expenses={expenses} />
        )}
        
        {activeTab === 'comparison' && (
          <TripComparison trips={trips} expenses={expenses} />
        )}
      </div>
    </div>
  )
}

export default AnalyticsDashboard

