import { app } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { startOperationalJobs } from './jobs/scheduler';

async function bootstrap() {
  await prisma.$connect();
  startOperationalJobs();

  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(
      `🚀 MusafirWay Backend API running on http://0.0.0.0:${env.PORT}/api/v1 (${env.NODE_ENV})`
    );
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start MusafirWay Backend:', err);
  process.exit(1);
});
