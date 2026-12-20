import { getDbState } from '../config/db.js';

export function getHealth(req, res) {
  const database = getDbState();
  const isHealthy = database === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy
      ? 'Personal Book Manager API is running'
      : 'Database connection is unavailable',
    database,
  });
}
