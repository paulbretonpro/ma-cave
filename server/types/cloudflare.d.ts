import type { D1Database, KVNamespace, RateLimit } from '@cloudflare/workers-types'

declare module 'h3' {
  interface H3EventContext {
    cloudflare: {
      env: {
        DB: D1Database
        PHOTOS: KVNamespace
        AUTH_RATE_LIMITER?: RateLimit
      }
    }
  }
}

export {}
