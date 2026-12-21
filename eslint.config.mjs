import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Bilinen borçlar: any tipler ve React Compiler odaklı katı kurallar uyarı seviyesinde izleniyor.
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/static-components": "warn",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "node_modules/**",
    ".opencode/**",
    "test-results/**",
    "playwright-report/**",
    "yedekler/**",
    "yedek-tasarim-oncesi-2026-12-13/**",
    "admin-apk/**",
  ]),
]);

export default eslintConfig;
