import { z } from 'zod';
import {
  FOCUS_AREAS,
  PROGRAM_LEVELS,
  type CreateRegistrationInput,
} from '../models/registration.model.js';

const optionalText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength, `Must be at most ${maxLength} characters.`)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null));

export const createRegistrationSchema = z
  .object({
    full_name: z
      .string({ required_error: 'full_name is required.' })
      .trim()
      .min(2, 'Must be at least 2 characters.')
      .max(120, 'Must be at most 120 characters.'),
    email: z
      .string({ required_error: 'email is required.' })
      .trim()
      .toLowerCase()
      .email('Must be a valid email address.')
      .max(254, 'Must be at most 254 characters.'),
    phone: z
      .string({ required_error: 'phone is required.' })
      .trim()
      .regex(/^[+]?[\d\s-]{7,20}$/, 'Must be a valid phone number (7-20 digits).'),
    program_level: z.enum(PROGRAM_LEVELS, {
      errorMap: () => ({
        message: `Must be one of: ${PROGRAM_LEVELS.join(', ')}.`,
      }),
    }),
    department: z
      .string({ required_error: 'department is required.' })
      .trim()
      .min(2, 'Must be at least 2 characters.')
      .max(120, 'Must be at most 120 characters.'),
    roll_number: z
      .string({ required_error: 'roll_number is required.' })
      .trim()
      .min(2, 'Must be at least 2 characters.')
      .max(50, 'Must be at most 50 characters.'),
    focus_area: z.enum(FOCUS_AREAS, {
      errorMap: () => ({
        message: `Must be one of: ${FOCUS_AREAS.join(', ')}.`,
      }),
    }),
    idea_title: optionalText(200),
    idea_summary: optionalText(2000),
  })
  .strict();

export type ValidatedRegistrationPayload = z.infer<typeof createRegistrationSchema>;

export function parseCreateRegistration(rawBody: unknown): CreateRegistrationInput {
  return createRegistrationSchema.parse(rawBody);
}
