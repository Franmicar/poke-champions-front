/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        indigo: {
          50: '#f5f7ff',
          100: '#ebf0fe',
          200: '#dce5fd',
          300: '#c2d1fb',
          400: '#9db4f7',
          500: '#758ef2',
          600: '#4f70e9',
          700: '#3c58d4',
          800: '#3549ad',
          900: '#2f3f8a',
          950: '#1c2452',
        },
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      }
    },
  },
  plugins: [],
}
