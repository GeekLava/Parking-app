import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#d9eaff',
          500: '#2c7be5',
          600: '#1f63c4',
          700: '#1a52a3',
          900: '#0f3470',
        },
        ink: {
          900: '#0b1220',
          700: '#1f2937',
          500: '#4b5563',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Inter', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
