import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ApiSuccessResponse } from '../models/api-response.js';
import type { Registration } from '../models/registration.model.js';
import type { RegistrationService } from '../services/registration.service.js';
import { parseCreateRegistration } from '../validators/registration.validator.js';

export function createRegistrationController(service: RegistrationService) {
  return async function handleCreateRegistration(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const input = parseCreateRegistration(request.body);
    const registration = await service.createRegistration(input);

    const payload: ApiSuccessResponse<Registration> = {
      success: true,
      message: 'Registration received successfully.',
      data: registration,
    };

    reply.code(201).send(payload);
  };
}
