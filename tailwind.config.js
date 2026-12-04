
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],

  presets: [require("nativewind/preset")],

  theme: {
    extend: {
      colors: {
        dark: "#0F172A",
        surface: "#1E293B",
        surfaceLight: "#334155",
        primary: "#6366F1",
        income: "#22C55E",
        expense: "#EF4444",
        muted: "#94A3B8",
      },
    },
  },

  plugins: [],
};
