import React from 'react'
import { Plus, MapPin, Calendar, DollarSign, TrendingUp, AlertCircle } from 'lucide-react'
import Card from './ui/Card'
import BudgetChart from './BudgetChart'
import ExpenseList from './ExpenseList'

const Dashboard = ({ trips, currentTrip, expenses, onSelectTrip, onCreateTrip, onAddExpense }) => {
  if (!currentTrip && trips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mb-6">
          <MapPin className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-3xl font-semibold text-text-primary mb-4">Welcome to TripBudget Buddy</h2>
        <p className="text-text-secondary mb-8 max-w-md">
          Start planning your dream vacation by creating your first trip budget. Track expenses and stay on budget!
        </p>
        <button
          onClick={onCreateTrip}
          className="flex items-center space-x-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all shadow-card"
        >
          <Plus className="w-5 h-5" />
          <span>Create Your First Trip</span>
        </button>
      </div>
    )
  }

  if (!currentTrip && trips.length > 0) {
    return (
      <div>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-semibold text-text-primary">Your Trips</h2>
          <button
            onClick={onCreateTrip}
            className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Trip</span>
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map(trip => (
            <Card key={trip.tripId} className="cursor-pointer hover:shadow-lg transition-all" onClick={() => onSelectTrip(trip)}>
              <div className="p-6">
                <h3 className="text-xl font-semibold text-text-primary mb-2">{trip.tripName}</h3>
                <div className="flex items-center text-text-secondary mb-2">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span className="text-sm">
                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-primary">${trip.budgetAmount?.toLocaleString() || 0}</span>
                  <span className="text-sm text-text-secondary">Budget</span>
                </div>
                {trip.actualAmount > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex justify-between text-sm">
                      <span>Spent: ${trip.actualAmount.toLocaleString()}</span>
                      <span className={`font-medium ${
                        trip.actualAmount > trip.budgetAmount ? 'text-red-600' : 'text-accent'
                      }`}>
                        {((trip.actualAmount / trip.budgetAmount) * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const budgetUsed = ((currentTrip.actualAmount || 0) / currentTrip.budgetAmount) * 100
  const isOverBudget = budgetUsed > 100

  return (
    <div className="space-y-6">
      {/* Trip Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-text-primary">{currentTrip.tripName}</h1>
          <div className="flex items-center text-text-secondary mt-2">
            <Calendar className="w-4 h-4 mr-2" />
            <span>
              {new Date(currentTrip.startDate).toLocaleDateString()} - {new Date(currentTrip.endDate).toLocaleDateString()}
            </span>
          </div>
        </div>
        <button
          onClick={onAddExpense}
          className="flex items-center space-x-2 px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Budget Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Total Budget</p>
                <p className="text-2xl font-bold text-text-primary">${currentTrip.budgetAmount.toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-primary" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Spent</p>
                <p className="text-2xl font-bold text-text-primary">${(currentTrip.actualAmount || 0).toLocaleString()}</p>
              </div>
              <TrendingUp className={`w-8 h-8 ${isOverBudget ? 'text-red-500' : 'text-accent'}`} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Remaining</p>
                <p className={`text-2xl font-bold ${
                  isOverBudget ? 'text-red-600' : 'text-accent'
                }`}>
                  ${(currentTrip.budgetAmount - (currentTrip.actualAmount || 0)).toLocaleString()}
                </p>
              </div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                isOverBudget ? 'bg-red-100' : 'bg-green-100'
              }`}>
                {isOverBudget && <AlertCircle className="w-5 h-5 text-red-600" />}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">Budget Used</p>
                <p className={`text-2xl font-bold ${
                  budgetUsed > 100 ? 'text-red-600' : budgetUsed > 80 ? 'text-yellow-600' : 'text-accent'
                }`}>
                  {budgetUsed.toFixed(0)}%
                </p>
              </div>
              <div className={`w-8 h-8 rounded-full ${
                budgetUsed > 100 ? 'bg-red-100' : budgetUsed > 80 ? 'bg-yellow-100' : 'bg-green-100'
              }`}></div>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts and Expense List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BudgetChart trip={currentTrip} expenses={expenses} />
        </div>
        <div>
          <ExpenseList expenses={expenses.slice(0, 10)} />
        </div>
      </div>
    </div>
  )
}

export default Dashboard