/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ivory: '#FAF7F2',
        beige: '#EDE3D6',
        cream: '#FFFDF9',
        gold: '#C6A46A',
        brown: '#80634D',
        sage: '#A8AD91',
      },
    },
  },
  plugins: [],
};
