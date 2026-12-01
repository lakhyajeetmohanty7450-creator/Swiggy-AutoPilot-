/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        savor: {
          bg: '#fbfaf7',
          card: '#ffffff',
          primary: '#ee5b35',
          primaryHover: '#dc4c27',
          fg: '#262622',
          muted: '#898982',
          border: '#eceae3',
          activeBg: '#fff1ed',
          activeFg: '#e65330',
          aiBg: '#eef4e9',
          aiFg: '#46643d',
        },
      },
      borderRadius: {
        savor: '13px',
      },
    },
  },
  plugins: [],
};
