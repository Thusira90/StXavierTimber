import type { NextConfig } from "next";

// On Vercel, preview and development deployments build with
// NODE_ENV === 'production' just like the real site, so they would otherwise be
// crawlable and could enter the index. VERCEL_ENV is 'production' only for the
// production deployment; every other build (preview/development) gets a blanket
// noindex header so preview URLs never rank or attract crawler traffic.
const isProductionDeploy = process.env.VERCEL_ENV === 'production';

const nextConfig: NextConfig = {
  // Vercel does not auto-expose VERCEL_ENV under the NEXT_PUBLIC_ prefix, so
  // client bundles cannot read it directly. Inline it at build time so the GA
  // gate in components/Analytics.tsx sees "production" on the prod deploy.
  env: {
    NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV,
  },
  async headers() {
    const cacheHeaders = [
      {
        source: '/:file(.+\\.(?:webp|png|jpg|jpeg|svg|ico|woff2|woff|ttf))',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/_next/static/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
    if (isProductionDeploy) return cacheHeaders;
    return [
      ...cacheHeaders,
      {
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  async redirects() {
    return [
      // The retired stxaviertimber.vercel.app host is still indexed. Send every
      // path on it to the same path on the canonical domain with a 301 (Next's
      // `permanent: true` would emit 308) so Google consolidates the duplicate.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'stxaviertimber.vercel.app' }],
        destination: 'https://www.stxaviertimber.com/:path*',
        statusCode: 301,
      },
      // Old /services index from the previous site — still cited by search
      // engines via the retired stxaviertimber.vercel.app copy.
      {
        source: '/services',
        destination: '/#services',
        statusCode: 301,
      },
      // Old VPI service page from the previous site — now has its own page.
      {
        source: '/services/chemical-impregnation',
        destination: '/services/vpi-boron-treatment',
        statusCode: 301,
      },
      // Pallets are CeyPall's business (separate company/domain), not St Xavier's.
      {
        source: '/services/wooden-pallets',
        destination: 'https://www.ceypall.com/wooden-pallets-sri-lanka',
        permanent: true,
      },
      // ISPM 15 heat treatment / IPPC marking is now CeyPall's (LK-0175), not St Xavier's.
      {
        source: '/services/ispm-15-heat-treatment',
        destination: 'https://www.ceypall.com/ispm-15-certification-sri-lanka',
        permanent: true,
      },
      {
        source: '/blog/ispm-15-certification-sri-lanka-exporters-guide',
        destination: 'https://www.ceypall.com/ispm-15-certification-sri-lanka',
        permanent: true,
      },
      {
        source: '/blog/what-is-ispm-15-heat-treatment',
        destination: 'https://www.ceypall.com/ispm-15-certification-sri-lanka',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
