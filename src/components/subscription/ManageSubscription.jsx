import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useSubscription } from '../../contexts/SubscriptionContext'
import Card from '../ui/Card'
import Button from '../ui/Button'
import { CreditCard, Calendar, AlertCircle, ArrowLeft, CheckCircle, RefreshCw } from 'lucide-react'

const ManageSubscription = () => {
  const { user } = useAuth()
  const { subscription, updateSubscription } = useSubscription()
  const navigate = useNavigate()
  
  const [loading, setLoading] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [cancelSuccess, setCancelSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  
  // Format dates
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }
  
  const handleRenew = async () => {
    try {
      setLoading(true)
      setErrorMessage('')
      setSuccess(false)
      
      // In a real app, this would call your payment processor
      // For now, we'll just update the subscription expiry date
      const now = new Date()
      const expiresAt = new Date(now.setMonth(now.getMonth() + 1)) // 1 month from now
      
      await updateSubscription({
        ...subscription,
        status: 'active',
        expiresAt: expiresAt.toISOString()
      })
      
      setSuccess(true)
    } catch (error) {
      console.error('Renewal error:', error)
      setErrorMessage('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      return
    }
    
    try {
      setCancelLoading(true)
      setErrorMessage('')
      setCancelSuccess(false)
      
      // In a real app, this would call your payment processor
      await updateSubscription({
        ...subscription,
        status: 'cancelled'
      })
      
      setCancelSuccess(true)
      
      // Redirect to plans page after a short delay
      setTimeout(() => {
        navigate('/subscription')
      }, 2000)
    } catch (error) {
      console.error('Cancellation error:', error)
      setErrorMessage('An unexpected error occurred. Please try again.')
    } finally {
      setCancelLoading(false)
    }
  }
  
  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center mb-8">
        <button
          onClick={() => navigate('/subscription')}
          className="flex items-center text-text-secondary hover:text-text-primary transition-all mr-4"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          <span>Back</span>
        </button>
        <h1 className="text-3xl font-semibold text-text-primary">Manage Subscription</h1>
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
          <p className="text-green-600 text-sm">Your subscription has been renewed successfully!</p>
        </div>
      )}
      
      {cancelSuccess && (
        <div className="mb-6 p-4 bg-green-50 border border-green-100 rounded-lg flex items-start">
          <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
          <p className="text-green-600 text-sm">Your subscription has been cancelled. You will have access to premium features until the end of your current billing period.</p>
        </div>
      )}
      
      <Card>
        <div className="p-6">
          <div className="flex items-center mb-6">
            <CreditCard className="w-6 h-6 text-primary mr-3" />
            <h2 className="text-xl font-semibold text-text-primary">Subscription Details</h2>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-text-secondary mb-1">Plan</h3>
                <p className="text-lg font-semibold text-text-primary">Premium Plan</p>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-text-secondary mb-1">Status</h3>
                <div className="flex items-center">
                  <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
                    subscription?.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'
                  }`}></span>
                  <p className="text-lg font-semibold text-text-primary capitalize">
                    {subscription?.status || 'Active'}
                  </p>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-text-secondary mb-1">Started On</h3>
                <p className="text-lg font-semibold text-text-primary">
                  {formatDate(subscription?.startedAt)}
                </p>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-text-secondary mb-1">Next Billing Date</h3>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-primary mr-2" />
                  <p className="text-lg font-semibold text-text-primary">
                    {formatDate(subscription?.expiresAt)}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="pt-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-text-primary mb-3">Payment Method</h3>
              <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                <div className="w-10 h-6 bg-blue-500 rounded mr-3"></div>
                <div>
                  <p className="font-medium text-text-primary">Visa ending in 1234</p>
                  <p className="text-sm text-text-secondary">Expires 12/25</p>
                </div>
              </div>
            </div>
            
            <div className="pt-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-text-primary mb-3">Billing History</h3>
              <div className="space-y-3">
                <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-text-primary">Premium Plan - Monthly</p>
                    <p className="text-sm text-text-secondary">{formatDate(subscription?.startedAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-text-primary">$5.00</p>
                    <p className="text-xs text-green-600">Paid</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between space-y-4 md:space-y-0 md:space-x-4">
              <Button
                variant="primary"
                onClick={handleRenew}
                disabled={loading}
                className="flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Renew Subscription
                  </>
                )}
              </Button>
              
              <Button
                variant="secondary"
                onClick={handleCancel}
                disabled={cancelLoading}
                className="text-red-600 hover:bg-red-50"
              >
                {cancelLoading ? 'Processing...' : 'Cancel Subscription'}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default ManageSubscription

