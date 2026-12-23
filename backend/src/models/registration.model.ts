export const FOCUS_AREAS = [
  'Clean Energy',
  'Sustainable Agriculture',
  'Waste Management',
  'Water Conservation',
  'Green Technology',
  'Climate Action',
] as const;

export type FocusArea = (typeof FOCUS_AREAS)[number];

export const PROGRAM_LEVELS = [
  'Undergraduate',
  'Postgraduate',
  'Research Scholar',
] as const;

export type ProgramLevel = (typeof PROGRAM_LEVELS)[number];

/**
 * Confirmed registration deadline: 26 January 2027, end of day IST (UTC+05:30).
 */
export const REGISTRATION_DEADLINE_ISO = '2027-01-26T23:59:59+05:30';
export const REGISTRATION_DEADLINE_MS = Date.parse(REGISTRATION_DEADLINE_ISO);

export interface Registration {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  program_level: ProgramLevel;
  department: string;
  roll_number: string;
  focus_area: FocusArea;
  idea_title: string | null;
  idea_summary: string | null;
  created_at: string;
}

export interface CreateRegistrationInput {
  full_name: string;
  email: string;
  phone: string;
  program_level: ProgramLevel;
  department: string;
  roll_number: string;
  focus_area: FocusArea;
  idea_title: string | null;
  idea_summary: string | null;
}

export interface DuplicateConflict {
  emailExists: boolean;
  rollNumberExists: boolean;
}

/**
 * Swappable repository contract so the persistence layer can move from
 * SQLite (local dev) to PostgreSQL (deployment) without changing services.
 */
export interface RegistrationRepository {
  findConflicts(email: string, rollNumber: string): Promise<DuplicateConflict>;
  create(input: CreateRegistrationInput): Promise<Registration>;
  findById(id: string): Promise<Registration | null>;
}
