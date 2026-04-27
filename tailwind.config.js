/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        ubuntu: ['Ubuntu', 'sans-serif'],
      },
      colors: {
        base: {
          50: '#f4f7ff',
          100: '#e6ecff',
          900: '#0f1221',
        },
      },
      boxShadow: {
        soft: '0 10px 30px rgba(0, 0, 0, 0.14)',
      },
    },
  },
  plugins: [],
}

