/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // The app only shows small local images, so it does not need the
    // /_next/image endpoint. This switches it off.
    unoptimized: true,
  },
  headers: async () => [
    {
      // Browsers must always get the newest version of this file
      source: '/sw.js',
      headers: [
        { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
      ],
    },
  ],
};

export default nextConfig;
