import { createApp } from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';
import { ensureSeededDemoStudent } from './services/auth.service';

async function bootstrap() {
  const dbMode = await connectDatabase();
  await ensureSeededDemoStudent();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(
      `[Learnova API] Listening on http://localhost:${env.port} (${env.nodeEnv}, storage: ${dbMode})`
    );
  });
}

bootstrap().catch((err) => {
  console.error('[Learnova API] Failed to start server:', err);
  process.exit(1);
});

