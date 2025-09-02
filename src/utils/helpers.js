// Utility functions for the app

export const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9)
}

export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount)
}

export const formatDate = (date, format = 'short') => {
  const options = {
    short: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  }
  
  return new Date(date).toLocaleDateString('en-US', options[format])
}

export const calculateDaysBetween = (startDate, endDate) => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const diffTime = Math.abs(end - start)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

export const calculateBudgetProgress = (spent, budget) => {
  if (budget === 0) return 0
  return Math.min((spent / budget) * 100, 100)
}