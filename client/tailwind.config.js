/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0b0f17",
        panel: "#131927",
        border: "#1f2937",
        accent: "#7c8cff",
      },
    },
  },
  plugins: [],
};
