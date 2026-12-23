import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { AppError } from '../src/middleware/error-handler.js';

describe('Environment loader', () => {
  it('parses valid environment configuration and trims CORS origins', () => {
    const env = loadEnv({
      APP_ENV: 'test',
      PORT: '9090',
      API_BASE_URL: 'http://localhost:9090',
      FRONTEND_API_BASE_URL: 'http://localhost:9090/api',
      CORS_ALLOWED_ORIGINS: ' http://localhost:3000 , http://localhost:5173 , ',
      DATABASE_URL: '',
    });

    assert.equal(env.APP_ENV, 'test');
    assert.equal(env.PORT, 9090);
    assert.deepEqual(env.CORS_ALLOWED_ORIGINS, [
      'http://localhost:3000',
      'http://localhost:5173',
    ]);
  });

  it('throws on invalid PORT value', () => {
    assert.throws(
      () =>
        loadEnv({
          PORT: 'not-a-port',
        }),
      /Invalid environment configuration/,
    );
  });
});

describe('GET /api/health, CORS, and error handling', () => {
  let app: FastifyInstance;

  before(async () => {
    const env = loadEnv({
      APP_ENV: 'test',
      PORT: '8080',
      API_BASE_URL: 'http://localhost:8080',
      FRONTEND_API_BASE_URL: 'http://localhost:8080/api',
      CORS_ALLOWED_ORIGINS: 'http://localhost:3000,http://localhost:5173',
      DATABASE_URL: '',
    });

    app = await buildApp({ env, logger: false });

    // Test-only routes to verify centralized error envelope for 409 and 500.
    app.get('/api/__test/conflict', async () => {
      throw new AppError(409, 'CONFLICT', 'Duplicate test conflict.', [
        { field: 'test_field', issue: 'Duplicate value is not allowed.' },
      ]);
    });

    app.get('/api/__test/boom', async () => {
      throw new Error('Sensitive internal failure');
    });

    await app.ready();
  });

  after(async () => {
    await app.close();
  });

  it('returns 200 and docs/API.md envelope for GET /api/health', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/health',
    });

    assert.equal(response.statusCode, 200);
    assert.match(String(response.headers['content-type']), /application\/json/);

    const body = response.json();
    assert.equal(body.success, true);
    assert.equal(body.message, 'Service is healthy');
    assert.equal(body.data.status, 'ok');
    assert.equal(body.data.service, 'sustainovate-2027-api');
    assert.equal(Number.isNaN(Date.parse(body.data.timestamp)), false);
  });

  it('allows configured origins via CORS', async () => {
    for (const origin of ['http://localhost:3000', 'http://localhost:5173']) {
      const response = await app.inject({
        method: 'GET',
        url: '/api/health',
        headers: { origin },
      });

      assert.equal(response.statusCode, 200);
      assert.equal(response.headers['access-control-allow-origin'], origin);
    }
  });

  it('handles CORS preflight OPTIONS requests for allowed origins', async () => {
    const response = await app.inject({
      method: 'OPTIONS',
      url: '/api/health',
      headers: {
        origin: 'http://localhost:5173',
        'access-control-request-method': 'GET',
        'access-control-request-headers': 'Content-Type',
      },
    });

    assert.equal(response.statusCode, 204);
    assert.equal(
      response.headers['access-control-allow-origin'],
      'http://localhost:5173',
    );
    assert.ok(response.headers['access-control-allow-methods']);
  });

  it('does not send Access-Control-Allow-Origin for disallowed origins', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/health',
      headers: { origin: 'https://disallowed.example' },
    });

    assert.equal(response.statusCode, 200);
    assert.equal(response.headers['access-control-allow-origin'], undefined);
  });

  it('returns standard 404 JSON error envelope for unknown routes', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/does-not-exist',
    });

    assert.equal(response.statusCode, 404);
    const body = response.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'NOT_FOUND');
    assert.ok(typeof body.error.message === 'string');
    assert.deepEqual(body.error.details, []);
  });

  it('returns standard 409 JSON error envelope for AppError conflicts', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/__test/conflict',
    });

    assert.equal(response.statusCode, 409);
    const body = response.json();
    assert.deepEqual(body, {
      success: false,
      error: {
        code: 'CONFLICT',
        message: 'Duplicate test conflict.',
        details: [{ field: 'test_field', issue: 'Duplicate value is not allowed.' }],
      },
    });
  });

  it('masks internal error details with standard 500 JSON envelope', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/__test/boom',
    });

    assert.equal(response.statusCode, 500);
    const body = response.json();
    assert.deepEqual(body, {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred.',
        details: [],
      },
    });
  });
});
