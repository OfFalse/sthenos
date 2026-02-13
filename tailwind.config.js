/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: '#10deae', // Consistency Teal
        danger: '#F44336', // Danger Red
        'surface-dark': '#1E1E1E',
        'surface-light': '#F5F5F5',
        'background-dark': '#121212',
        'background-light': '#FFFFFF',
      }
    },
  },
  plugins: [],
}
