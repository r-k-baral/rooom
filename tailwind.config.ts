import type { Config } from 'tailwindcss';

const config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      // The values of each theme are in app/themes.css
      colors: {
        surface: 'rgb(var(--surface) / <alpha-value>)',
        field: 'rgb(var(--field) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        faint: 'rgb(var(--faint) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        'primary-hover': 'rgb(var(--primary-hover) / <alpha-value>)',
        'on-primary': 'rgb(var(--on-primary) / <alpha-value>)',
        soft: 'rgb(var(--soft) / <alpha-value>)',
        'soft-hover': 'rgb(var(--soft-hover) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        'on-accent': 'rgb(var(--on-accent) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        'on-wall': 'rgb(var(--on-wall) / <alpha-value>)',
        cta: 'rgb(var(--cta) / <alpha-value>)',
        'on-cta': 'rgb(var(--on-cta) / <alpha-value>)',
        bar: 'rgb(var(--bar) / <alpha-value>)',
        'bar-side': 'rgb(var(--bar-side) / <alpha-value>)',
        'on-bar': 'rgb(var(--on-bar) / <alpha-value>)',
        'bar-active': 'rgb(var(--bar-active) / <alpha-value>)',
        'on-bar-active': 'rgb(var(--on-bar-active) / <alpha-value>)',
        'bar-line': 'rgb(var(--bar-line) / <alpha-value>)',
        focus: 'rgb(var(--focus) / <alpha-value>)',
        panel: 'rgb(var(--panel) / <alpha-value>)',
        pale: 'rgb(var(--pale) / <alpha-value>)',
        'on-pale': 'rgb(var(--on-pale) / <alpha-value>)',
        night: 'rgb(var(--night) / <alpha-value>)',
        'call-bar': 'rgb(var(--call-bar) / <alpha-value>)',
        tile: 'rgb(var(--tile) / <alpha-value>)',
        'tile-hover': 'rgb(var(--tile-hover) / <alpha-value>)',
        // Leaving a call and deleting are red in every theme
        alert: '#B3202F',
        'alert-hover': '#C6283A',
      },
      fontFamily: {
        sans: ['var(--font-commissioner)', 'Arial', 'sans-serif'],
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;

export default config;
