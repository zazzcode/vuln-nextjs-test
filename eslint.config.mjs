// Flat config for ESLint 9/10 (eslint-config-next 16 ships a flat config and
// drops the legacy .eslintrc format). core-web-vitals is Next's recommended set.
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

// eslint-config-next 16's flat config scopes its rule blocks to
// js/jsx/mjs/ts/tsx, which omits .cjs. The lab's lib/*.cjs modules were linted
// under the old `--ext .cjs`, so re-apply the same rule blocks to .cjs to keep
// that coverage.
const cjsBlocks = nextCoreWebVitals
  .filter((c) => c.plugins || c.rules)
  .map((c) => ({ ...c, files: ['**/*.cjs'] }));

export default [
  { ignores: ['.next/**', 'targets/react2shell/.next/**', '.zazzles/**', '.agents/**'] },
  ...nextCoreWebVitals,
  ...cjsBlocks,
  {
    rules: {
      'react/no-unescaped-entities': 'off',
      '@next/next/no-html-link-for-pages': 'off',
      // The lab intentionally uses eval (JS-001) and setState inside effects
      // on its demo pages; these are new eslint-config-next 16 / react-hooks
      // rules, not security findings, so keep them off as the old config did.
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/unsupported-syntax': 'off',
    },
  },
];
