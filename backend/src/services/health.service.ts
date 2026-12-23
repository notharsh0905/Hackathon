import type { HealthStatus } from '../models/api-response.js';

export const SERVICE_NAME = 'sustainovate-2027-api';

export function getHealthStatus(): HealthStatus {
  return {
    status: 'ok',
    service: SERVICE_NAME,
    timestamp: new Date().toISOString(),
  };
}
