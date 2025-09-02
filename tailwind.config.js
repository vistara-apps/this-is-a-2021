/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(210, 80%, 50%)',
        accent: 'hsl(130, 70%, 45%)',
        bg: 'hsl(220, 15%, 98%)',
        surface: 'hsl(220, 15%, 100%)',
        'text-primary': 'hsl(220, 15%, 10%)',
        'text-secondary': 'hsl(220, 15%, 30%)',
      },
      boxShadow: {
        card: '0 4px 12px hsla(220, 15%, 10%, 0.08)',
        modal: '0 8px 24px hsla(220, 15%, 10%, 0.12)',
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '16px',
      },
      spacing: {
        sm: '8px',
        md: '12px',
        lg: '20px',
        xl: '24px',
      },
    },
  },
  plugins: [],
}