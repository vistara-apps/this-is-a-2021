import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

const Breadcrumbs = ({ customPaths }) => {
  const location = useLocation()
  
  // Generate breadcrumb paths from the current location
  const generatePaths = () => {
    // If custom paths are provided, use those
    if (customPaths) {
      return customPaths
    }
    
    // Otherwise, generate from the current path
    const pathnames = location.pathname.split('/').filter(x => x)
    
    // Start with home
    const paths = [{ name: 'Home', path: '/dashboard', icon: <Home className="w-4 h-4" /> }]
    
    // Add each path segment
    let currentPath = ''
    pathnames.forEach((segment, index) => {
      currentPath += `/${segment}`
      
      // Format the segment name (capitalize, replace hyphens with spaces)
      const name = segment
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
      
      // Add to paths
      paths.push({
        name,
        path: index === pathnames.length - 1 ? null : currentPath // Last item has no path (current page)
      })
    })
    
    return paths
  }
  
  const paths = generatePaths()
  
  // If only home path, don't show breadcrumbs
  if (paths.length <= 1) {
    return null
  }
  
  return (
    <nav className="flex items-center text-sm text-text-secondary mb-6">
      {paths.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
          )}
          
          {item.path ? (
            <Link 
              to={item.path} 
              className="flex items-center hover:text-primary transition-all"
            >
              {item.icon && <span className="mr-1">{item.icon}</span>}
              {item.name}
            </Link>
          ) : (
            <span className="text-text-primary font-medium">
              {item.name}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  )
}

export default Breadcrumbs

