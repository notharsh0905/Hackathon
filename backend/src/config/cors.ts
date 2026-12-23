import type { FastifyCorsOptions } from '@fastify/cors';

/**
 * Builds Fastify CORS options strictly from CORS_ALLOWED_ORIGINS.
 * Requests without an Origin header (e.g. curl, server-to-server) are allowed.
 */
export function buildCorsOptions(allowedOrigins: string[]): FastifyCorsOptions {
  const originSet = new Set(allowedOrigins);

  return {
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (originSet.has(origin)) {
        callback(null, true);
        return;
      }

      // Disallow cleanly without triggering a 500 error.
      callback(null, false);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Accept', 'Content-Type'],
    credentials: false,
  };
}
