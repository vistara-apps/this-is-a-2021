import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useSubscription } from '../../contexts/SubscriptionContext'
import { Plane, Menu, X, User, LogOut, Settings, BarChart4, CreditCard } from 'lucide-react'

const Navbar = () => {
  const { user, signOut } = useAuth()
  const { hasPremium } = useSubscription()
  const location = useLocation()
  const navigate = useNavigate()
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen)
  }
  
  const toggleProfileMenu = () => {
    setProfileMenuOpen(!profileMenuOpen)
  }
  
  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/signin')
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }
  
  const isActive = (path) => {
    return location.pathname === path
  }
  
  const navLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/trips', label: 'My Trips' },
    { path: '/analytics', label: 'Analytics' }
  ]
  
  return (
    <header className="glass-morphism border-b border-white/20">
      <div className="container mx-auto max-w-7xl px-5">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <Link to="/dashboard" className="flex items-center space-x-2">
              <Plane className="w-8 h-8 text-white" />
              <div>
                <h1 className="text-xl font-bold text-white">TripBudget Buddy</h1>
                <p className="text-xs text-white/80">Budget your dream vacation</p>
              </div>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-4">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-md transition-all ${
                  isActive(link.path)
                    ? 'bg-white/20 text-white'
                    : 'text-white/80 hover:bg-white/10'
                }`}
              >
                {link.label}
              </Link>
            ))}
            
            {/* Premium Badge */}
            {hasPremium() && (
              <div className="px-3 py-1 bg-accent text-white text-xs font-medium rounded-full">
                Premium
              </div>
            )}
            
            {/* Profile Menu */}
            {user && (
              <div className="relative">
                <button
                  onClick={toggleProfileMenu}
                  className="flex items-center space-x-2 px-3 py-2 bg-white/10 text-white rounded-md hover:bg-white/20 transition-all"
                >
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-medium">{user.profile?.name || 'User'}</span>
                </button>
                
                {profileMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-modal border opacity-100 visible z-50">
                    <div className="p-2">
                      <Link
                        to="/profile"
                        className="flex items-center w-full text-left p-3 rounded-md hover:bg-gray-50 transition-all"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <User className="w-4 h-4 text-gray-500 mr-3" />
                        <span>Profile</span>
                      </Link>
                      
                      <Link
                        to="/settings"
                        className="flex items-center w-full text-left p-3 rounded-md hover:bg-gray-50 transition-all"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <Settings className="w-4 h-4 text-gray-500 mr-3" />
                        <span>Settings</span>
                      </Link>
                      
                      <Link
                        to="/analytics"
                        className="flex items-center w-full text-left p-3 rounded-md hover:bg-gray-50 transition-all"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <BarChart4 className="w-4 h-4 text-gray-500 mr-3" />
                        <span>Analytics</span>
                      </Link>
                      
                      <Link
                        to="/subscription"
                        className="flex items-center w-full text-left p-3 rounded-md hover:bg-gray-50 transition-all"
                        onClick={() => setProfileMenuOpen(false)}
                      >
                        <CreditCard className="w-4 h-4 text-gray-500 mr-3" />
                        <span>Subscription</span>
                      </Link>
                      
                      <button
                        onClick={() => {
                          setProfileMenuOpen(false)
                          handleSignOut()
                        }}
                        className="flex items-center w-full text-left p-3 rounded-md hover:bg-gray-50 transition-all text-red-600"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </nav>
          
          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="p-2 text-white rounded-md hover:bg-white/10 transition-all"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/10 backdrop-blur-md">
          <div className="container mx-auto max-w-7xl px-5 py-4">
            <nav className="flex flex-col space-y-2">
              {navLinks.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-3 rounded-md transition-all ${
                    isActive(link.path)
                      ? 'bg-white/20 text-white'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              
              <div className="border-t border-white/10 my-2 pt-2">
                <Link
                  to="/profile"
                  className="flex items-center px-4 py-3 rounded-md text-white/80 hover:bg-white/10 transition-all"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User className="w-5 h-5 mr-3" />
                  <span>Profile</span>
                </Link>
                
                <Link
                  to="/settings"
                  className="flex items-center px-4 py-3 rounded-md text-white/80 hover:bg-white/10 transition-all"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Settings className="w-5 h-5 mr-3" />
                  <span>Settings</span>
                </Link>
                
                <Link
                  to="/subscription"
                  className="flex items-center px-4 py-3 rounded-md text-white/80 hover:bg-white/10 transition-all"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <CreditCard className="w-5 h-5 mr-3" />
                  <span>Subscription</span>
                  {hasPremium() && (
                    <span className="ml-2 px-2 py-0.5 bg-accent text-white text-xs font-medium rounded-full">
                      Premium
                    </span>
                  )}
                </Link>
                
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleSignOut()
                  }}
                  className="flex items-center w-full px-4 py-3 rounded-md text-red-300 hover:bg-white/10 transition-all"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  <span>Sign Out</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar

