import forms from '@tailwindcss/forms';
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1f6feb',
          dark: '#0b3d91',
          light: '#60a5fa'
        },
        background: '#0b132b',
        surface: '#112240',
        accent: '#64ffda',
        danger: '#ef4444'
      },
      boxShadow: {
        'floating-tile': '0px 20px 45px -20px rgba(15, 23, 42, 0.65)'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        numeric: ['Tabular-Nums', 'Inter', 'system-ui']
      }
    }
  },
  plugins: [forms]
};

export default config;
