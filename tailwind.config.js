/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts,scss}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        accent: 'var(--color-accent)',
        secondary: 'var(--color-secondary)',
        success: 'var(--color-success)',
        danger: 'var(--color-danger)',
        warning: 'var(--color-warning)',
        muted: 'var(--color-muted)',
        surface: 'var(--surface)',
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 20px 40px -10px rgba(15,23,42,0.08)',
      },
      borderRadius: {
        card: '0.75rem',
        pill: '9999px',
      },
    },
  },
  plugins: [],
};
