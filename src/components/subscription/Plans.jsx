import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useSubscription } from '../../contexts/SubscriptionContext'
import Card from '../ui/Card'
import Button from '../ui/Button'
import { Check, Star, Zap, BarChart4, FileText, Calendar, Infinity } from 'lucide-react'

const Plans = () => {
  const { user } = useAuth()
  const { subscription, hasPremium } = useSubscription()
  const navigate = useNavigate()
  
  const handleSelectPlan = (planType) => {
    if (planType === 'premium') {
      navigate('/subscription/checkout')
    } else {
      // Stay on free plan
      navigate('/dashboard')
    }
  }
  
  const handleManageSubscription = () => {
    navigate('/subscription/manage')
  }
  
  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-text-primary mb-4">Choose Your Plan</h1>
        <p className="text-text-secondary max-w-2xl mx-auto">
          Select the plan that best fits your travel budgeting needs. Upgrade anytime to unlock premium features.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Free Plan */}
        <Card className={`relative overflow-hidden ${!hasPremium() ? 'border-2 border-primary' : ''}`}>
          {!hasPremium() && (
            <div className="absolute top-0 right-0 bg-primary text-white px-4 py-1 text-sm font-medium">
              Current Plan
            </div>
          )}
          <div className="p-8">
            <div className="flex items-center mb-4">
              <Zap className="w-8 h-8 text-primary mr-3" />
              <h2 className="text-2xl font-bold text-text-primary">Free Plan</h2>
            </div>
            
            <div className="mb-6">
              <div className="text-4xl font-bold text-text-primary mb-2">$0</div>
              <p className="text-text-secondary">Forever free</p>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-start">
                <div className="mt-1 mr-3">
                  <Check className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-text-primary">Basic Trip Budgeting</p>
                  <p className="text-sm text-text-secondary">Create and manage trip budgets</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="mt-1 mr-3">
                  <Check className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-text-primary">Expense Tracking</p>
                  <p className="text-sm text-text-secondary">Track expenses during your trip</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="mt-1 mr-3">
                  <Check className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-text-primary">Basic Budget Charts</p>
                  <p className="text-sm text-text-secondary">Visualize your spending</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="mt-1 mr-3">
                  <Calendar className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-text-primary">Up to 3 Trips</p>
                  <p className="text-sm text-text-secondary">Limited to 3 active trips</p>
                </div>
              </div>
            </div>
            
            <Button
              variant={!hasPremium() ? 'secondary' : 'primary'}
              className="w-full"
              onClick={() => handleSelectPlan('free')}
            >
              {!hasPremium() ? 'Current Plan' : 'Select Free Plan'}
            </Button>
          </div>
        </Card>
        
        {/* Premium Plan */}
        <Card className={`relative overflow-hidden ${hasPremium() ? 'border-2 border-accent' : ''}`}>
          {hasPremium() && (
            <div className="absolute top-0 right-0 bg-accent text-white px-4 py-1 text-sm font-medium">
              Current Plan
            </div>
          )}
          <div className="p-8">
            <div className="flex items-center mb-4">
              <Star className="w-8 h-8 text-accent mr-3" />
              <h2 className="text-2xl font-bold text-text-primary">Premium Plan</h2>
            </div>
            
            <div className="mb-6">
              <div className="text-4xl font-bold text-text-primary mb-2">$5</div>
              <p className="text-text-secondary">per month</p>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-start">
                <div className="mt-1 mr-3">
                  <Check className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-text-primary">Everything in Free</p>
                  <p className="text-sm text-text-secondary">All features from the free plan</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="mt-1 mr-3">
                  <Infinity className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-text-primary">Unlimited Trips</p>
                  <p className="text-sm text-text-secondary">Create as many trips as you need</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="mt-1 mr-3">
                  <BarChart4 className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-text-primary">Advanced Analytics</p>
                  <p className="text-sm text-text-secondary">Detailed spending insights and trends</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="mt-1 mr-3">
                  <FileText className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-text-primary">Export Data</p>
                  <p className="text-sm text-text-secondary">Export your trip data to CSV/PDF</p>
                </div>
              </div>
            </div>
            
            {hasPremium() ? (
              <Button
                variant="secondary"
                className="w-full"
                onClick={handleManageSubscription}
              >
                Manage Subscription
              </Button>
            ) : (
              <Button
                variant="primary"
                className="w-full"
                onClick={() => handleSelectPlan('premium')}
              >
                Upgrade to Premium
              </Button>
            )}
          </div>
        </Card>
      </div>
      
      <div className="mt-12 text-center">
        <p className="text-text-secondary text-sm">
          All plans include secure data storage and regular updates. <br />
          Have questions? Contact us at <a href="mailto:support@tripbudgetbuddy.com" className="text-primary hover:underline">support@tripbudgetbuddy.com</a>
        </p>
      </div>
    </div>
  )
}

export default Plans

