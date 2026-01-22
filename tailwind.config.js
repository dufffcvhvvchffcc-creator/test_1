/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f5f7ff",
          100: "#e4e9ff",
          200: "#c6d1ff",
          300: "#9fb1ff",
          400: "#768eff",
          500: "#4f6dff",
          600: "#3952e6",
          700: "#2d40b8",
          800: "#22308a",
          900: "#19235c"
        }
      },
      boxShadow: {
        card: "0 10px 30px rgba(15, 23, 42, 0.08)"
      }
    }
  },
  plugins: []
};
