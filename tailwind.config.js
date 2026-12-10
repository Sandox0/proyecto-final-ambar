/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'serif-classic': ['"Old Standard TT"', 'Georgia', 'serif'],
        serif: ['"Old Standard TT"', 'Georgia', 'serif'],
        sans: ['"Golos Text"', 'system-ui', 'sans-serif'],
        golos: ['"Golos Text"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
