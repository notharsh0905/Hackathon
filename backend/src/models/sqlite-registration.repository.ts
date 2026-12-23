import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type {
  CreateRegistrationInput,
  DuplicateConflict,
  Registration,
  RegistrationRepository,
} from '../models/registration.model.js';

export class DuplicateRegistrationError extends Error {
  public readonly fields: Array<'email' | 'roll_number'>;

  constructor(fields: Array<'email' | 'roll_number'>) {
    super(`Duplicate registration field(s): ${fields.join(', ')}`);
    this.name = 'DuplicateRegistrationError';
    this.fields = fields;
  }
}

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
  created_at: string;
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
    created_at: row.created_at,
  };
}

export class SqliteRegistrationRepository implements RegistrationRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  async findConflicts(email: string, rollNumber: string): Promise<DuplicateConflict> {
    const emailRow = this.db
      .prepare('SELECT 1 AS found FROM registrations WHERE email = ? COLLATE NOCASE LIMIT 1')
      .get(email) as { found?: number } | undefined;

    const rollRow = this.db
      .prepare(
        'SELECT 1 AS found FROM registrations WHERE roll_number = ? COLLATE NOCASE LIMIT 1',
      )
      .get(rollNumber) as { found?: number } | undefined;

    return {
      emailExists: Boolean(emailRow?.found),
      rollNumberExists: Boolean(rollRow?.found),
    };
  }

  async create(input: CreateRegistrationInput): Promise<Registration> {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    const statement = this.db.prepare(`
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
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    try {
      statement.run(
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
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('UNIQUE constraint failed')) {
        const fields: Array<'email' | 'roll_number'> = [];
        if (message.includes('registrations.email')) {
          fields.push('email');
        }
        if (message.includes('registrations.roll_number')) {
          fields.push('roll_number');
        }
        throw new DuplicateRegistrationError(fields.length > 0 ? fields : ['email']);
      }
      throw error;
    }

    return {
      id,
      ...input,
      created_at: createdAt,
    };
  }

  async findById(id: string): Promise<Registration | null> {
    const row = this.db
      .prepare('SELECT * FROM registrations WHERE id = ? LIMIT 1')
      .get(id) as RegistrationRow | undefined;

    return row ? mapRow(row) : null;
  }
}
