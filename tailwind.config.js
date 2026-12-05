/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#090d16',
          panel: '#0f1624',
          panelAlt: '#141d2f',
          border: '#1e2c45',
          cyan: '#00f5d4',
          amber: '#ffb703',
          coral: '#ff4d6d',
          text: '#e6f1ff',
          muted: '#7f93b0',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        math: ['"JetBrains Mono"', 'monospace'],
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        cyanGlow: '0 0 18px rgba(0, 245, 212, 0.25)',
        amberGlow: '0 0 18px rgba(255, 183, 3, 0.25)',
        coralGlow: '0 0 18px rgba(255, 77, 109, 0.28)',
      },
    },
  },
  plugins: [],
};
