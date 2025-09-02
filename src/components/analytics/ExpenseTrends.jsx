import React, { useState, useMemo } from 'react'
import { format, parseISO, eachDayOfInterval, startOfDay, endOfDay, isWithinInterval } from 'date-fns'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import Card from '../ui/Card'
import { Calendar, TrendingUp, Download } from 'lucide-react'

const ExpenseTrends = ({ trips, expenses }) => {
  const [selectedTrip, setSelectedTrip] = useState('all')
  
  // Filter expenses by selected trip
  const filteredExpenses = useMemo(() => {
    if (selectedTrip === 'all') {
      return expenses
    }
    return expenses.filter(expense => expense.tripId === selectedTrip)
  }, [expenses, selectedTrip])
  
  // Get date range for the selected trip or all trips
  const dateRange = useMemo(() => {
    if (selectedTrip === 'all') {
      // Use the earliest start date and latest end date from all trips
      const startDates = trips.map(trip => new Date(trip.startDate))
      const endDates = trips.map(trip => new Date(trip.endDate))
      
      return {
        start: new Date(Math.min(...startDates)),
        end: new Date(Math.max(...endDates))
      }
    } else {
      const trip = trips.find(trip => trip.tripId === selectedTrip)
      return {
        start: new Date(trip.startDate),
        end: new Date(trip.endDate)
      }
    }
  }, [trips, selectedTrip])
  
  // Generate daily expense data
  const dailyExpenseData = useMemo(() => {
    if (!dateRange.start || !dateRange.end) return []
    
    // Generate array of all days in the range
    const days = eachDayOfInterval({
      start: dateRange.start,
      end: dateRange.end
    })
    
    // Calculate daily expenses
    return days.map(day => {
      const dayStart = startOfDay(day)
      const dayEnd = endOfDay(day)
      
      // Get expenses for this day
      const dayExpenses = filteredExpenses.filter(expense => {
        const expenseDate = parseISO(expense.date)
        return isWithinInterval(expenseDate, { start: dayStart, end: dayEnd })
      })
      
      // Calculate total amount for the day
      const dailyTotal = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0)
      
      // Calculate cumulative total up to this day
      const previousDays = days.slice(0, days.indexOf(day))
      let cumulativeTotal = dailyTotal
      
      previousDays.forEach(prevDay => {
        const prevDayStart = startOfDay(prevDay)
        const prevDayEnd = endOfDay(prevDay)
        
        const prevDayExpenses = filteredExpenses.filter(expense => {
          const expenseDate = parseISO(expense.date)
          return isWithinInterval(expenseDate, { start: prevDayStart, end: prevDayEnd })
        })
        
        cumulativeTotal += prevDayExpenses.reduce((sum, expense) => sum + expense.amount, 0)
      })
      
      return {
        date: format(day, 'yyyy-MM-dd'),
        displayDate: format(day, 'MMM dd'),
        dailyAmount: dailyTotal,
        cumulativeAmount: cumulativeTotal
      }
    })
  }, [dateRange, filteredExpenses])
  
  // Calculate category trends
  const categoryTrends = useMemo(() => {
    if (filteredExpenses.length === 0) return []
    
    // Group expenses by category
    const categoryMap = {}
    
    filteredExpenses.forEach(expense => {
      const categoryId = expense.categoryId
      const categoryName = expense.category?.categoryName || 'Uncategorized'
      
      if (!categoryMap[categoryId]) {
        categoryMap[categoryId] = {
          categoryId,
          categoryName,
          totalAmount: 0,
          count: 0
        }
      }
      
      categoryMap[categoryId].totalAmount += expense.amount
      categoryMap[categoryId].count += 1
    })
    
    // Convert to array and sort by total amount
    return Object.values(categoryMap)
      .sort((a, b) => b.totalAmount - a.totalAmount)
  }, [filteredExpenses])
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }
  
  // Handle export data
  const handleExport = () => {
    // Create CSV content
    const headers = ['Date', 'Daily Amount', 'Cumulative Amount']
    const rows = dailyExpenseData.map(day => [
      day.date,
      day.dailyAmount.toFixed(2),
      day.cumulativeAmount.toFixed(2)
    ])
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `expense-trends-${selectedTrip === 'all' ? 'all-trips' : selectedTrip}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
  
  return (
    <div className="space-y-6">
      {/* Trip Selector and Export Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <label htmlFor="trip-select" className="block text-sm font-medium text-text-secondary mb-2">
            Select Trip
          </label>
          <select
            id="trip-select"
            value={selectedTrip}
            onChange={(e) => setSelectedTrip(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="all">All Trips</option>
            {trips.map(trip => (
              <option key={trip.tripId} value={trip.tripId}>
                {trip.tripName}
              </option>
            ))}
          </select>
        </div>
        
        <button
          onClick={handleExport}
          className="flex items-center px-4 py-2 text-primary border border-primary rounded-lg hover:bg-primary/5 transition-all"
        >
          <Download className="w-4 h-4 mr-2" />
          <span>Export Data</span>
        </button>
      </div>
      
      {/* Daily Expense Trend Chart */}
      <Card>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <TrendingUp className="w-6 h-6 text-primary mr-3" />
            <h2 className="text-xl font-semibold text-text-primary">Daily Expense Trend</h2>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyExpenseData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="displayDate" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip 
                  formatter={(value) => formatCurrency(value)}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="dailyAmount" 
                  name="Daily Spending"
                  stroke="#3B82F6" 
                  activeDot={{ r: 8 }}
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="cumulativeAmount" 
                  name="Cumulative Spending"
                  stroke="#10B981" 
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>
      
      {/* Category Spending Breakdown */}
      <Card>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <Calendar className="w-6 h-6 text-primary mr-3" />
            <h2 className="text-xl font-semibold text-text-primary">Category Spending</h2>
          </div>
          
          <div className="space-y-4">
            {categoryTrends.map(category => {
              const percentage = (category.totalAmount / filteredExpenses.reduce((sum, e) => sum + e.amount, 0)) * 100
              
              return (
                <div key={category.categoryId} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium text-text-primary">{category.categoryName}</span>
                      <span className="text-sm text-text-secondary ml-2">({category.count} expenses)</span>
                    </div>
                    <span className="font-semibold text-text-primary">{formatCurrency(category.totalAmount)}</span>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className="bg-primary h-2.5 rounded-full" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  
                  <div className="text-right text-xs text-text-secondary">
                    {percentage.toFixed(1)}% of total spending
                  </div>
                </div>
              )
            })}
            
            {categoryTrends.length === 0 && (
              <div className="text-center py-8 text-text-secondary">
                No expense data available for the selected trip.
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}

export default ExpenseTrends

