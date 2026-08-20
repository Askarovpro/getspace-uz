import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#062D60",
          light: "#0A4A8F",
          medium: "#1565C0",
          dark: "#0D1B2A",
        },
        gold: {
          DEFAULT: "#C9A96E",
        },
        surface: {
          DEFAULT: "#F7F7F5",
          card: "#FAFAF8",
          light: "#F3F3F1",
          input: "#FCFCFB",
          hover: "#EFF3FA",
          map: "#EDF0F5",
        },
        line: {
          DEFAULT: "#ECEEF2",
          dark: "#E8ECF0",
          light: "#E0E4EA",
          muted: "#CBD2DC",
          grid: "#F0F2F5",
        },
        txt: {
          primary: "#0D1B2A",
          secondary: "#1A2B45",
          muted: "#3D4F66",
          light: "#5A6B7F",
          lighter: "#6B7C93",
          placeholder: "#8896A6",
          disabled: "#A8B3C0",
          faint: "#B0B8C4",
        },
        success: {
          DEFAULT: "#27AE60",
          dark: "#1B7A4A",
          bg: "#EAF5EF",
        },
        danger: {
          DEFAULT: "#E74C3C",
        },
      },
      fontFamily: {
        outfit: ["var(--font-outfit)", "sans-serif"],
        jakarta: ["var(--font-jakarta)", "sans-serif"],
      },
      /*
       * ─── TYPE SCALE ───────────────────────────
       *
       *  Font pairing (both sans-serif, no serifs):
       *    • Outfit       → headings, brand, prices, navigation
       *    • Plus Jakarta Sans → body, labels, metadata, forms
       *
       *  Scale: readable baseline with clear hierarchy
       */
      fontSize: {
        display: ["2.75rem", { lineHeight: "1.12", letterSpacing: "-0.03em", fontWeight: "800" }],
        h1: ["2.25rem", { lineHeight: "1.15", letterSpacing: "-0.025em", fontWeight: "800" }],
        h2: ["1.75rem", { lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: "700" }],
        h3: ["1.375rem", { lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: "700" }],
        h4: ["1.125rem", { lineHeight: "1.35", fontWeight: "600" }],
        body: ["1rem", { lineHeight: "1.65", fontWeight: "450" }],
        "body-sm": ["0.9375rem", { lineHeight: "1.6", fontWeight: "450" }],
        caption: ["0.875rem", { lineHeight: "1.5", fontWeight: "500" }],
        label: ["0.8125rem", { lineHeight: "1.4", letterSpacing: "0.04em", fontWeight: "600" }],
        micro: ["0.75rem", { lineHeight: "1.3", fontWeight: "600" }],
        "price-lg": ["1.875rem", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "800" }],
        "price-md": ["1.375rem", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "800" }],
        "price-sm": ["0.8125rem", { lineHeight: "1.3", fontWeight: "700" }],
        "stat-value": ["1.25rem", { lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: "800" }],
        "stat-label": ["0.75rem", { lineHeight: "1.3", letterSpacing: "0.05em", fontWeight: "600" }],
        "rating-hero": ["2.25rem", { lineHeight: "1.1", fontWeight: "800" }],
        "rating-md": ["0.875rem", { lineHeight: "1", fontWeight: "700" }],
      },
      /*
       * ─── SPACING TOKENS ───────────────────────
       * Consolidates arbitrary values used across components
       */
      spacing: {
        "4.5": "1.125rem",   // 18px — card padding, section gaps
        "5.5": "1.375rem",   // 22px — content gaps, tab padding
        "18": "4.5rem",      // 72px
      },
      /*
       * ─── BORDER RADIUS TOKENS ─────────────────
       * Consolidates arbitrary rounded-[Xpx] values
       */
      borderRadius: {
        "sm-plus": "7px",    // chips, tags, small badges
        "md-plus": "9px",    // buttons, nav items, inputs
        "lg-plus": "11px",   // filter buttons, input fields
        "xl-plus": "14px",   // stat cards, review cards
        "2xl-plus": "18px",  // venue cards, form containers
        "3xl": "20px",       // hero gallery
      },
      /*
       * ─── SHADOW TOKENS ────────────────────────
       */
      boxShadow: {
        card: "0 1px 3px rgba(6,45,96,0.04), 0 0 0 1px rgba(6,45,96,0.04)",
        "card-hover": "0 20px 48px rgba(6,45,96,0.10), 0 0 0 1px rgba(6,45,96,0.06)",
        float: "0 4px 20px rgba(6,45,96,0.07), 0 0 0 1px rgba(6,45,96,0.04)",
        marker: "0 3px 12px rgba(6,45,96,0.18)",
        "marker-hover": "0 8px 24px rgba(6,45,96,0.28)",
        tooltip: "0 10px 36px rgba(0,0,0,0.13)",
        "focus-navy": "0 0 0 3px rgba(6,45,96,0.08)",
      },
      maxWidth: {
        container: "1280px",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideInLeft: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" },
        },
        popUp: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-12deg)" },
          "75%": { transform: "rotate(12deg)" },
        },
      },
      animation: {
        fadeIn: "fadeIn 300ms cubic-bezier(0.4, 0, 0.2, 1) forwards",
        slideInLeft: "slideInLeft 0.25s ease forwards",
        popUp: "popUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
      },
    },
  },
  plugins: [],
};

export default config;
