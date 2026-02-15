module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        mint: {
          DEFAULT: '#00C48C',
          50: '#f2fbf7',
          100: '#e6f8ef',
          200: '#bff0d9',
          300: '#99e7c3',
          400: '#4fd79a',
          500: '#00C48C',
          600: '#00a36e',
          700: '#007a4f',
          800: '#005332',
          900: '#002816'
        }
      },
      container: {
        center: true,
        padding: '1rem'
      }
    },
  },
  plugins: [],
}
