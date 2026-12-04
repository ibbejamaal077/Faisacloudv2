import { defineCloudflareConfig } from "@opennextjs/cloudflare"

// Tells next.config.mjs to use the Workers build of the Prisma client.
process.env.FAISA_CF_BUILD = "1"

// Default setup: no extra caching services needed for a first deploy.
export default defineCloudflareConfig({})
