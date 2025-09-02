import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import Card from './ui/Card'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4']

const BudgetChart = ({ trip, expenses }) => {
  // Prepare data for charts
  const categoryData = trip.categories?.map((category, index) => {
    const categoryExpenses = expenses.filter(e => e.categoryId === category.categoryId)
    const actualAmount = categoryExpenses.reduce((sum, e) => sum + e.amount, 0)
    
    return {
      name: category.categoryName,
      budget: category.estimatedAmount,
      actual: actualAmount,
      color: COLORS[index % COLORS.length]
    }
  }) || []

  const pieData = categoryData
    .filter(item => item.actual > 0)
    .map(item => ({
      name: item.name,
      value: item.actual,
      color: item.color
    }))

  return (
    <div className="space-y-6">
      {/* Budget vs Actual Bar Chart */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Budget vs Actual Spending</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  formatter={(value, name) => [`$${value.toLocaleString()}`, name === 'budget' ? 'Budget' : 'Actual']}
                  labelStyle={{ color: '#374151' }}
                />
                <Bar dataKey="budget" fill="#E5E7EB" name="budget" radius={4} />
                <Bar dataKey="actual" fill="#3B82F6" name="actual" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      {/* Spending Distribution Pie Chart */}
      {pieData.length > 0 && (
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Spending Distribution</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

export default BudgetChart