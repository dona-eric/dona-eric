import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import globals from "globals";

export default defineConfig([
  ...nextVitals,
  {
    // The Express API is a separate Node app.
    files: ["server/**/*.js", "scripts/**/*.mjs"],
    languageOptions: { globals: globals.node },
  },
  {
    // Catches a translation helper (t, tx, msg) used without being imported or destructured.
    files: ["src/**/*.js"],
    rules: { "no-undef": "error" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "server/node_modules/**"]),
]);
