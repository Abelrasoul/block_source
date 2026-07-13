/** @type {import('tailwindcss').Config} */
import Colors from './src/themes/colors';

module.exports = {
  content: [
    './src/components/**/*.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
    './src/screens/**/*.{js,jsx,ts,tsx}',
    './src/comman/**/*.{js,jsx,ts,tsx}'
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: Colors,
    },
  },
  plugins: [],
};