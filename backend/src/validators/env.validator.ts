import { z } from 'zod';

/**
 * Zod schema validating runtime environment variables matching root .env.example.
 * Kept strictly scoped to confirmed configuration keys (no auth/payment/email secrets).
 */
export const envSchema = z.object({
  APP_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  API_BASE_URL: z.string().url().default('http://localhost:8080'),
  FRONTEND_API_BASE_URL: z.string().url().default('http://localhost:8080/api'),
  CORS_ALLOWED_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:5173')
    .transform((raw) =>
      raw
        .split(',')
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0),
    ),
  DATABASE_URL: z.string().default('file:./data/sustainovate.db'),
});

export type AppEnv = z.infer<typeof envSchema>;
