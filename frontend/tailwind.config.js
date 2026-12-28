/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#0c831f",
          greenText: "#318616",
          yellow: "#f8cb46",
          ink: "#1f1f1f",
          mute: "#666666",
          line: "#e8e8e8",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "2px 2px 8px rgba(0, 0, 0, 0.04)",
      },
    },
  },
  plugins: [],
};
