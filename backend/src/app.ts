import cors from '@fastify/cors';
import Fastify, { type FastifyInstance } from 'fastify';
import { buildCorsOptions } from './config/cors.js';
import { createSqliteDatabase } from './config/database.js';
import { loadEnv } from './config/env.js';
import { registerErrorHandlers } from './middleware/error-handler.js';
import type { RegistrationRepository } from './models/registration.model.js';
import { PostgresRegistrationRepository } from './models/postgres-registration.repository.js';
import { SqliteRegistrationRepository } from './models/sqlite-registration.repository.js';
import { registerApiRoutes } from './routes/index.js';
import { RegistrationService } from './services/registration.service.js';
import type { AppEnv } from './validators/env.validator.js';

export interface BuildAppOptions {
  env?: AppEnv;
  logger?: boolean;
  registrationRepository?: RegistrationRepository;
  clock?: () => Date;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const env = options.env ?? loadEnv();

  const app = Fastify({
    logger: options.logger ?? env.APP_ENV !== 'test',
  });

  let registrationRepository = options.registrationRepository;
  if (!registrationRepository) {
    const dbUrl = env.DATABASE_URL.trim();
    if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')) {
      const pgRepo = new PostgresRegistrationRepository(dbUrl);
      await pgRepo.init();
      registrationRepository = pgRepo;

      app.addHook('onClose', async () => {
        await pgRepo.close();
      });
    } else {
      const dbHandle = createSqliteDatabase(dbUrl);
      registrationRepository = new SqliteRegistrationRepository(dbHandle.db);

      app.addHook('onClose', async () => {
        dbHandle.close();
      });
    }
  }

  const registrationService = new RegistrationService({
    repository: registrationRepository,
    clock: options.clock,
  });

  await app.register(cors, buildCorsOptions(env.CORS_ALLOWED_ORIGINS));
  registerErrorHandlers(app);
  await registerApiRoutes(app, { registrationService });

  return app;
}
