/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#155EEF',
        primaryDark: '#0E3FB0',
        secondary: '#6941C6',
        navy: '#0B1437',
        success: '#12B76A',
        slate: '#667085',
        slateLight: '#98A2B3',
        soft: '#F7F9FC',
        alt: '#EEF2FF',
        line: '#E4E7EC',
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
