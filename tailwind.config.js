/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        crtic: {
          red:    '#C8102E',
          black:  '#0D0D0D',
          dark:   '#1A1A1A',
          gray:   '#2D2D2D',
          mid:    '#666666',
          light:  '#F5F5F5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
