/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#DC143C",
        secondary: "#1E3A5F",
        "primary-hover": "#b91030",
      },
    },
  },
  plugins: [],
};
