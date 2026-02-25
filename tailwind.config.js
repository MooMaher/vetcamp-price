/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        vet: {
          primary: "#1797A6", // VetCamp teal
          dark: "#0E5C66",
          bg: "#F2F7F8",
          ink: "#0B2E33",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "Segoe UI",
          "Roboto",
          "Arial",
          "Cairo",
          "Tajawal",
          "Noto Sans Arabic",
          "Noto Sans",
          "sans-serif",
        ],
      },
      keyframes: {
        floaty: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        floaty: "floaty 7s ease-in-out infinite",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(11,46,51,0.08)",
      },
    },
  },
  plugins: [],
};
