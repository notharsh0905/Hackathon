import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';
import { createSqliteDatabase, resolveSqlitePath } from '../src/config/database.js';
import { loadEnv } from '../src/config/env.js';
import { SqliteRegistrationRepository } from '../src/models/sqlite-registration.repository.js';

const BEFORE_DEADLINE = () => new Date('2027-01-15T10:00:00+05:30');
const AT_DEADLINE = () => new Date('2027-01-26T23:59:59+05:30');
const AFTER_DEADLINE = () => new Date('2027-01-27T00:00:00+05:30');

function makeTestEnv(databaseUrl = ':memory:') {
  return loadEnv({
    APP_ENV: 'test',
    PORT: '8080',
    API_BASE_URL: 'http://localhost:8080',
    FRONTEND_API_BASE_URL: 'http://localhost:8080/api',
    CORS_ALLOWED_ORIGINS: 'http://localhost:3000,http://localhost:5173',
    DATABASE_URL: databaseUrl,
  });
}

const VALID_PAYLOAD = {
  full_name: 'Aarav Sharma',
  email: 'Aarav.Sharma@CSJMU.ac.in',
  phone: '+91 9876543210',
  program_level: 'Undergraduate',
  department: 'Computer Science and Engineering',
  roll_number: 'CSJMU-2027-001',
  focus_area: 'Clean Energy',
  idea_title: 'Solar Microgrid Monitor',
  idea_summary: 'Lightweight telemetry concept for rural solar microgrids.',
};

describe('DATABASE_URL parsing', () => {
  it('supports :memory: and file:/sqlite: URLs', () => {
    assert.equal(resolveSqlitePath(':memory:'), ':memory:');
    assert.ok(
      resolveSqlitePath('file:./data/sustainovate.db').endsWith(
        path.join('data', 'sustainovate.db'),
      ),
    );
    assert.ok(
      resolveSqlitePath('sqlite:./data/local.db').endsWith(
        path.join('data', 'local.db'),
      ),
    );
  });

  it('rejects PostgreSQL URLs cleanly until PostgreSQL adapter is added', () => {
    assert.throws(
      () => resolveSqlitePath('postgresql://user:pass@localhost:5432/sustainovate'),
      /PostgreSQL DATABASE_URL detected/,
    );
  });
});

describe('POST /api/registrations', () => {
  let app: FastifyInstance;
  let repository: SqliteRegistrationRepository;
  let closeDb: () => void;

  before(async () => {
    const dbHandle = createSqliteDatabase(':memory:');
    repository = new SqliteRegistrationRepository(dbHandle.db);
    closeDb = dbHandle.close;

    app = await buildApp({
      env: makeTestEnv(':memory:'),
      logger: false,
      registrationRepository: repository,
      clock: BEFORE_DEADLINE,
    });
    await app.ready();
  });

  after(async () => {
    await app.close();
    closeDb();
  });

  it('creates a registration (201) and persists it in SQLite', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/registrations',
      payload: VALID_PAYLOAD,
    });

    assert.equal(response.statusCode, 201);
    const body = response.json();
    assert.equal(body.success, true);
    assert.equal(body.message, 'Registration received successfully.');
    assert.ok(typeof body.data.id === 'string' && body.data.id.length > 0);
    assert.equal(body.data.email, 'aarav.sharma@csjmu.ac.in');
    assert.equal(body.data.focus_area, 'Clean Energy');
    assert.equal(body.data.idea_title, 'Solar Microgrid Monitor');
    assert.equal(Number.isNaN(Date.parse(body.data.created_at)), false);

    const stored = await repository.findById(body.data.id);
    assert.ok(stored);
    assert.equal(stored.email, 'aarav.sharma@csjmu.ac.in');
    assert.equal(stored.roll_number, 'CSJMU-2027-001');
  });

  it('allows omitting optional idea_title and idea_summary (stored as null)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/registrations',
      payload: {
        full_name: 'Diya Verma',
        email: 'diya.verma@csjmu.ac.in',
        phone: '9123456789',
        program_level: 'Postgraduate',
        department: 'Environmental Science',
        roll_number: 'CSJMU-2027-002',
        focus_area: 'Water Conservation',
      },
    });

    assert.equal(response.statusCode, 201);
    const body = response.json();
    assert.equal(body.data.idea_title, null);
    assert.equal(body.data.idea_summary, null);

    const stored = await repository.findById(body.data.id);
    assert.ok(stored);
    assert.equal(stored.idea_title, null);
    assert.equal(stored.idea_summary, null);
  });

  it('returns 409 Conflict on duplicate email (case-insensitive)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/registrations',
      payload: {
        ...VALID_PAYLOAD,
        email: 'AARAV.SHARMA@CSJMU.AC.IN',
        roll_number: 'CSJMU-2027-999',
      },
    });

    assert.equal(response.statusCode, 409);
    const body = response.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'CONFLICT');
    assert.equal(body.error.details.length, 1);
    assert.equal(body.error.details[0].field, 'email');
  });

  it('returns 409 Conflict on duplicate roll_number (case-insensitive)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/registrations',
      payload: {
        ...VALID_PAYLOAD,
        email: 'unique.person@csjmu.ac.in',
        roll_number: 'csjmu-2027-001',
      },
    });

    assert.equal(response.statusCode, 409);
    const body = response.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'CONFLICT');
    assert.equal(body.error.details.length, 1);
    assert.equal(body.error.details[0].field, 'roll_number');
  });

  it('returns 409 Conflict listing both fields when email and roll_number collide', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/registrations',
      payload: VALID_PAYLOAD,
    });

    assert.equal(response.statusCode, 409);
    const body = response.json();
    const fields = body.error.details.map((d: { field: string }) => d.field).sort();
    assert.deepEqual(fields, ['email', 'roll_number']);
  });

  it('returns 400 VALIDATION_ERROR for missing required fields', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/registrations',
      payload: {},
    });

    assert.equal(response.statusCode, 400);
    const body = response.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(body.error.details.length >= 7);
  });

  it('returns 400 VALIDATION_ERROR when focus_area uses a slug instead of exact display label', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/registrations',
      payload: {
        ...VALID_PAYLOAD,
        email: 'slug.test@csjmu.ac.in',
        roll_number: 'CSJMU-2027-050',
        focus_area: 'clean_energy',
      },
    });

    assert.equal(response.statusCode, 400);
    const body = response.json();
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.equal(body.error.details[0].field, 'focus_area');
  });

  it('returns 400 VALIDATION_ERROR for invalid email, program_level, and unknown fields', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/registrations',
      payload: {
        ...VALID_PAYLOAD,
        email: 'not-an-email',
        program_level: 'High School',
        unexpected_field: 'should-fail',
      },
    });

    assert.equal(response.statusCode, 400);
    const body = response.json();
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(body.error.details.length >= 3);
  });

  it('returns 400 standard JSON envelope for malformed JSON request body', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/registrations',
      headers: {
        'content-type': 'application/json',
      },
      payload: '{ "full_name": "Broken JSON"',
    });

    assert.equal(response.statusCode, 400);
    assert.match(String(response.headers['content-type']), /application\/json/);

    const body = response.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(typeof body.error.message === 'string' && body.error.message.length > 0);
    assert.deepEqual(body.error.details, []);
  });

  it('handles CORS preflight OPTIONS on /api/registrations for allowed origin', async () => {
    const response = await app.inject({
      method: 'OPTIONS',
      url: '/api/registrations',
      headers: {
        origin: 'http://localhost:5173',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'Content-Type',
      },
    });

    assert.equal(response.statusCode, 204);
    assert.equal(
      response.headers['access-control-allow-origin'],
      'http://localhost:5173',
    );
    assert.match(String(response.headers['access-control-allow-methods']), /POST/);
    assert.match(
      String(response.headers['access-control-allow-headers']).toLowerCase(),
      /content-type/,
    );
  });

  it('does not echo Access-Control-Allow-Origin on OPTIONS /api/registrations for disallowed origin', async () => {
    const response = await app.inject({
      method: 'OPTIONS',
      url: '/api/registrations',
      headers: {
        origin: 'https://disallowed.example',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'Content-Type',
      },
    });

    assert.equal(response.headers['access-control-allow-origin'], undefined);
  });
});

