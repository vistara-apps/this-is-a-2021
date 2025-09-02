import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useSubscription } from '../../contexts/SubscriptionContext'
import Card from '../ui/Card'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { User, Mail, DollarSign, CreditCard, AlertCircle, CheckCircle } from 'lucide-react'

const UserProfile = () => {
  const { user, updateProfile, error: authError } = useAuth()
  const { subscription, hasPremium } = useSubscription()
  
  const [formData, setFormData] = useState({
    name: user?.profile?.name || '',
    currencyPreference: user?.profile?.currencyPreference || 'USD'
  })
  
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name) {
      setErrorMessage('Name is required')
      return
    }
    
    try {
      setLoading(true)
      setErrorMessage('')
      setSuccess(false)
      
      const { error } = await updateProfile(formData)
      
      if (error) {
        setErrorMessage(error.message || 'Failed to update profile')
        return
      }
      
      setSuccess(true)
    } catch (error) {
      console.error('Profile update error:', error)
      setErrorMessage('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  const currencies = [
    { code: 'USD', label: 'US Dollar ($)' },
    { code: 'EUR', label: 'Euro (€)' },
    { code: 'GBP', label: 'British Pound (£)' },
    { code: 'JPY', label: 'Japanese Yen (¥)' },
    { code: 'CAD', label: 'Canadian Dollar (C$)' },
    { code: 'AUD', label: 'Australian Dollar (A$)' }
  ]
  
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-semibold text-text-primary mb-8">Your Profile</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Information */}
        <div className="md:col-span-2">
          <Card>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-text-primary mb-6">Profile Information</h2>
              
              {errorMessage && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
                  <p className="text-red-600 text-sm">{errorMessage}</p>
                </div>
              )}
              
              {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-100 rounded-lg flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <p className="text-green-600 text-sm">Profile updated successfully!</p>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="relative">
                    <User className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <Input
                      type="text"
                      name="name"
                      label="Full Name"
                      value={formData.name}
                      onChange={handleChange}
                      className="pl-10"
                      required
                    />
                  </div>
                  
                  <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <Input
                      type="email"
                      value={user?.email || ''}
                      label="Email Address"
                      className="pl-10"
                      disabled
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                      Preferred Currency
                    </label>
                    <div className="relative">
                      <DollarSign className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <select
                        name="currencyPreference"
                        value={formData.currencyPreference}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      >
                        {currencies.map(currency => (
                          <option key={currency.code} value={currency.code}>
                            {currency.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
        
        {/* Subscription Information */}
        <div>
          <Card>
            <div className="p-6">
              <h2 className="text-xl font-semibold text-text-primary mb-6">Subscription</h2>
              
              <div className="flex items-center mb-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  hasPremium() ? 'bg-accent/10' : 'bg-gray-100'
                }`}>
                  <CreditCard className={`w-5 h-5 ${
                    hasPremium() ? 'text-accent' : 'text-gray-400'
                  }`} />
                </div>
                <div className="ml-3">
                  <h3 className="font-medium text-text-primary">
                    {hasPremium() ? 'Premium Plan' : 'Free Plan'}
                  </h3>
                  <p className="text-sm text-text-secondary">
                    {hasPremium() 
                      ? `Renews on ${new Date(subscription.expiresAt).toLocaleDateString()}`
                      : 'Limited features'}
                  </p>
                </div>
              </div>
              
              <div className="border-t border-gray-100 pt-4 mt-4">
                <h4 className="font-medium text-text-primary mb-2">Features</h4>
                <ul className="space-y-2">
                  <li className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-accent mr-2" />
                    <span>Basic trip budgeting</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-accent mr-2" />
                    <span>Expense tracking</span>
                  </li>
                  <li className={`flex items-center text-sm ${hasPremium() ? '' : 'text-gray-400'}`}>
                    <CheckCircle className={`w-4 h-4 mr-2 ${hasPremium() ? 'text-accent' : 'text-gray-300'}`} />
                    <span>Unlimited trips</span>
                  </li>
                  <li className={`flex items-center text-sm ${hasPremium() ? '' : 'text-gray-400'}`}>
                    <CheckCircle className={`w-4 h-4 mr-2 ${hasPremium() ? 'text-accent' : 'text-gray-300'}`} />
                    <span>Advanced analytics</span>
                  </li>
                </ul>
              </div>
              
              <div className="mt-6">
                <Button
                  variant={hasPremium() ? 'secondary' : 'primary'}
                  className="w-full"
                  onClick={() => window.location.href = '/subscription'}
                >
                  {hasPremium() ? 'Manage Subscription' : 'Upgrade to Premium'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default UserProfile

