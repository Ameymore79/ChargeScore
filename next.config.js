/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    config.externals.push({
      'utf-8-validate': 'utf-8-validate',
      bufferutil: 'bufferutil',
    })
    return config
  },
}

module.exports = nextConfig
