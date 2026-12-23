module.exports = {
  reactStrictMode: true,
  // Next 16's `next dev` writes an AGENTS.md instruction block for coding
  // agents and an upgrade block; keep both out of this repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Lint this package with the root `pnpm lint`; its own lint pass is off.
  eslint: { ignoreDuringBuilds: true },
};
