/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'pt-green': '#A8E6CE',
        'pt-pale': '#DCEDC1',
        'pt-coral': '#FFABAB',
        'pt-dark': '#333333',
      },
    },
  },
  plugins: [],
};
