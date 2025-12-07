/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  images: {
    domains: ['localhost'],
  },
  experimental: {
    serverComponentsExternalPackages: ['chromadb', '@google/generative-ai'],
  },
  webpack: (config) => {
    config.ignoreWarnings = [
      { module: /node_modules\/chromadb/ }
    ];
    return config;
  },
}

module.exports = nextConfig

