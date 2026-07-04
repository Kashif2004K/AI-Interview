export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#071023",
        surface: "#0C1622",
        surface2: "#0F1A27",
        border: "#18212B",
        muted: "#9AA3B2",
        mint: "#5EEAD4",
        gold: "#F5C76C",
        good: "#34D399",
        warn: "#F59E0B",
        bad: "#F87171",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
