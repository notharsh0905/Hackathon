import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import type { ApiErrorResponse, ErrorDetail } from '../models/api-response.js';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details: ErrorDetail[];

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details: ErrorDetail[] = [],
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

function sendErrorResponse(
  reply: FastifyReply,
  statusCode: number,
  code: string,
  message: string,
  details: ErrorDetail[] = [],
): void {
  const payload: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
      details,
    },
  };

  reply.code(statusCode).type('application/json').send(payload);
}

function defaultCodeForStatus(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return 'VALIDATION_ERROR';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    default:
      return statusCode >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR';
  }
}

/**
 * Registers centralized JSON error and 404 handlers matching docs/API.md.
 */
export function registerErrorHandlers(app: FastifyInstance): void {
  app.setNotFoundHandler((request: FastifyRequest, reply: FastifyReply) => {
    sendErrorResponse(
      reply,
      404,
      'NOT_FOUND',
      `Route ${request.method} ${request.url} not found.`,
    );
  });

  app.setErrorHandler(
    (error: FastifyError | AppError | ZodError | Error, request: FastifyRequest, reply: FastifyReply) => {
      if (error instanceof AppError) {
        sendErrorResponse(
          reply,
          error.statusCode,
          error.code,
          error.message,
          error.details,
        );
        return;
      }

      if (error instanceof ZodError) {
        const details: ErrorDetail[] = error.issues.map((issue) => ({
          field: issue.path.join('.') || 'body',
          issue: issue.message,
        }));
        sendErrorResponse(
          reply,
          400,
          'VALIDATION_ERROR',
          'One or more fields are invalid.',
          details,
        );
        return;
      }

      const fastifyError = error as FastifyError;
      if (fastifyError.validation) {
        const details: ErrorDetail[] = fastifyError.validation.map((item) => ({
          field: item.instancePath.replace(/^\//, '').replace(/\//g, '.') || 'body',
          issue: item.message ?? 'Invalid value.',
        }));
        sendErrorResponse(
          reply,
          400,
          'VALIDATION_ERROR',
          'One or more fields are invalid.',
          details,
        );
        return;
      }

      const statusCode =
        typeof fastifyError.statusCode === 'number' && fastifyError.statusCode >= 400
          ? fastifyError.statusCode
          : 500;

      if (statusCode >= 500) {
        request.log.error({ err: error }, 'Unhandled server error');
        sendErrorResponse(
          reply,
          500,
          'INTERNAL_ERROR',
          'An unexpected error occurred.',
        );
        return;
      }

      sendErrorResponse(
        reply,
        statusCode,
        defaultCodeForStatus(statusCode),
        fastifyError.message || 'Request could not be processed.',
      );
    },
  );
}
