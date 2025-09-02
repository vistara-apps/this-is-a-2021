import React from 'react'
import { Plane, Plus, DollarSign, ChevronDown } from 'lucide-react'

const AppBar = ({ currentView, setCurrentView, currentTrip, trips, onSelectTrip }) => {
  return (
    <header className="glass-morphism border-b border-white/20">
      <div className="container mx-auto max-w-7xl px-5">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Plane className="w-8 h-8 text-white" />
              <div>
                <h1 className="text-xl font-bold text-white">TripBudget Buddy</h1>
                <p className="text-xs text-white/80">Budget your dream vacation</p>
              </div>
            </div>
          </div>

          <nav className="flex items-center space-x-4">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`px-4 py-2 rounded-md transition-all ${
                currentView === 'dashboard' 
                  ? 'bg-white/20 text-white' 
                  : 'text-white/80 hover:bg-white/10'
              }`}
            >
              Dashboard
            </button>
            
            <button
              onClick={() => setCurrentView('create')}
              className="flex items-center space-x-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-accent/90 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>New Trip</span>
            </button>

            {currentTrip && (
              <div className="relative group">
                <button className="flex items-center space-x-2 px-4 py-2 bg-white/10 text-white rounded-md hover:bg-white/20 transition-all">
                  <span className="text-sm font-medium">{currentTrip.tripName}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-modal border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  <div className="p-2">
                    {trips.map(trip => (
                      <button
                        key={trip.tripId}
                        onClick={() => onSelectTrip(trip)}
                        className={`w-full text-left p-3 rounded-md hover:bg-gray-50 transition-all ${
                          currentTrip.tripId === trip.tripId ? 'bg-blue-50 border-l-4 border-primary' : ''
                        }`}
                      >
                        <div className="font-medium text-gray-900">{trip.tripName}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                        </div>
                        <div className="text-sm font-medium text-primary">
                          ${trip.budgetAmount?.toLocaleString() || 0}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}

export default AppBar