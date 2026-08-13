import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        app: {
          bg: '#F8FAFC',
          surface: '#FFFFFF',
        },
        sidebar: {
          DEFAULT: '#1E2233',
          capsule: '#282D42',
          hover: '#363B54',
        },
        brand: {
          pink: '#F6A8C6',
        },
        category: {
          consulta: { bg: '#FBD9E6', text: '#C2477B', dot: '#F472B6' },
          retorno: { bg: '#D2F2E7', text: '#12806A', dot: '#34D399' },
          procedimento: { bg: '#FCEACB', text: '#B4790A', dot: '#F5B94D' },
          avaliacao: { bg: '#E8E1F9', text: '#6D4FC4', dot: '#A78BFA' },
          bloqueio: { bg: '#E9E9EC', text: '#5B5F6B', dot: '#9CA3AF' },
          lembrete: { bg: '#D9F0F7', text: '#147C93', dot: '#38BDF8' },
        },
        timeline: '#1E2233',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2.5rem',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
