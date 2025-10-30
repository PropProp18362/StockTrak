import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import { fontFamily } from "tailwindcss/defaultTheme";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--color-background) / <alpha-value>)",
        foreground: "hsl(var(--color-foreground) / <alpha-value>)",
        primary: "hsl(var(--color-primary) / <alpha-value>)",
        "primary-foreground": "hsl(var(--color-primary-foreground) / <alpha-value>)",
        muted: "hsl(var(--color-muted) / <alpha-value>)",
        "muted-foreground": "hsl(var(--color-muted-foreground) / <alpha-value>)",
        accent: "hsl(var(--color-accent) / <alpha-value>)",
        "accent-foreground": "hsl(var(--color-accent-foreground) / <alpha-value>)",
        border: "hsl(var(--color-border) / <alpha-value>)",
        input: "hsl(var(--color-input) / <alpha-value>)",
        ring: "hsl(var(--color-ring) / <alpha-value>)",
        destructive: "hsl(var(--color-destructive) / <alpha-value>)",
        "destructive-foreground": "hsl(var(--color-destructive-foreground) / <alpha-value>)"
      },
      borderRadius: {
        xl: "var(--radius-xl)",
        lg: "var(--radius-lg)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)"
      },
      boxShadow: {
        glow: "0 0 40px -10px hsl(var(--color-primary) / 0.5)",
        glass: "0 16px 48px -24px rgba(15, 23, 42, 0.35)"
      },
      fontFamily: {
        sans: ["var(--font-sans)", ...fontFamily.sans]
      },
      backdropBlur: {
        glass: "20px"
      },
      backgroundImage: {
        glass: "linear-gradient(135deg, hsl(var(--color-surface-glass-start) / 0.85), hsl(var(--color-surface-glass-end) / 0.85))",
        "radial-spotlight": "radial-gradient(circle at top, hsl(var(--color-primary) / 0.25), transparent 60%)"
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        },
        "pulse-glow": {
          "0%, 100%": {
            boxShadow: "0 0 0 0 hsl(var(--color-primary) / 0.4)"
          },
          "50%": {
            boxShadow: "0 0 0 16px hsl(var(--color-primary) / 0)"
          }
        },
        shimmer: {
          "0%": {
            transform: "translateX(-100%)"
          },
          "100%": {
            transform: "translateX(100%)"
          }
        }
      },
      animation: {
        "fade-in": "fade-in 400ms ease-out both",
        "pulse-glow": "pulse-glow 2400ms ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite"
      }
    }
  },
  plugins: [
    plugin(({ addBase, addUtilities }) => {
      addBase({
        ":root": {
          fontFeatureSettings: "\"ss02\" on, \"ss03\" on"
        }
      });

      addUtilities({
        ".glass-surface": {
          backdropFilter: "blur(24px)",
          backgroundImage:
            "linear-gradient(135deg, hsl(var(--color-surface-glass-start) / 0.82), hsl(var(--color-surface-glass-end) / 0.68))",
          border: "1px solid hsl(var(--color-border) / 0.55)"
        }
      });
    })
  ]
};

export default config;
