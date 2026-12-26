import crypto from 'node:crypto';
import { Pool } from 'pg';
import type {
  CreateRegistrationInput,
  DuplicateConflict,
  Registration,
  RegistrationRepository,
} from './registration.model.js';
import { DuplicateRegistrationError } from './sqlite-registration.repository.js';

const CREATE_REGISTRATIONS_TABLE_PG_SQL = `
CREATE TABLE IF NOT EXISTS registrations (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  program_level TEXT NOT NULL,
  department TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  focus_area TEXT NOT NULL,
  idea_title TEXT,
  idea_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_email_lower
  ON registrations (LOWER(email));

CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_roll_number_lower
  ON registrations (LOWER(roll_number));
`;

interface RegistrationRow {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  program_level: Registration['program_level'];
  department: string;
  roll_number: string;
  focus_area: Registration['focus_area'];
  idea_title: string | null;
  idea_summary: string | null;
  created_at: Date | string;
}

function mapRow(row: RegistrationRow): Registration {
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    program_level: row.program_level,
    department: row.department,
    roll_number: row.roll_number,
    focus_area: row.focus_area,
    idea_title: row.idea_title ?? null,
    idea_summary: row.idea_summary ?? null,
    created_at:
      row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export class PostgresRegistrationRepository implements RegistrationRepository {
  private readonly pool: Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  }

  async init(): Promise<void> {
    await this.pool.query(CREATE_REGISTRATIONS_TABLE_PG_SQL);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  async findConflicts(email: string, rollNumber: string): Promise<DuplicateConflict> {
    const emailRes = await this.pool.query<{ found: number }>(
      'SELECT 1 AS found FROM registrations WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email],
    );
    const rollRes = await this.pool.query<{ found: number }>(
      'SELECT 1 AS found FROM registrations WHERE LOWER(roll_number) = LOWER($1) LIMIT 1',
      [rollNumber],
    );

    return {
      emailExists: emailRes.rows.length > 0,
      rollNumberExists: rollRes.rows.length > 0,
    };
  }

  async create(input: CreateRegistrationInput): Promise<Registration> {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    try {
      const result = await this.pool.query<RegistrationRow>(
        `
        INSERT INTO registrations (
          id,
          full_name,
          email,
          phone,
          program_level,
          department,
          roll_number,
          focus_area,
          idea_title,
          idea_summary,
          created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
        `,
        [
          id,
          input.full_name,
          input.email,
          input.phone,
          input.program_level,
          input.department,
          input.roll_number,
          input.focus_area,
          input.idea_title,
          input.idea_summary,
          createdAt,
        ],
      );

      return mapRow(result.rows[0]);
    } catch (err) {
      const pgErr = err as { code?: string; constraint?: string };
      if (pgErr.code === '23505') {
        const fields: Array<'email' | 'roll_number'> = [];
        if (pgErr.constraint?.includes('email')) {
          fields.push('email');
        }
        if (pgErr.constraint?.includes('roll_number')) {
          fields.push('roll_number');
        }
        throw new DuplicateRegistrationError(
          fields.length > 0 ? fields : ['email', 'roll_number'],
        );
      }
      throw err;
    }
  }

  async findById(id: string): Promise<Registration | null> {
    const result = await this.pool.query<RegistrationRow>(
      'SELECT * FROM registrations WHERE id = $1 LIMIT 1',
      [id],
    );
    if (result.rows.length === 0) {
      return null;
    }
    return mapRow(result.rows[0]);
  }
}
