import type { FastifyInstance } from 'fastify';
import type { RegistrationService } from '../services/registration.service.js';
import { healthRoutes } from './health.routes.js';
import { registrationRoutes } from './registration.routes.js';

export interface ApiRoutesOptions {
  registrationService: RegistrationService;
}

export async function registerApiRoutes(
  app: FastifyInstance,
  options: ApiRoutesOptions,
): Promise<void> {
  await app.register(healthRoutes, { prefix: '/api' });
  await app.register(registrationRoutes, {
    prefix: '/api',
    registrationService: options.registrationService,
  });
}
