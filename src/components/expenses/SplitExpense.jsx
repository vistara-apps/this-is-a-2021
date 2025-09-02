import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import Card from '../ui/Card'
import Button from '../ui/Button'
import { Users, DollarSign, X, AlertCircle, CheckCircle } from 'lucide-react'

const SplitExpense = ({ trip, expense, onClose, onSave }) => {
  const { user } = useAuth()
  
  const [splits, setSplits] = useState([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  
  // Initialize splits when expense or trip changes
  useEffect(() => {
    if (!trip || !trip.members || !expense) return
    
    // Create initial splits
    const initialSplits = trip.members.map(member => {
      // Check if this member is already in the expense's sharedWith
      const existingSplit = expense.sharedWith?.find(s => s.userId === member.userId)
      
      return {
        userId: member.userId,
        name: member.user.name,
        email: member.user.email,
        amount: existingSplit?.amount || 0,
        percentage: existingSplit?.percentage || 0
      }
    })
    
    // Add the trip owner if not already in members
    const ownerInMembers = initialSplits.some(s => s.userId === trip.userId)
    if (!ownerInMembers) {
      initialSplits.push({
        userId: trip.userId,
        name: 'Trip Owner',
        email: '',
        amount: 0,
        percentage: 0
      })
    }
    
    setSplits(initialSplits)
  }, [trip, expense])
  
  const handleSplitEvenly = () => {
    if (splits.length === 0) return
    
    const splitAmount = expense.amount / splits.length
    const splitPercentage = 100 / splits.length
    
    setSplits(splits.map(split => ({
      ...split,
      amount: parseFloat(splitAmount.toFixed(2)),
      percentage: parseFloat(splitPercentage.toFixed(2))
    })))
  }
  
  const handleAmountChange = (userId, newAmount) => {
    const amount = parseFloat(newAmount) || 0
    
    // Update the amount for this user
    const updatedSplits = splits.map(split => {
      if (split.userId === userId) {
        const percentage = (amount / expense.amount) * 100
        return {
          ...split,
          amount,
          percentage: parseFloat(percentage.toFixed(2))
        }
      }
      return split
    })
    
    setSplits(updatedSplits)
  }
  
  const handlePercentageChange = (userId, newPercentage) => {
    const percentage = parseFloat(newPercentage) || 0
    
    // Update the percentage for this user
    const updatedSplits = splits.map(split => {
      if (split.userId === userId) {
        const amount = (percentage / 100) * expense.amount
        return {
          ...split,
          amount: parseFloat(amount.toFixed(2)),
          percentage
        }
      }
      return split
    })
    
    setSplits(updatedSplits)
  }
  
  const getTotalAmount = () => {
    return splits.reduce((sum, split) => sum + split.amount, 0)
  }
  
  const getTotalPercentage = () => {
    return splits.reduce((sum, split) => sum + split.percentage, 0)
  }
  
  const handleSave = async () => {
    // Validate totals
    const totalAmount = getTotalAmount()
    const totalPercentage = getTotalPercentage()
    
    if (Math.abs(totalAmount - expense.amount) > 0.01) {
      setErrorMessage(`Total amount (${totalAmount.toFixed(2)}) doesn't match expense amount (${expense.amount.toFixed(2)})`)
      return
    }
    
    if (Math.abs(totalPercentage - 100) > 0.01) {
      setErrorMessage(`Total percentage (${totalPercentage.toFixed(2)}%) should be 100%`)
      return
    }
    
    try {
      setLoading(true)
      setErrorMessage('')
      
      // Format the splits for saving
      const sharedWith = splits
        .filter(split => split.amount > 0)
        .map(split => ({
          userId: split.userId,
          amount: split.amount,
          percentage: split.percentage
        }))
      
      // Call the onSave callback with the updated expense
      await onSave({
        ...expense,
        sharedWith
      })
      
      setSuccess(true)
      
      // Close the modal after a short delay
      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (error) {
      console.error('Save split expense error:', error)
      setErrorMessage('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Users className="w-6 h-6 text-primary mr-3" />
              <h2 className="text-xl font-semibold text-text-primary">Split Expense</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-gray-100 transition-all"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          
          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
              <p className="text-red-600 text-sm">{errorMessage}</p>
            </div>
          )}
          
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-100 rounded-lg flex items-start">
              <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
              <p className="text-green-600 text-sm">Expense split saved successfully!</p>
            </div>
          )}
          
          <div className="mb-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-4">
              <div>
                <h3 className="font-medium text-text-primary">{expense?.description}</h3>
                <p className="text-sm text-text-secondary">Total Amount</p>
              </div>
              <div className="text-xl font-bold text-primary">${expense?.amount.toFixed(2)}</div>
            </div>
            
            <div className="flex justify-end mb-4">
              <Button
                variant="secondary"
                onClick={handleSplitEvenly}
                className="text-sm"
              >
                Split Evenly
              </Button>
            </div>
            
            <div className="space-y-3">
              {splits.map(split => (
                <div key={split.userId} className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-text-primary">{split.name}</p>
                    <p className="text-xs text-text-secondary">{split.email}</p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <div className="relative w-24">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={split.amount || ''}
                        onChange={(e) => handleAmountChange(split.userId, e.target.value)}
                        className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent text-right"
                      />
                    </div>
                    
                    <div className="relative w-20">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        value={split.percentage || ''}
                        onChange={(e) => handlePercentageChange(split.userId, e.target.value)}
                        className="w-full pl-3 pr-7 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent text-right"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-between mt-4 p-3 border-t border-gray-200">
              <div className="font-medium text-text-primary">Total</div>
              <div className="flex items-center space-x-4">
                <div className={`font-bold ${Math.abs(getTotalAmount() - expense?.amount) > 0.01 ? 'text-red-500' : 'text-primary'}`}>
                  ${getTotalAmount().toFixed(2)}
                </div>
                <div className={`font-bold ${Math.abs(getTotalPercentage() - 100) > 0.01 ? 'text-red-500' : 'text-primary'}`}>
                  {getTotalPercentage().toFixed(2)}%
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Split'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default SplitExpense

