import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { envSchema, type AppEnv } from '../validators/env.validator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Loads environment variables from backend/.env or repository root .env
 * without overriding variables already set in the process environment.
 */
function loadDotEnvFiles(): void {
  const candidates = [
    path.resolve(__dirname, '../../.env'), // backend/.env
    path.resolve(__dirname, '../../../.env'), // repo root .env
  ];

  for (const envPath of candidates) {
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath, override: false });
      break;
    }
  }
}

export function loadEnv(
  source: Record<string, string | undefined> = process.env,
): AppEnv {
  if (source === process.env) {
    loadDotEnvFiles();
  }

  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return parsed.data;
}
