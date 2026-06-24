import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      colors: {
        accent: 'var(--accent)',
        surface: '#FFFFFF',
        background: '#F3F4F6',
        border: '#E5E7EB',
        text: {
          primary: '#111827',
          secondary: '#6B7280',
          muted: '#9CA3AF',
        },
        status: {
          pending:   '#94A3B8',
          confirmed: '#3B82F6',
          preparing: '#F59E0B',
          ready:     '#10B981',
          served:    '#06B6D4',
          paid:      '#1E293B',
          cancelled: '#EF4444',
        },
      },
      borderRadius: {
        card: '16px',
        badge: '9999px',
        btn: '8px',
      },
      boxShadow: {
        card:     '0 1px 3px rgba(0,0,0,0.08)',
        'card-md': '0 4px 6px rgba(0,0,0,0.07)',
      },
      animation: {
        'fade-in':    'fadeIn 0.3s ease-out both',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(59,130,246,0.4)' },
          '50%':      { boxShadow: '0 0 0 8px rgba(59,130,246,0)' },
        },
        'pulse-ring': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%':      { transform: 'scale(1.15)', opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
}
export default config
