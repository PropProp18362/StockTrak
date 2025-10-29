module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: "module"
  },
  plugins: ["@typescript-eslint"],
  extends: ["eslint:recommended", "plugin:@typescript-eslint/recommended", "prettier"],
  env: {
    node: true,
    es6: true
  },
  ignorePatterns: ["node_modules", "dist", ".turbo", ".next", "coverage", "*.js"],
  overrides: [
    {
      files: ["apps/web/**/*.{ts,tsx}", "packages/ui/**/*.{ts,tsx}"],
      env: {
        browser: true,
        es2021: true
      },
      extends: ["plugin:@typescript-eslint/recommended", "next/core-web-vitals", "prettier"],
      parserOptions: {
        ecmaFeatures: {
          jsx: true
        }
      }
    },
    {
      files: ["apps/api/**/*.ts", "packages/config/**/*.ts"],
      env: {
        node: true
      }
    }
  ]
};
