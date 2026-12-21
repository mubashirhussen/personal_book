import mongoose from 'mongoose';
import { getDbState } from '../config/db.js';
import { CatalogueBook } from '../models/CatalogueBook.js';

export async function getHealth(req, res) {
  const database = getDbState();
  const isHealthy = database === 'connected';

  let databaseName = null;
  let catalogueCount = null;
  if (isHealthy) {
    databaseName = mongoose.connection.name || null;
    try {
      catalogueCount = await CatalogueBook.countDocuments({
        isArchived: { $ne: true },
      });
    } catch {
      catalogueCount = null;
    }
  }

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy
      ? 'Personal Book Manager API is running'
      : 'Database connection is unavailable',
    database,
    ...(isHealthy ? { databaseName, catalogueCount } : {}),
  });
}
