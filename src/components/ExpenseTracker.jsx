import React, { useState } from 'react'
import { ArrowLeft, Plus, DollarSign } from 'lucide-react'
import Card from './ui/Card'
import Input from './ui/Input'
import Button from './ui/Button'

const ExpenseTracker = ({ trip, onAddExpense, onBack }) => {
  const [expense, setExpense] = useState({
    description: '',
    amount: '',
    categoryId: trip.categories?.[0]?.categoryId || '',
    payerId: 'user1',
    sharedWith: []
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!expense.description || !expense.amount || !expense.categoryId) return

    onAddExpense({
      ...expense,
      amount: Number(expense.amount)
    })

    // Reset form
    setExpense({
      description: '',
      amount: '',
      categoryId: trip.categories?.[0]?.categoryId || '',
      payerId: 'user1',
      sharedWith: []
    })
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-text-secondary hover:text-text-primary transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-3xl font-semibold text-text-primary">Add Expense</h1>
        </div>
      </div>

      <Card>
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-text-primary">New Expense</h2>
              <p className="text-text-secondary">for {trip.tripName}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Description"
              type="text"
              value={expense.description}
              onChange={(e) => setExpense(prev => ({ ...prev, description: e.target.value }))}
              placeholder="e.g., Dinner at restaurant"
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Amount ($)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={expense.amount}
                    onChange={(e) => setExpense(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full pl-7 pr-3 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Category
                </label>
                <select
                  value={expense.categoryId}
                  onChange={(e) => setExpense(prev => ({ ...prev, categoryId: e.target.value }))}
                  className="w-full px-3 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                >
                  {trip.categories?.map(category => (
                    <option key={category.categoryId} value={category.categoryId}>
                      {category.categoryName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-6">
              <Button variant="secondary" type="button" onClick={onBack}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                <Plus className="w-4 h-4 mr-2" />
                Add Expense
              </Button>
            </div>
          </form>
        </div>
      </Card>

      {/* Quick Add Buttons */}
      <div className="mt-6">
        <h3 className="text-lg font-medium text-text-primary mb-4">Quick Add</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Coffee', amount: 5, category: 'Food & Dining' },
            { label: 'Taxi', amount: 15, category: 'Transportation' },
            { label: 'Souvenir', amount: 25, category: 'Miscellaneous' },
            { label: 'Museum', amount: 20, category: 'Activities' }
          ].map((quick, index) => (
            <button
              key={index}
              onClick={() => {
                const categoryId = trip.categories?.find(c => c.categoryName === quick.category)?.categoryId
                if (categoryId) {
                  setExpense({
                    description: quick.label,
                    amount: quick.amount.toString(),
                    categoryId,
                    payerId: 'user1',
                    sharedWith: []
                  })
                }
              }}
              className="p-4 text-center border border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-all"
            >
              <div className="text-lg font-semibold text-text-primary">${quick.amount}</div>
              <div className="text-sm text-text-secondary">{quick.label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ExpenseTracker