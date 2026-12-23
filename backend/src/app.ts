import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import { buildCorsOptions } from './config/cors.js';
import { loadEnv } from './config/env.js';
import { registerErrorHandlers } from './middleware/error-handler.js';
import { registerApiRoutes } from './routes/index.js';
import type { AppEnv } from './validators/env.validator.js';

export interface BuildAppOptions {
  env?: AppEnv;
  logger?: boolean;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const env = options.env ?? loadEnv();

  const app = Fastify({
    logger: options.logger ?? env.APP_ENV !== 'test',
  });

  await app.register(cors, buildCorsOptions(env.CORS_ALLOWED_ORIGINS));
  registerErrorHandlers(app);
  await registerApiRoutes(app);

  return app;
}
