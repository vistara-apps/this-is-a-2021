import React, { useState, useEffect } from 'react'
import AppBar from './components/AppBar'
import Dashboard from './components/Dashboard'
import TripCreator from './components/TripCreator'
import ExpenseTracker from './components/ExpenseTracker'
import { generateId } from './utils/helpers'

const STORAGE_KEY = 'tripbudget-data'

function App() {
  const [currentView, setCurrentView] = useState('dashboard')
  const [currentTrip, setCurrentTrip] = useState(null)
  const [trips, setTrips] = useState([])
  const [expenses, setExpenses] = useState([])

  // Load data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const data = JSON.parse(saved)
      setTrips(data.trips || [])
      setExpenses(data.expenses || [])
    }
  }, [])

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ trips, expenses }))
  }, [trips, expenses])

  const createTrip = (tripData) => {
    const newTrip = {
      ...tripData,
      tripId: generateId(),
      userId: 'user1', // Mock user
      actualAmount: 0
    }
    setTrips(prev => [...prev, newTrip])
    setCurrentTrip(newTrip)
    setCurrentView('dashboard')
  }

  const updateTrip = (tripId, updates) => {
    setTrips(prev => prev.map(trip => 
      trip.tripId === tripId ? { ...trip, ...updates } : trip
    ))
    if (currentTrip?.tripId === tripId) {
      setCurrentTrip(prev => ({ ...prev, ...updates }))
    }
  }

  const addExpense = (expenseData) => {
    const expense = {
      ...expenseData,
      expenseId: generateId(),
      tripId: currentTrip.tripId,
      date: new Date().toISOString()
    }
    setExpenses(prev => [...prev, expense])
    
    // Update trip's actual amount
    const tripExpenses = [...expenses, expense].filter(e => e.tripId === currentTrip.tripId)
    const totalActual = tripExpenses.reduce((sum, e) => sum + e.amount, 0)
    updateTrip(currentTrip.tripId, { actualAmount: totalActual })
  }

  const selectTrip = (trip) => {
    setCurrentTrip(trip)
    setCurrentView('dashboard')
  }

  const getTripExpenses = (tripId) => {
    return expenses.filter(e => e.tripId === tripId)
  }

  return (
    <div className="min-h-screen bg-bg">
      <AppBar 
        currentView={currentView}
        setCurrentView={setCurrentView}
        currentTrip={currentTrip}
        trips={trips}
        onSelectTrip={selectTrip}
      />
      
      <main className="container mx-auto max-w-7xl px-5 py-6">
        {currentView === 'dashboard' && (
          <Dashboard 
            trips={trips}
            currentTrip={currentTrip}
            expenses={getTripExpenses(currentTrip?.tripId)}
            onSelectTrip={selectTrip}
            onCreateTrip={() => setCurrentView('create')}
            onAddExpense={() => setCurrentView('expense')}
          />
        )}
        
        {currentView === 'create' && (
          <TripCreator 
            onCreateTrip={createTrip}
            onCancel={() => setCurrentView('dashboard')}
          />
        )}
        
        {currentView === 'expense' && currentTrip && (
          <ExpenseTracker 
            trip={currentTrip}
            onAddExpense={addExpense}
            onBack={() => setCurrentView('dashboard')}
          />
        )}
      </main>
    </div>
  )
}

export default App