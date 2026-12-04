import path from "node:path"

// Set by open-next.config.ts while building for Cloudflare Workers.
const forCloudflare = process.env.FAISA_CF_BUILD === "1"

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  webpack(config, { isServer }) {
    // Keep the Cloudflare and normal builds from sharing webpack's cache (they resolve Prisma differently).
    if (config.cache && typeof config.cache === "object") {
      config.cache.version = `${config.cache.version ?? ""}|${forCloudflare ? "cloudflare" : "node"}`
    }
    if (forCloudflare && isServer) {
      // Use the Prisma client built for Workers (see the "cloudflare" generator in prisma/schema.prisma).
      config.resolve.alias = {
        ...config.resolve.alias,
        [path.resolve("lib/generated/prisma")]: path.resolve("lib/generated/prisma-cf"),
      }
      // Leave `import "...wasm?module"` for Cloudflare's bundler, with an absolute path so it still resolves.
      config.externals = [
        ...[].concat(config.externals || []),
        ({ context, request }, callback) => {
          if (request && /\.wasm\?module$/.test(request)) {
            return callback(null, "import " + path.resolve(context, request))
          }
          callback()
        },
      ]
    }
    return config
  },
}

export default nextConfig
