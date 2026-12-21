import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { getEnv, validateEnv } from './config/env.js';
import { seedCatalogueIfEmpty } from './scripts/seedCatalogue.js';

async function startServer() {
  try {
    validateEnv();
  } catch (error) {
    console.error('Configuration error:', error.message);
    process.exit(1);
  }

  const { port, mongoUri, nodeEnv } = getEnv();

  await connectDB(mongoUri);

  const app = createApp();
  const server = app.listen(port, () => {
    console.log(`Server running in ${nodeEnv} mode on port ${port}`);
    // Non-blocking, idempotent seed: only runs when cataloguebooks collection is empty
    seedCatalogueIfEmpty();
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      console.log('Server and database connections closed.');
      process.exit(0);
    });

    setTimeout(() => {
      console.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
