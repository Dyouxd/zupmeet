/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0052CC',
        secondary: '#172B4D',
        danger: '#DE350B',
        // Paleta Dyona (roxo + verde neon da logo)
        dyona: {
          purple: '#7B61FF',
          purpleDark: '#5A3FD6',
          green: '#00FF88',
          greenDark: '#00CC6A',
          dark: '#1A1A2E',
          darker: '#0F0F1E',
        },
        wash: '#F7F3EC',
        sky: '#BFD7EA',
        sage: '#C1D0B4',
        rose: '#E8C4C4',
        ink: '#3A3A3A',
        gold: '#C9A227',
        cream: '#F5E6D3',
      },
      fontFamily: {
        display: ['var(--font-cinzel)', 'serif'],
        body: ['var(--font-lora)', 'serif'],
      },
    },
  },
  plugins: [],
};