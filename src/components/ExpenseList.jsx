import React from 'react'
import { Calendar, Tag } from 'lucide-react'
import Card from './ui/Card'

const ExpenseList = ({ expenses }) => {
  if (expenses.length === 0) {
    return (
      <Card>
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Tag className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-text-primary mb-2">No expenses yet</h3>
          <p className="text-text-secondary">Start tracking your trip expenses</p>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <div className="p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Expenses</h3>
        <div className="space-y-3">
          {expenses.map((expense) => (
            <div key={expense.expenseId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="font-medium text-text-primary">{expense.description}</div>
                <div className="flex items-center text-text-secondary text-sm mt-1">
                  <Calendar className="w-3 h-3 mr-1" />
                  <span>{new Date(expense.date).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-text-primary">${expense.amount.toLocaleString()}</div>
                <div className="text-xs text-text-secondary">
                  {/* This would show category name if we had category lookup */}
                  Category
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

export default ExpenseList