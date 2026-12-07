/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#F8F6F1',
          paper: '#FDFCF9',
          stone: '#EFECE4',
          border: '#E2DDD2',
          sand: '#D8CFC0',
        },
        forest: {
          DEFAULT: '#162A22',
          deep: '#0E1C16',
          muted: '#244035',
          sage: '#4A6358',
        },
        charcoal: {
          DEFAULT: '#1B1E1D',
          muted: '#525754',
          subtle: '#737874',
        },
        clay: {
          DEFAULT: '#9E6B4B',
          dark: '#825438',
          light: '#F3EAE2',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 12px 36px -12px rgba(22, 42, 34, 0.08)',
        elevated: '0 20px 48px -16px rgba(14, 28, 22, 0.14)',
      },
      maxWidth: {
        '8xl': '86rem',
      },
    },
  },
  plugins: [],
};
