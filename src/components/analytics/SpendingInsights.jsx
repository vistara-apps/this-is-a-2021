import React, { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import Card from '../ui/Card'
import { PieChart as PieChartIcon, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'

const SpendingInsights = ({ trips, expenses }) => {
  // Calculate category distribution
  const categoryData = useMemo(() => {
    if (expenses.length === 0) return []
    
    // Group expenses by category
    const categoryMap = {}
    
    expenses.forEach(expense => {
      const categoryId = expense.categoryId
      const categoryName = expense.category?.categoryName || 'Uncategorized'
      
      if (!categoryMap[categoryId]) {
        categoryMap[categoryId] = {
          categoryId,
          name: categoryName,
          value: 0
        }
      }
      
      categoryMap[categoryId].value += expense.amount
    })
    
    // Convert to array and sort by amount
    return Object.values(categoryMap)
      .sort((a, b) => b.value - a.value)
  }, [expenses])
  
  // Calculate budget performance by trip
  const budgetPerformance = useMemo(() => {
    return trips.map(trip => {
      const tripExpenses = expenses.filter(e => e.tripId === trip.tripId)
      const totalSpent = tripExpenses.reduce((sum, e) => sum + e.amount, 0)
      const budgetAmount = trip.budgetAmount || 0
      const percentUsed = budgetAmount > 0 ? (totalSpent / budgetAmount) * 100 : 0
      
      return {
        tripId: trip.tripId,
        tripName: trip.tripName,
        budgetAmount,
        totalSpent,
        percentUsed,
        status: percentUsed > 100 ? 'over' : percentUsed > 80 ? 'warning' : 'good'
      }
    })
  }, [trips, expenses])
  
  // Calculate spending patterns
  const spendingPatterns = useMemo(() => {
    if (expenses.length === 0) return []
    
    // Group expenses by day of week
    const dayMap = {
      0: { name: 'Sunday', value: 0 },
      1: { name: 'Monday', value: 0 },
      2: { name: 'Tuesday', value: 0 },
      3: { name: 'Wednesday', value: 0 },
      4: { name: 'Thursday', value: 0 },
      5: { name: 'Friday', value: 0 },
      6: { name: 'Saturday', value: 0 }
    }
    
    expenses.forEach(expense => {
      const date = new Date(expense.date)
      const day = date.getDay()
      dayMap[day].value += expense.amount
    })
    
    // Convert to array
    return Object.values(dayMap)
  }, [expenses])
  
  // Calculate spending insights
  const insights = useMemo(() => {
    if (expenses.length === 0) return []
    
    const insights = []
    
    // Top spending category
    if (categoryData.length > 0) {
      const topCategory = categoryData[0]
      const percentage = (topCategory.value / expenses.reduce((sum, e) => sum + e.amount, 0)) * 100
      
      insights.push({
        type: 'info',
        message: `Your top spending category is ${topCategory.name} at ${percentage.toFixed(1)}% of total expenses.`
      })
    }
    
    // Over budget trips
    const overBudgetTrips = budgetPerformance.filter(trip => trip.status === 'over')
    if (overBudgetTrips.length > 0) {
      insights.push({
        type: 'warning',
        message: `You're over budget on ${overBudgetTrips.length} trip${overBudgetTrips.length > 1 ? 's' : ''}: ${overBudgetTrips.map(t => t.tripName).join(', ')}.`
      })
    }
    
    // Good budget management
    const goodBudgetTrips = budgetPerformance.filter(trip => trip.status === 'good')
    if (goodBudgetTrips.length > 0) {
      insights.push({
        type: 'success',
        message: `Great job! You're staying well within budget on ${goodBudgetTrips.length} trip${goodBudgetTrips.length > 1 ? 's' : ''}.`
      })
    }
    
    // Spending pattern insights
    const dayValues = spendingPatterns.map(day => day.value)
    const maxDay = spendingPatterns.find(day => day.value === Math.max(...dayValues))
    const minDay = spendingPatterns.find(day => day.value === Math.min(...dayValues))
    
    if (maxDay && maxDay.value > 0) {
      insights.push({
        type: 'info',
        message: `You tend to spend the most on ${maxDay.name}s.`
      })
    }
    
    if (minDay && minDay.value > 0) {
      insights.push({
        type: 'success',
        message: `You're most frugal on ${minDay.name}s.`
      })
    }
    
    return insights
  }, [categoryData, budgetPerformance, spendingPatterns, expenses])
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }
  
  // Colors for pie charts
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#6366F1']
  
  return (
    <div className="space-y-6">
      {/* Insights Cards */}
      <Card>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <TrendingUp className="w-6 h-6 text-primary mr-3" />
            <h2 className="text-xl font-semibold text-text-primary">Spending Insights</h2>
          </div>
          
          {insights.length > 0 ? (
            <div className="space-y-4">
              {insights.map((insight, index) => (
                <div 
                  key={index} 
                  className={`p-4 rounded-lg flex items-start ${
                    insight.type === 'warning' ? 'bg-yellow-50 border border-yellow-100' :
                    insight.type === 'success' ? 'bg-green-50 border border-green-100' :
                    'bg-blue-50 border border-blue-100'
                  }`}
                >
                  {insight.type === 'warning' && (
                    <AlertCircle className="w-5 h-5 text-yellow-500 mr-3 mt-0.5 flex-shrink-0" />
                  )}
                  {insight.type === 'success' && (
                    <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  )}
                  {insight.type === 'info' && (
                    <TrendingUp className="w-5 h-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
                  )}
                  <p className={`text-sm ${
                    insight.type === 'warning' ? 'text-yellow-700' :
                    insight.type === 'success' ? 'text-green-700' :
                    'text-blue-700'
                  }`}>
                    {insight.message}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-text-secondary">
              Not enough data to generate insights. Add more expenses to see patterns.
            </div>
          )}
        </div>
      </Card>
      
      {/* Category Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <div className="p-6">
            <div className="flex items-center mb-6">
              <PieChartIcon className="w-6 h-6 text-primary mr-3" />
              <h2 className="text-xl font-semibold text-text-primary">Category Distribution</h2>
            </div>
            
            {categoryData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-8 text-text-secondary">
                No expense data available.
              </div>
            )}
          </div>
        </Card>
        
        {/* Day of Week Spending */}
        <Card>
          <div className="p-6">
            <div className="flex items-center mb-6">
              <PieChartIcon className="w-6 h-6 text-primary mr-3" />
              <h2 className="text-xl font-semibold text-text-primary">Day of Week Spending</h2>
            </div>
            
            {spendingPatterns.some(day => day.value > 0) ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={spendingPatterns}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {spendingPatterns.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-8 text-text-secondary">
                No expense data available.
              </div>
            )}
          </div>
        </Card>
      </div>
      
      {/* Budget Performance */}
      <Card>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <TrendingUp className="w-6 h-6 text-primary mr-3" />
            <h2 className="text-xl font-semibold text-text-primary">Budget Performance</h2>
          </div>
          
          {budgetPerformance.length > 0 ? (
            <div className="space-y-6">
              {budgetPerformance.map(trip => (
                <div key={trip.tripId} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <h3 className="font-medium text-text-primary">{trip.tripName}</h3>
                    <div className="text-right">
                      <span className="font-semibold text-text-primary">{formatCurrency(trip.totalSpent)}</span>
                      <span className="text-text-secondary"> / {formatCurrency(trip.budgetAmount)}</span>
                    </div>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className={`h-2.5 rounded-full ${
                        trip.status === 'over' ? 'bg-red-500' :
                        trip.status === 'warning' ? 'bg-yellow-500' :
                        'bg-accent'
                      }`}
                      style={{ width: `${Math.min(trip.percentUsed, 100)}%` }}
                    ></div>
                  </div>
                  
                  <div className="flex justify-between text-xs">
                    <span className={`${
                      trip.status === 'over' ? 'text-red-600' :
                      trip.status === 'warning' ? 'text-yellow-600' :
                      'text-accent'
                    }`}>
                      {trip.percentUsed.toFixed(1)}% of budget used
                    </span>
                    <span className="text-text-secondary">
                      {trip.status === 'over' 
                        ? `${formatCurrency(trip.totalSpent - trip.budgetAmount)} over budget` 
                        : `${formatCurrency(trip.budgetAmount - trip.totalSpent)} remaining`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-text-secondary">
              No trip data available.
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default SpendingInsights

