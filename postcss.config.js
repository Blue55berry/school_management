/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#3b82f6',
        'primary-dark': '#2563eb',
        'secondary': '#64748b',
        'success': '#22c55e',
        'danger': '#ef4444',
        'warning': '#f59e0b',
      },
    },
  },
  plugins: [],
}
