import React, { useState } from 'react'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import Card from './ui/Card'
import Input from './ui/Input'
import Button from './ui/Button'

const TripCreator = ({ onCreateTrip, onCancel }) => {
  const [tripData, setTripData] = useState({
    tripName: '',
    startDate: '',
    endDate: '',
    currency: 'USD',
    budgetAmount: 0,
    categories: [
      { categoryId: '1', categoryName: 'Flights', estimatedAmount: 0 },
      { categoryId: '2', categoryName: 'Accommodation', estimatedAmount: 0 },
      { categoryId: '3', categoryName: 'Food & Dining', estimatedAmount: 0 },
      { categoryId: '4', categoryName: 'Activities', estimatedAmount: 0 },
      { categoryId: '5', categoryName: 'Transportation', estimatedAmount: 0 },
      { categoryId: '6', categoryName: 'Miscellaneous', estimatedAmount: 0 }
    ]
  })

  const updateCategory = (categoryId, amount) => {
    setTripData(prev => ({
      ...prev,
      categories: prev.categories.map(cat =>
        cat.categoryId === categoryId 
          ? { ...cat, estimatedAmount: Number(amount) || 0 }
          : cat
      )
    }))
  }

  const addCategory = () => {
    const newCategory = {
      categoryId: Date.now().toString(),
      categoryName: 'Custom Category',
      estimatedAmount: 0
    }
    setTripData(prev => ({
      ...prev,
      categories: [...prev.categories, newCategory]
    }))
  }

  const removeCategory = (categoryId) => {
    setTripData(prev => ({
      ...prev,
      categories: prev.categories.filter(cat => cat.categoryId !== categoryId)
    }))
  }

  const updateCategoryName = (categoryId, name) => {
    setTripData(prev => ({
      ...prev,
      categories: prev.categories.map(cat =>
        cat.categoryId === categoryId 
          ? { ...cat, categoryName: name }
          : cat
      )
    }))
  }

  const totalBudget = tripData.categories.reduce((sum, cat) => sum + cat.estimatedAmount, 0)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!tripData.tripName || !tripData.startDate || !tripData.endDate) return
    
    onCreateTrip({
      ...tripData,
      budgetAmount: totalBudget
    })
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <button
            onClick={onCancel}
            className="flex items-center space-x-2 text-text-secondary hover:text-text-primary transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-3xl font-semibold text-text-primary">Create New Trip</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Trip Basic Info */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-6">Trip Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Trip Name"
                type="text"
                value={tripData.tripName}
                onChange={(e) => setTripData(prev => ({ ...prev, tripName: e.target.value }))}
                placeholder="e.g., Europe Summer 2024"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Start Date"
                  type="date"
                  value={tripData.startDate}
                  onChange={(e) => setTripData(prev => ({ ...prev, startDate: e.target.value }))}
                  required
                />
                <Input
                  label="End Date"
                  type="date"
                  value={tripData.endDate}
                  onChange={(e) => setTripData(prev => ({ ...prev, endDate: e.target.value }))}
                  required
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Budget Categories */}
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">Budget Estimation</h2>
              <button
                type="button"
                onClick={addCategory}
                className="flex items-center space-x-2 px-3 py-2 text-primary border border-primary rounded-lg hover:bg-primary hover:text-white transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="space-y-4">
              {tripData.categories.map((category) => (
                <div key={category.categoryId} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={category.categoryName}
                      onChange={(e) => updateCategoryName(category.categoryId, e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                  <div className="w-32">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        value={category.estimatedAmount || ''}
                        onChange={(e) => updateCategory(category.categoryId, e.target.value)}
                        className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  {tripData.categories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCategory(category.categoryId)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-md transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-text-primary">Total Estimated Budget</span>
                <span className="text-2xl font-bold text-primary">${totalBudget.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Button variant="secondary" type="button" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Create Trip
          </Button>
        </div>
      </form>
    </div>
  )
}

export default TripCreator