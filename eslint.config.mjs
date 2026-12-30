import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default [
  ...nextVitals,
  ...nextTs,
  { ignores: [".next/**", "node_modules/**", "public/**", "next-env.d.ts"] },
  {
    rules: {
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-explicit-any": "off",
      "react/no-unescaped-entities": "off",
      "@next/next/no-img-element": "warn",
      "react-hooks/exhaustive-deps": "warn",
      // React Compiler rules, new with Next 16: shown as warnings until the components are reviewed for them
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/static-components": "warn",
      "react-hooks/use-memo": "warn",
    },
  },
  {
    // Library components ship to any React app, not only Next: they link with plain <a>
    files: ["components/lambda/**"],
    rules: { "@next/next/no-html-link-for-pages": "off" },
  },
  {
    // The catalog data has a helper named use(), which is not React's use hook
    files: ["lib/library/data*.ts"],
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
];
