import type { FastifyInstance } from 'fastify';
import { createRegistrationController } from '../controllers/registration.controller.js';
import type { RegistrationService } from '../services/registration.service.js';

export async function registrationRoutes(
  app: FastifyInstance,
  options: { registrationService: RegistrationService },
): Promise<void> {
  app.post(
    '/registrations',
    createRegistrationController(options.registrationService),
  );
}
