/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#163E48',
          light: '#235e6c',
          dark: '#0c272e',
          100: '#eef6f7',
          200: '#d5ebeef',
          300: '#abd4dd',
          400: '#75b3c2',
          500: '#163E48',
        },
        accent: {
          DEFAULT: '#F59E0B',
          light: '#fbbf24',
          dark: '#d97706',
        },
        background: {
          light: '#F8FAFC',
          dark: '#0f172a',
          cardLight: '#ffffff',
          cardDark: '#1e293b',
        }
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 4px 30px rgba(0, 0, 0, 0.03)',
        'premium-hover': '0 10px 40px rgba(0, 0, 0, 0.06)',
        glass: '0 8px 32px 0 rgba(22, 62, 72, 0.08)',
      }
    },
  },
  plugins: [],
}
