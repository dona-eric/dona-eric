/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Product covers come from the Chariow store CDN.
    remotePatterns: [{ protocol: "https", hostname: "images.chariowcdn.com" }],
  },
  async redirects() {
    return [
      // Old CV links keep working.
      { source: "/cv", destination: "/cv_dona_eric.pdf", permanent: false },
    ];
  },
};

export default nextConfig;
