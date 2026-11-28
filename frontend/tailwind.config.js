/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aqi: {
          good: '#059669',        // 0-50 Emerald
          moderate: '#d97706',    // 51-100 Amber
          sensitive: '#ea580c',   // 101-150 Orange
          unhealthy: '#dc2626',   // 151-200 Red
          veryUnhealthy: '#7c3aed', // 201-300 Purple
          hazardous: '#881337',   // 301+ Maroon
        },
      },
    },
  },
  plugins: [],
}
