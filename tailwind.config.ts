import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.25rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        heading: ["var(--font-heading)", "var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-jakarta)", "sans-serif"],
      },
      colors: {
        // Token warna khusus KosTrack (sinkron dengan CSS variables)
        kt: {
          primary: "var(--kt-primary)",
          "primary-dark": "var(--kt-primary-dark)",
          "primary-light": "var(--kt-primary-light)",
          accent: "var(--kt-accent)",
          "accent-light": "var(--kt-accent-light)",
          cream: "var(--kt-bg-cream)",
          surface: "var(--kt-surface)",
          "text-primary": "var(--kt-text-primary)",
          "text-secondary": "var(--kt-text-secondary)",
          success: "var(--kt-success)",
          warning: "var(--kt-warning)",
          danger: "var(--kt-danger)",
        },
        // Token standar shadcn/ui
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 4px)",
        sm: "calc(var(--radius) - 8px)",
        card: "1.5rem", // 24px
        "card-lg": "2rem", // 32px
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(15, 76, 74, 0.08), 0 4px 12px -4px rgba(15, 76, 74, 0.04)",
        "soft-lg": "0 20px 50px -15px rgba(15, 76, 74, 0.14), 0 8px 20px -6px rgba(15, 76, 74, 0.06)",
        glow: "0 0 40px -10px rgba(242, 140, 75, 0.35)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
