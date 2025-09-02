# TripBudget Buddy

Budget your dream vacation, track expenses effortlessly.

![TripBudget Buddy Dashboard](https://i.imgur.com/cf05ad3c.jpeg)

## Overview

TripBudget Buddy is a web application that helps users estimate trip costs before they go and track spending in real-time while traveling, ensuring they stay within budget.

### Key Features

- **Pre-trip Expense Estimator**: Plan your trip budget with customizable categories
- **Shared Trip Budget Setup**: Collaborate with travel companions and split expenses
- **Real-time Expense Tracker**: Log expenses as they happen and categorize them
- **Budget Burn Rate Visualization**: See how your spending compares to your budget

## Technology Stack

- **Frontend**: React, Tailwind CSS, Recharts
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Hosting**: Vercel

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/your-username/tripbudget-buddy.git
   cd tripbudget-buddy
   ```

2. Install dependencies:
   ```
   npm install
   # or
   yarn install
   ```

3. Create a `.env` file in the root directory with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. Set up the Supabase database:
   - Create a new Supabase project
   - Run the SQL schema in `supabase/migrations/schema.sql`

5. Start the development server:
   ```
   npm run dev
   # or
   yarn dev
   ```

6. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
tripbudget-buddy/
├── docs/                  # Documentation
│   └── api/               # API documentation
├── public/                # Static assets
├── src/
│   ├── components/        # React components
│   │   ├── analytics/     # Analytics components
│   │   ├── auth/          # Authentication components
│   │   ├── expenses/      # Expense tracking components
│   │   ├── navigation/    # Navigation components
│   │   ├── subscription/  # Subscription components
│   │   ├── trips/         # Trip management components
│   │   ├── ui/            # UI components
│   │   └── user/          # User profile components
│   ├── contexts/          # React contexts
│   ├── lib/               # Utility libraries
│   ├── routes/            # Route definitions
│   ├── utils/             # Utility functions
│   ├── App.jsx            # Main App component
│   ├── index.css          # Global styles
│   └── main.jsx           # Entry point
├── supabase/              # Supabase configuration
│   └── migrations/        # Database migrations
├── .env                   # Environment variables
├── package.json           # Dependencies and scripts
├── tailwind.config.js     # Tailwind CSS configuration
└── vite.config.js         # Vite configuration
```

## Business Model

TripBudget Buddy uses a freemium subscription model:

- **Free Tier**: Basic trip budgeting and expense tracking
- **Premium Tier** ($5/month): Unlimited trips, advanced analytics, and more features

## API Documentation

For detailed API documentation, see the [API docs](docs/api/README.md).

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- [React](https://reactjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Supabase](https://supabase.io/)
- [Recharts](https://recharts.org/)
- [Lucide Icons](https://lucide.dev/)

