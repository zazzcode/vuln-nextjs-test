/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // Next 16's `next dev` writes an AGENTS.md instruction block for coding
  // agents and an upgrade block; keep both out of this repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Keep PGlite's WASM and DOMPurify's jsdom loading from their installed Node
  // packages instead of being bundled (was a server webpack external on 13).
  serverExternalPackages: ['@electric-sql/pglite', 'isomorphic-dompurify'],
};
