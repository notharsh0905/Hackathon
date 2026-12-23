import type { FastifyInstance } from 'fastify';
import { healthRoutes } from './health.routes.js';

export async function registerApiRoutes(app: FastifyInstance): Promise<void> {
  await app.register(healthRoutes, { prefix: '/api' });
}