describe('Registration deadline enforcement (2027-01-26T23:59:59+05:30)', () => {
  it('accepts registration right at the IST deadline cutoff', async () => {
    const app = await buildApp({
      env: makeTestEnv(':memory:'),
      logger: false,
      clock: AT_DEADLINE,
    });
    await app.ready();

    try {
      const response = await app.inject({
        method: 'POST',
        url: '/api/registrations',
        payload: {
          ...VALID_PAYLOAD,
          email: 'deadline.ok@csjmu.ac.in',
          roll_number: 'CSJMU-2027-101',
          focus_area: 'Climate Action',
        },
      });
      assert.equal(response.statusCode, 201);
    } finally {
      await app.close();
    }
  });

  it('rejects registration with 403 REGISTRATION_CLOSED after the cutoff', async () => {
    const app = await buildApp({
      env: makeTestEnv(':memory:'),
      logger: false,
      clock: AFTER_DEADLINE,
    });
    await app.ready();

    try {
      const response = await app.inject({
        method: 'POST',
        url: '/api/registrations',
        payload: {
          ...VALID_PAYLOAD,
          email: 'deadline.late@csjmu.ac.in',
          roll_number: 'CSJMU-2027-102',
          focus_area: 'Green Technology',
        },
      });

      assert.equal(response.statusCode, 403);
      assert.deepEqual(response.json(), {
        success: false,
        error: {
          code: 'REGISTRATION_CLOSED',
          message: 'Registration closed on 26 January 2027 (23:59:59 IST).',
          details: [],
        },
      });
    } finally {
      await app.close();
    }
  });
});

describe('File-backed SQLite persistence across app restarts', () => {
  it('persists registrations to disk via DATABASE_URL', async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sustainovate-test-'));
    const dbUrl = `file:${path.join(tempDir, 'registrations.db')}`;

    try {
      const firstApp = await buildApp({
        env: makeTestEnv(dbUrl),
        logger: false,
        clock: BEFORE_DEADLINE,
      });
      await firstApp.ready();

      const createResponse = await firstApp.inject({
        method: 'POST',
        url: '/api/registrations',
        payload: {
          ...VALID_PAYLOAD,
          email: 'persist.check@csjmu.ac.in',
          roll_number: 'CSJMU-2027-200',
          focus_area: 'Waste Management',
        },
      });
      assert.equal(createResponse.statusCode, 201);
      await firstApp.close();

      // Re-open against the same SQLite file to confirm durability.
      const secondApp = await buildApp({
        env: makeTestEnv(dbUrl),
        logger: false,
        clock: BEFORE_DEADLINE,
      });
      await secondApp.ready();

      const duplicateResponse = await secondApp.inject({
        method: 'POST',
        url: '/api/registrations',
        payload: {
          ...VALID_PAYLOAD,
          email: 'persist.check@csjmu.ac.in',
          roll_number: 'CSJMU-2027-201',
          focus_area: 'Sustainable Agriculture',
        },
      });
      assert.equal(duplicateResponse.statusCode, 409);
      assert.equal(duplicateResponse.json().error.details[0].field, 'email');

      await secondApp.close();
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
