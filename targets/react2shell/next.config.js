module.exports = {
  reactStrictMode: true,
  // The workspace's hoisted tooling shadows @babel/core for next's embedded
  // lint pass. Lint this package with the root `pnpm lint` instead.
  // Use caution if you add dependencies here.
  eslint: { ignoreDuringBuilds: true },
};
