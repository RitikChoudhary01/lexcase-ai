/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Deep navy-black base — darker and richer
        obsidian: {
          950: '#030609',
          900: '#060a0f',
          850: '#0a1119',
          800: '#0f1623',
          700: '#162030',
          600: '#1c2a3e',
        },
        // Premium teal-emerald brand palette
        brand: {
          50:  '#edfcf7',
          100: '#d0f9ec',
          200: '#a5f3d9',
          300: '#6ee7bf',
          400: '#34d39d',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
        // Gold accent
        gold: {
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        // Forest sidebar
        forest: {
          950: '#020d08',
          900: '#031710',
          850: '#052017',
          800: '#082b1f',
          700: '#0e4a37',
        },
        // Glass surfaces
        glass: {
          DEFAULT: 'rgba(255,255,255,0.03)',
          border: 'rgba(255,255,255,0.07)',
          hover:  'rgba(255,255,255,0.06)',
        },
        surface: {
          DEFAULT: '#060a0f',
          card:    '#0f1623',
          border:  '#1a2535',
          muted:   '#2d3f56',
        },
      },
      fontFamily: {
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
        mono: ["'JetBrains Mono'", 'Menlo', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':  'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'mesh-emerald':    'radial-gradient(at 40% 20%, hsla(162,100%,37%,0.14) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(189,100%,56%,0.07) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(162,100%,37%,0.09) 0px, transparent 50%)',
        'mesh-deep':       'radial-gradient(at 20% 10%, hsla(162,100%,37%,0.08) 0px, transparent 45%), radial-gradient(at 80% 90%, hsla(162,80%,30%,0.06) 0px, transparent 45%)',
      },
      boxShadow: {
        'glow-emerald': '0 0 24px rgba(16,185,129,0.3)',
        'glow-emerald-lg': '0 0 48px rgba(16,185,129,0.4)',
        'glow-gold':    '0 0 24px rgba(245,158,11,0.3)',
        'glow-purple':  '0 0 24px rgba(139,92,246,0.3)',
        'card':         '0 1px 3px rgba(0,0,0,0.5), 0 8px 24px rgba(0,0,0,0.35)',
        'card-hover':   '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(16,185,129,0.18)',
        'inset-glow':   'inset 0 1px 0 rgba(255,255,255,0.08)',
        'header':       '0 1px 0 rgba(255,255,255,0.04), 0 4px 32px rgba(0,0,0,0.5)',
      },
      animation: {
        'pulse-slow':    'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer':       'shimmer 2s infinite',
        'float':         'float 6s ease-in-out infinite',
        'glow':          'glow 2.5s ease-in-out infinite',
        'fade-in-up':    'fadeInUp 0.4s ease-out both',
        'fade-in':       'fadeIn 0.3s ease-out both',
        'slide-in-left': 'slideInLeft 0.35s ease-out both',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(16,185,129,0.2)' },
          '50%':      { boxShadow: '0 0 45px rgba(16,185,129,0.45)' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideInLeft: {
          from: { opacity: '0', transform: 'translateX(-16px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}
