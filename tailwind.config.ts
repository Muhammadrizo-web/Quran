import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#10B981',
          dark: '#059669',
          light: '#34D399',
        },
        sepia: {
          50: '#F4ECD8',
          100: '#E7DCC3',
          200: '#D6C6A5',
          300: '#C5B48D',
          800: '#5B4636',
          900: '#433429',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#0F172A',
          sepia: '#F4ECD8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        arabic: ['Amiri', 'serif'],
        uthmanic: ['UthmanicQuran', 'Amiri', 'serif'],
      },
      boxShadow: {
        premium: '0 20px 50px rgba(0, 0, 0, 0.05)',
        'premium-dark': '0 20px 50px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [
    function ({ addVariant }: any) {
      // custom variant so `sepia:` prefixes work like `dark:` does,
      // scoped to <html class="sepia">
      addVariant('sepia', '.sepia &');
    },
  ],
} satisfies Config;
