export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#F5F0E7",
        "ivory-dark": "#EBE3D5",
        "ivory-light": "#FAF8F4",
        charcoal: "#171717",
        "charcoal-muted": "#4A4845",
        "charcoal-light": "#73706B",
        champagne: "#C5AE85",
        "champagne-dark": "#A89167",
        "champagne-light": "#DFD2B8",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
