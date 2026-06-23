/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1E56A0',
        navy: '#0D2B55',
        surface: '#F7FAFD',
        'brand-border': '#E7EEF6',
        body: '#46566A',
        muted: '#9AA7B5',
        success: '#2E9E5B',
        error: '#D2453B',
      },
      fontFamily: {
        sans: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #1E56A0 0%, #0D2B55 100%)',
        'brand-gradient-150': 'linear-gradient(150deg, #1E56A0 0%, #0D2B55 100%)',
      },
      boxShadow: {
        card: '0 1px 2px rgba(13, 43, 85, 0.04), 0 4px 16px rgba(13, 43, 85, 0.06)',
        'card-hover': '0 4px 8px rgba(13, 43, 85, 0.06), 0 12px 28px rgba(13, 43, 85, 0.12)',
        modal: '0 24px 64px rgba(13, 43, 85, 0.28)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.8)', opacity: '0.7' },
          '80%, 100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        'check-pop': {
          '0%': { transform: 'scale(0)' },
          '60%': { transform: 'scale(1.15)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
        'slide-in': 'slide-in 0.25s ease-out',
        'pulse-ring': 'pulse-ring 1.6s cubic-bezier(0.22, 1, 0.36, 1) infinite',
        'check-pop': 'check-pop 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
