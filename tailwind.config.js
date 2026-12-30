/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAF7F2',
        'paper-sheet': '#FCF9F4',
        surface: '#FFFFFF',
        ink: '#2C2925',
        'ink-deep': '#181613',
        taupe: '#7A736A',
        'taupe-light': '#9E968C',
        border: '#E6DFD5',
        'border-deep': '#D5CBBF',
        'cream-hover': '#F2ECE3',
        crimson: '#9E2A2B',
        'crimson-deep': '#6F1A1B',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Lora"', 'Georgia', 'serif'],
      },
      boxShadow: {
        'tactile-sm': '0 2px 0 #DDD4C7',
        'tactile': '0 3px 0 #DDD4C7',
        'tactile-lg': '0 4px 0 #D2C7B8',
        'tactile-ink': '0 3px 0 #141210',
        'tactile-fab': '0 5px 0 #141210, 0 12px 24px -6px rgba(44, 41, 37, 0.28)',
        'tactile-danger': '0 3px 0 #6F1A1B',
        'sheet': '0 -12px 40px -12px rgba(44, 41, 37, 0.18)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'drawer-in': {
          from: { opacity: '0', transform: 'translateY(-6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 180ms ease-out',
        'slide-up': 'slide-up 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        'scale-in': 'scale-in 180ms cubic-bezier(0.22, 1, 0.36, 1)',
        'drawer-in': 'drawer-in 180ms cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
