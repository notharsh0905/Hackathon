import { AppError } from '../middleware/error-handler.js';
import type { ErrorDetail } from '../models/api-response.js';
import {
  REGISTRATION_DEADLINE_MS,
  type CreateRegistrationInput,
  type Registration,
  type RegistrationRepository,
} from '../models/registration.model.js';
import { DuplicateRegistrationError } from '../models/sqlite-registration.repository.js';

export interface RegistrationServiceOptions {
  repository: RegistrationRepository;
  clock?: () => Date;
}

export class RegistrationService {
  private readonly repository: RegistrationRepository;
  private readonly clock: () => Date;

  constructor(options: RegistrationServiceOptions) {
    this.repository = options.repository;
    this.clock = options.clock ?? (() => new Date());
  }

  private assertRegistrationOpen(): void {
    const nowMs = this.clock().getTime();
    if (nowMs > REGISTRATION_DEADLINE_MS) {
      throw new AppError(
        403,
        'REGISTRATION_CLOSED',
        'Registration closed on 26 January 2027 (23:59:59 IST).',
      );
    }
  }

  private buildConflictError(fields: Array<'email' | 'roll_number'>): AppError {
    const details: ErrorDetail[] = fields.map((field) => ({
      field,
      issue:
        field === 'email'
          ? 'A registration with this email already exists.'
          : 'A registration with this roll number already exists.',
    }));

    return new AppError(
      409,
      'CONFLICT',
      'A registration with this email or roll number already exists.',
      details,
    );
  }

  async createRegistration(input: CreateRegistrationInput): Promise<Registration> {
    this.assertRegistrationOpen();

    const conflicts = await this.repository.findConflicts(
      input.email,
      input.roll_number,
    );

    const conflictFields: Array<'email' | 'roll_number'> = [];
    if (conflicts.emailExists) {
      conflictFields.push('email');
    }
    if (conflicts.rollNumberExists) {
      conflictFields.push('roll_number');
    }

    if (conflictFields.length > 0) {
      throw this.buildConflictError(conflictFields);
    }

    try {
      return await this.repository.create(input);
    } catch (error) {
      if (error instanceof DuplicateRegistrationError) {
        throw this.buildConflictError(error.fields);
      }
      throw error;
    }
  }
}
