import path from 'node:path'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /*
   * Pin the workspace root to this project.
   *
   * There is a second package-lock.json one directory up, on the Desktop, and
   * Next resolves multiple lockfiles by picking the highest one — so every
   * build traced files from the wrong root and printed a warning about it.
   * Wrong-root tracing is what leaves a half-written .next behind, and a
   * half-written .next is what produces the nonsense build failures:
   * "Cannot find module ./611.js", "<Html> should not be imported outside of
   * pages/_document". If a build ever fails that way, delete .next and rebuild.
   */
  outputFileTracingRoot: path.join(__dirname),
  /*
   * Let a build write somewhere other than .next.
   *
   * `next build` clears and rewrites its output directory. Run one while a
   * `next dev` or `next start` server is serving out of the same directory and
   * the server is left holding references to chunks that no longer exist —
   * which surfaces as "Cannot find module ./306.js" from webpack-runtime, on a
   * build that reported success. Nothing is wrong with the code; two processes
   * were writing and reading one directory.
   *
   * So a verification build runs as:
   *
   *   NEXT_BUILD_DIR=.next-verify npx next build
   *
   * and leaves the dev server's .next untouched.
   */
  distDir: process.env.NEXT_BUILD_DIR || '.next',
  // Every picture of our own, also with the ?v= stamp from components/subpage/assets.ts.
  images: { localPatterns: [{ pathname: '/**' }] },
  // The 3D scene owns scroll position across navigations; Next's automatic
  // restoration would fight the Lenis-driven scroll state on back/forward.
  experimental: {
    scrollRestoration: false,
  },
  /*
   * The "Who It's For" room was removed from the Explore index by the script.
   * Its URL may already be linked or indexed, and a 404 throws away whatever
   * standing it had — a permanent redirect passes that on to the index, which
   * lists every room that still exists.
   */
  /*
   * Long cache for static assets that never change in place. Vercel serves
   * /public with a short default cache, so the 3D model, decoder and images
   * were re-validated on every visit. A changed asset must get a new file
   * name (character-v2.glb → character-v3.glb), never be overwritten.
   */
  async headers() {
    const immutable = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]
    // Images may be replaced under the same name by the team, so they get a
    // day in cache and are refreshed in the background after that.
    const daily = [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }]
    return [
      { source: '/models/:file*.glb', headers: immutable },
      { source: '/draco/:path*', headers: immutable },
      { source: '/models/imgs/:path*', headers: daily },
      { source: '/brand/:path*', headers: daily },
    ]
  },
  async redirects() {
    // Dec 2026 restructure: the old rooms and pages point at their new homes.
    // Temporary (307) so the old pages can be brought back without browsers
    // having cached a permanent move.
    return [
      { source: '/explore', destination: '/', permanent: false },
      { source: '/explore/meloworld', destination: '/meloworld', permanent: false },
      { source: '/explore/vr-wellness', destination: '/melovr', permanent: false },
      { source: '/explore/:slug', destination: '/about', permanent: false },
      { source: '/approach', destination: '/about', permanent: false },
      { source: '/trust', destination: '/about', permanent: false },
      { source: '/contact', destination: '/#connect', permanent: false },
      { source: '/platform/meloworld', destination: '/meloworld', permanent: false },
      { source: '/platform/vr-wellness', destination: '/melovr', permanent: false },
      { source: '/for/workplaces', destination: '/for/corporates', permanent: false },
      { source: '/for/education', destination: '/for/colleges', permanent: false },
      { source: '/for/healthcare', destination: '/for/clinics', permanent: false },
      { source: '/scroll-demo', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
