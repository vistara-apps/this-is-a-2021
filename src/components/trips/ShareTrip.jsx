import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { tripService } from '../../lib/db'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { Users, Mail, UserPlus, AlertCircle, CheckCircle, X } from 'lucide-react'

const ShareTrip = ({ trip, onClose, onUpdate }) => {
  const { user } = useAuth()
  
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  
  const handleShare = async (e) => {
    e.preventDefault()
    
    if (!email) {
      setErrorMessage('Please enter an email address')
      return
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setErrorMessage('Please enter a valid email address')
      return
    }
    
    // Don't allow sharing with yourself
    if (email === user.email) {
      setErrorMessage('You cannot share a trip with yourself')
      return
    }
    
    try {
      setLoading(true)
      setErrorMessage('')
      setSuccess(false)
      
      const { error } = await tripService.shareTrip(trip.tripId, email)
      
      if (error) {
        if (error.message.includes('not found')) {
          setErrorMessage('User with this email address does not exist')
        } else if (error.message.includes('already exists')) {
          setErrorMessage('This trip is already shared with this user')
        } else {
          setErrorMessage(error.message || 'Failed to share trip')
        }
        return
      }
      
      setSuccess(true)
      setEmail('')
      
      // Refresh trip data to show updated members
      if (onUpdate) {
        onUpdate()
      }
    } catch (error) {
      console.error('Share trip error:', error)
      setErrorMessage('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  const handleRemoveMember = async (memberId) => {
    try {
      setLoading(true)
      setErrorMessage('')
      
      const { error } = await tripService.removeSharedUser(trip.tripId, memberId)
      
      if (error) {
        setErrorMessage(error.message || 'Failed to remove user')
        return
      }
      
      // Refresh trip data to show updated members
      if (onUpdate) {
        onUpdate()
      }
    } catch (error) {
      console.error('Remove member error:', error)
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
              <h2 className="text-xl font-semibold text-text-primary">Share Trip</h2>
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
              <p className="text-green-600 text-sm">Trip shared successfully!</p>
            </div>
          )}
          
          <form onSubmit={handleShare} className="mb-6">
            <div className="flex items-end space-x-2">
              <div className="flex-1 relative">
                <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <Input
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </form>
          
          {/* Shared Members List */}
          {trip.members && trip.members.length > 0 && (
            <div>
              <h3 className="font-medium text-text-primary mb-3">Shared With</h3>
              <div className="space-y-2">
                {trip.members.map(member => (
                  <div key={member.userId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-text-primary">{member.user.name}</p>
                        <p className="text-xs text-text-secondary">{member.user.email}</p>
                      </div>
                    </div>
                    {member.userId !== user.id && (
                      <button
                        onClick={() => handleRemoveMember(member.userId)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded-md transition-all"
                        disabled={loading}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex justify-end">
              <Button
                variant="secondary"
                onClick={onClose}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default ShareTrip

