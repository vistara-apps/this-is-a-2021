import React, { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LabelList } from 'recharts'
import Card from '../ui/Card'
import Button from '../ui/Button'
import { BarChart4, Download, Calendar, DollarSign } from 'lucide-react'

const TripComparison = ({ trips, expenses }) => {
  const [selectedTrips, setSelectedTrips] = useState([])
  const [comparisonType, setComparisonType] = useState('total') // 'total', 'daily', 'category'
  
  // Calculate trip data for comparison
  const tripData = useMemo(() => {
    return trips.map(trip => {
      const tripExpenses = expenses.filter(e => e.tripId === trip.tripId)
      const totalSpent = tripExpenses.reduce((sum, e) => sum + e.amount, 0)
      
      // Calculate trip duration in days
      const startDate = new Date(trip.startDate)
      const endDate = new Date(trip.endDate)
      const durationDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) || 1
      
      // Calculate daily average
      const dailyAverage = totalSpent / durationDays
      
      // Calculate category breakdown
      const categoryMap = {}
      
      tripExpenses.forEach(expense => {
        const categoryId = expense.categoryId
        const categoryName = expense.category?.categoryName || 'Uncategorized'
        
        if (!categoryMap[categoryId]) {
          categoryMap[categoryId] = {
            categoryId,
            categoryName,
            amount: 0
          }
        }
        
        categoryMap[categoryId].amount += expense.amount
      })
      
      return {
        tripId: trip.tripId,
        tripName: trip.tripName,
        totalSpent,
        budgetAmount: trip.budgetAmount,
        durationDays,
        dailyAverage,
        categories: Object.values(categoryMap)
      }
    })
  }, [trips, expenses])
  
  // Toggle trip selection
  const toggleTripSelection = (tripId) => {
    if (selectedTrips.includes(tripId)) {
      setSelectedTrips(selectedTrips.filter(id => id !== tripId))
    } else {
      setSelectedTrips([...selectedTrips, tripId])
    }
  }
  
  // Select all trips
  const selectAllTrips = () => {
    setSelectedTrips(trips.map(trip => trip.tripId))
  }
  
  // Clear trip selection
  const clearTripSelection = () => {
    setSelectedTrips([])
  }
  
  // Get comparison data based on selected trips and comparison type
  const comparisonData = useMemo(() => {
    if (selectedTrips.length === 0) return []
    
    const selectedTripData = tripData.filter(trip => selectedTrips.includes(trip.tripId))
    
    if (comparisonType === 'total') {
      // Total spending comparison
      return selectedTripData.map(trip => ({
        name: trip.tripName,
        spent: trip.totalSpent,
        budget: trip.budgetAmount
      }))
    } else if (comparisonType === 'daily') {
      // Daily average comparison
      return selectedTripData.map(trip => ({
        name: trip.tripName,
        dailyAverage: trip.dailyAverage,
        duration: trip.durationDays
      }))
    } else if (comparisonType === 'category') {
      // Category comparison
      // First, get all unique categories across selected trips
      const allCategories = new Set()
      selectedTripData.forEach(trip => {
        trip.categories.forEach(cat => {
          allCategories.add(cat.categoryName)
        })
      })
      
      // Create comparison data with all categories for each trip
      return selectedTripData.map(trip => {
        const data = { name: trip.tripName }
        
        // Initialize all categories to 0
        allCategories.forEach(category => {
          data[category] = 0
        })
        
        // Fill in actual values
        trip.categories.forEach(cat => {
          data[cat.categoryName] = cat.amount
        })
        
        return data
      })
    }
    
    return []
  }, [selectedTrips, tripData, comparisonType])
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }
  
  // Get all unique categories for category comparison
  const uniqueCategories = useMemo(() => {
    if (comparisonType !== 'category') return []
    
    const categories = new Set()
    tripData
      .filter(trip => selectedTrips.includes(trip.tripId))
      .forEach(trip => {
        trip.categories.forEach(cat => {
          categories.add(cat.categoryName)
        })
      })
    
    return Array.from(categories)
  }, [tripData, selectedTrips, comparisonType])
  
  // Colors for bars
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#6366F1']
  
  // Handle export data
  const handleExport = () => {
    if (comparisonData.length === 0) return
    
    // Create CSV content
    let headers = ['Trip Name']
    let rows = []
    
    if (comparisonType === 'total') {
      headers.push('Total Spent', 'Budget')
      rows = comparisonData.map(item => [
        item.name,
        item.spent.toFixed(2),
        item.budget.toFixed(2)
      ])
    } else if (comparisonType === 'daily') {
      headers.push('Daily Average', 'Duration (Days)')
      rows = comparisonData.map(item => [
        item.name,
        item.dailyAverage.toFixed(2),
        item.duration
      ])
    } else if (comparisonType === 'category') {
      headers.push(...uniqueCategories)
      rows = comparisonData.map(item => {
        const row = [item.name]
        uniqueCategories.forEach(category => {
          row.push((item[category] || 0).toFixed(2))
        })
        return row
      })
    }
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `trip-comparison-${comparisonType}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
  
  return (
    <div className="space-y-6">
      {/* Trip Selection */}
      <Card>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Calendar className="w-6 h-6 text-primary mr-3" />
              <h2 className="text-xl font-semibold text-text-primary">Select Trips to Compare</h2>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="secondary"
                onClick={selectAllTrips}
                className="text-sm"
              >
                Select All
              </Button>
              <Button
                variant="secondary"
                onClick={clearTripSelection}
                className="text-sm"
              >
                Clear
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {tripData.map(trip => (
              <div 
                key={trip.tripId}
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  selectedTrips.includes(trip.tripId)
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-primary/50'
                }`}
                onClick={() => toggleTripSelection(trip.tripId)}
              >
                <div className="flex items-start">
                  <input
                    type="checkbox"
                    checked={selectedTrips.includes(trip.tripId)}
                    onChange={() => {}}
                    className="mt-1 mr-3"
                  />
                  <div>
                    <h3 className="font-medium text-text-primary">{trip.tripName}</h3>
                    <p className="text-sm text-text-secondary">
                      {formatCurrency(trip.totalSpent)} spent
                    </p>
                    <p className="text-xs text-text-secondary">
                      {trip.durationDays} days ({formatCurrency(trip.dailyAverage)}/day)
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {tripData.length === 0 && (
              <div className="col-span-3 text-center py-8 text-text-secondary">
                No trip data available.
              </div>
            )}
          </div>
        </div>
      </Card>
      
      {/* Comparison Type and Export */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <label htmlFor="comparison-type" className="block text-sm font-medium text-text-secondary mb-2">
            Comparison Type
          </label>
          <select
            id="comparison-type"
            value={comparisonType}
            onChange={(e) => setComparisonType(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="total">Total Spending</option>
            <option value="daily">Daily Average</option>
            <option value="category">Category Breakdown</option>
          </select>
        </div>
        
        <button
          onClick={handleExport}
          disabled={selectedTrips.length === 0}
          className={`flex items-center px-4 py-2 rounded-lg transition-all ${
            selectedTrips.length === 0
              ? 'text-gray-400 border border-gray-300 cursor-not-allowed'
              : 'text-primary border border-primary hover:bg-primary/5'
          }`}
        >
          <Download className="w-4 h-4 mr-2" />
          <span>Export Comparison</span>
        </button>
      </div>
      
      {/* Comparison Chart */}
      {selectedTrips.length > 0 ? (
        <Card>
          <div className="p-6">
            <div className="flex items-center mb-6">
              <BarChart4 className="w-6 h-6 text-primary mr-3" />
              <h2 className="text-xl font-semibold text-text-primary">
                {comparisonType === 'total' && 'Total Spending Comparison'}
                {comparisonType === 'daily' && 'Daily Average Comparison'}
                {comparisonType === 'category' && 'Category Breakdown Comparison'}
              </h2>
            </div>
            
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                {comparisonType === 'total' && (
                  <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 70 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={70}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="spent" name="Total Spent" fill="#3B82F6">
                      <LabelList dataKey="spent" position="top" formatter={(value) => formatCurrency(value)} />
                    </Bar>
                    <Bar dataKey="budget" name="Budget" fill="#10B981">
                      <LabelList dataKey="budget" position="top" formatter={(value) => formatCurrency(value)} />
                    </Bar>
                  </BarChart>
                )}
                
                {comparisonType === 'daily' && (
                  <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 70 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={70}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip formatter={(value, name) => {
                      if (name === 'dailyAverage') return formatCurrency(value)
                      return value
                    }} />
                    <Legend />
                    <Bar dataKey="dailyAverage" name="Daily Average" fill="#3B82F6">
                      <LabelList dataKey="dailyAverage" position="top" formatter={(value) => formatCurrency(value)} />
                    </Bar>
                    <Bar dataKey="duration" name="Duration (Days)" fill="#F59E0B">
                      <LabelList dataKey="duration" position="top" />
                    </Bar>
                  </BarChart>
                )}
                
                {comparisonType === 'category' && (
                  <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 70 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={70}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    {uniqueCategories.map((category, index) => (
                      <Bar 
                        key={category} 
                        dataKey={category} 
                        name={category} 
                        fill={COLORS[index % COLORS.length]} 
                        stackId="a"
                      />
                    ))}
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BarChart4 className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">No Trips Selected</h2>
            <p className="text-text-secondary mb-6">
              Select at least one trip above to see comparison data.
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}

export default TripComparison

