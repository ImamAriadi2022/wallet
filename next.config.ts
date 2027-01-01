import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  cacheOnFrontEndNav: false,
  aggressiveFrontEndNavCaching: false,
  reloadOnOnline: true,
  workboxOptions: {
    disableDevLogs: true,
    skipWaiting: true,
    clientsClaim: true,
  },
});

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
  },
  async rewrites() {
    return [
      // Finance domain path aliases (frontend calls /api/accounts → /api/finance/accounts)
      { source: '/api/accounts', destination: '/api/finance/accounts' },
      { source: '/api/accounts/:path*', destination: '/api/finance/accounts/:path*' },
      { source: '/api/transactions', destination: '/api/finance/transactions' },
      { source: '/api/transactions/:path*', destination: '/api/finance/transactions/:path*' },
      { source: '/api/holdings', destination: '/api/finance/holdings' },
      { source: '/api/holdings/:path*', destination: '/api/finance/holdings/:path*' },
      { source: '/api/debts', destination: '/api/finance/debts' },
      { source: '/api/debts/:path*', destination: '/api/finance/debts/:path*' },
      // Wishlist domain path aliases (frontend calls /api/wishlists → /api/wishlist)
      { source: '/api/wishlists', destination: '/api/wishlist' },
      { source: '/api/wishlists/:path*', destination: '/api/wishlist/:path*' },
    ];
  },
};

export default withPWA(nextConfig);
