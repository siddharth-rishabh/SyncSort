/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#161F2B',
          light: '#2A3A4D',
        },
        paper: '#F7F4EC',
        'paper-dim': '#EFEAE0',
        stamp: {
          red: '#C1432F',
          amber: '#D98E2B',
          sage: '#4F7A5C',
          blue: '#2F5DA6',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        stamp: '0 1px 0 rgba(22,31,43,0.05), 0 10px 28px -10px rgba(22,31,43,0.20)',
        card: '0 1px 2px rgba(22,31,43,0.04), 0 1px 0 rgba(22,31,43,0.06)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(4px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.25s ease-out',
      },
    },
  },
  plugins: [],
}
