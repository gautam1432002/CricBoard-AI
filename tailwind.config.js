/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cricket: {
          bg: '#080c14',
          surface: '#0d1422',
          border: '#1a2540',
          muted: '#3a4a6b',
        },
        meme: {
          DEFAULT: '#a855f7',
          dark: '#7c3aed',
          light: '#d8b4fe',
          glow: 'rgba(168,85,247,0.3)',
        },
        prediction: {
          DEFAULT: '#3b82f6',
          dark: '#1d4ed8',
          light: '#93c5fd',
          glow: 'rgba(59,130,246,0.3)',
        },
        stats: {
          DEFAULT: '#22c55e',
          dark: '#15803d',
          light: '#86efac',
          glow: 'rgba(34,197,94,0.3)',
        },
        hype: {
          DEFAULT: '#f97316',
          dark: '#c2410c',
          light: '#fdba74',
          glow: 'rgba(249,115,22,0.3)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-in': 'slideIn 0.4s ease-out',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(168,85,247,0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(168,85,247,0.6)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
