import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import globals from "globals";

export default defineConfig([
  ...nextVitals,
  {
    // The Express API is a separate Node app.
    files: ["server/**/*.js"],
    languageOptions: { globals: globals.node },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "server/node_modules/**"]),
]);
