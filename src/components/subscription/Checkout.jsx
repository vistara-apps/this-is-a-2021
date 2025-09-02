import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useSubscription } from '../../contexts/SubscriptionContext'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { CreditCard, Lock, AlertCircle, ArrowLeft, CheckCircle } from 'lucide-react'

// Mock function for Stripe integration
const mockProcessPayment = () => {
  return new Promise((resolve) => {
    // Simulate API call
    setTimeout(() => {
      resolve({
        success: true,
        subscriptionId: 'sub_' + Math.random().toString(36).substr(2, 9),
        customerId: 'cus_' + Math.random().toString(36).substr(2, 9)
      })
    }, 1500)
  })
}

const Checkout = () => {
  const { user } = useAuth()
  const { updateSubscription } = useSubscription()
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvc: ''
  })
  
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  
  const handleChange = (e) => {
    const { name, value } = e.target
    
    // Format card number with spaces
    if (name === 'cardNumber') {
      const formatted = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim()
      setFormData(prev => ({ ...prev, [name]: formatted }))
      return
    }
    
    // Format expiry date with slash
    if (name === 'expiryDate') {
      const cleaned = value.replace(/\D/g, '')
      let formatted = cleaned
      
      if (cleaned.length > 2) {
        formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4)
      }
      
      setFormData(prev => ({ ...prev, [name]: formatted }))
      return
    }
    
    setFormData(prev => ({ ...prev, [name]: value }))
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Basic validation
    if (!formData.cardNumber || !formData.cardName || !formData.expiryDate || !formData.cvc) {
      setErrorMessage('Please fill in all fields')
      return
    }
    
    try {
      setLoading(true)
      setErrorMessage('')
      
      // In a real app, this would call Stripe or another payment processor
      const paymentResult = await mockProcessPayment()
      
      if (!paymentResult.success) {
        setErrorMessage('Payment processing failed. Please try again.')
        return
      }
      
      // Update subscription in database
      const now = new Date()
      const expiresAt = new Date(now.setMonth(now.getMonth() + 1)) // 1 month from now
      
      await updateSubscription({
        tier: 'premium',
        status: 'active',
        subscriptionId: paymentResult.subscriptionId,
        customerId: paymentResult.customerId,
        startedAt: new Date().toISOString(),
        expiresAt: expiresAt.toISOString()
      })
      
      setSuccess(true)
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/dashboard')
      }, 2000)
    } catch (error) {
      console.error('Checkout error:', error)
      setErrorMessage('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center mb-8">
        <button
          onClick={() => navigate('/subscription')}
          className="flex items-center text-text-secondary hover:text-text-primary transition-all mr-4"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          <span>Back</span>
        </button>
        <h1 className="text-3xl font-semibold text-text-primary">Upgrade to Premium</h1>
      </div>
      
      {success ? (
        <Card>
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-text-primary mb-4">Payment Successful!</h2>
            <p className="text-text-secondary mb-6">
              Thank you for upgrading to Premium! Your subscription is now active.
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/dashboard')}
            >
              Go to Dashboard
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Payment Form */}
          <div className="md:col-span-2">
            <Card>
              <div className="p-6">
                <div className="flex items-center mb-6">
                  <CreditCard className="w-6 h-6 text-primary mr-3" />
                  <h2 className="text-xl font-semibold text-text-primary">Payment Details</h2>
                </div>
                
                {errorMessage && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start">
                    <AlertCircle className="w-5 h-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-red-600 text-sm">{errorMessage}</p>
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <Input
                    label="Card Number"
                    type="text"
                    name="cardNumber"
                    value={formData.cardNumber}
                    onChange={handleChange}
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                    required
                  />
                  
                  <Input
                    label="Cardholder Name"
                    type="text"
                    name="cardName"
                    value={formData.cardName}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Expiry Date"
                      type="text"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleChange}
                      placeholder="MM/YY"
                      maxLength="5"
                      required
                    />
                    
                    <Input
                      label="CVC"
                      type="text"
                      name="cvc"
                      value={formData.cvc}
                      onChange={handleChange}
                      placeholder="123"
                      maxLength="3"
                      required
                    />
                  </div>
                  
                  <div className="flex items-center text-sm text-text-secondary">
                    <Lock className="w-4 h-4 mr-2" />
                    <span>Your payment information is secure and encrypted</span>
                  </div>
                  
                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full"
                    disabled={loading}
                  >
                    {loading ? 'Processing...' : 'Pay $5.00'}
                  </Button>
                </form>
              </div>
            </Card>
          </div>
          
          {/* Order Summary */}
          <div>
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-4">Order Summary</h3>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Premium Plan</span>
                    <span className="text-text-primary">$5.00</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Tax</span>
                    <span className="text-text-primary">$0.00</span>
                  </div>
                  
                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="text-primary">$5.00</span>
                    </div>
                    <div className="text-xs text-text-secondary mt-1">
                      Billed monthly
                    </div>
                  </div>
                </div>
                
                <div className="text-sm text-text-secondary">
                  <p className="mb-2">Your subscription includes:</p>
                  <ul className="space-y-1">
                    <li>• Unlimited trips</li>
                    <li>• Advanced analytics</li>
                    <li>• Export functionality</li>
                    <li>• Priority support</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}

export default Checkout

