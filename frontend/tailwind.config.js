/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        nba: {
          orange: "#F57224",
          blue: "#1D428A",
          red: "#C8102E",
        },
      },
    },
  },
  plugins: [],
};
