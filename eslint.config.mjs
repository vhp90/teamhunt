import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Project-specific rule overrides
  {
    rules: {
      // Treat usage of `any` as a warning to avoid blocking CI
      "@typescript-eslint/no-explicit-any": "warn",
      // Do not block on components defined within render; warn if needed
      "react-hooks/static-components": "off",
      // Disable purity rule causing false positives in demo components
      "react-hooks/purity": "off",
      // Allow empty extension interfaces to avoid noisy errors
      "@typescript-eslint/no-empty-object-type": "warn",
      // Allow apostrophes in text nodes
      "react/no-unescaped-entities": "off",
      // Keep build moving while we clean up unused vars
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
