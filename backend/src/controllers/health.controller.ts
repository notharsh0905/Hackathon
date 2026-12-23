import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ApiSuccessResponse, HealthStatus } from '../models/api-response.js';
import { getHealthStatus } from '../services/health.service.js';

export async function healthController(
  _request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const payload: ApiSuccessResponse<HealthStatus> = {
    success: true,
    message: 'Service is healthy',
    data: getHealthStatus(),
  };

  reply.code(200).send(payload);
}
