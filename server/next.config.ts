import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
};
// eslint-disable-next-line import/no-default-export
export default nextConfig;
