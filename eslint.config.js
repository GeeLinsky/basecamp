import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import pluginQuery from "@tanstack/eslint-plugin-query"
import tseslint from "typescript-eslint"

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      "@tanstack/query": pluginQuery,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      ...pluginQuery.configs["flat/recommended"][0].rules,
    },
  },
  // shadcn/ui files export variant helpers next to components, and the context files export their hook next to
  // the provider. That is intentional, so the dev-only fast-refresh rule is off for them.
  {
    files: ["src/components/ui/**", "src/context/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },
)
