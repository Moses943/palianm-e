/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        fmeas: {
          bg: '#0b1220',
          panel: '#111a2c',
          panel2: '#0f1729',
          border: '#1f2b45',
          gold: '#d4af37',
          goldLight: '#f0d878',
          complete: '#22c55e',
          incomplete: '#f59e0b',
          critical: '#ef4444',
        },
      },
    },
  },
  plugins: [],
};
