import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primaire: '#0f766e',
        accent: '#d97706',
        surface: '#f8fafc',
        texte: '#0f172a',
      },
      boxShadow: {
        erp: '0 24px 48px -24px rgba(15, 23, 42, 0.3)',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui'],
      },
    },
  },
  plugins: [],
};

export default config;
