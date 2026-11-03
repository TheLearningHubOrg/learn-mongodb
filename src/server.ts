import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from './db.js';
import {
  getUsers,
  getUserById,
  createUser,
  updateUserById,
  deleteUserById,
  getFacetedUsers
} from './controllers/userController.js';
import { runAggregationSandbox, getSamplePipelines } from './controllers/aggregationController.js';
import { analyzeIndexFitness } from './controllers/indexAnalyzerController.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// One version string for the API, package.json and releases.json.
export const VERSION: string = JSON.parse(
  readFileSync(path.join(__dirname, '../package.json'), 'utf8')
).version;

export const app = express();
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '../public')));

function healthPayload() {
  // readyState 1 = connected. Anything else means the in-memory fallback answers.
  const isMongoConnected = mongoose.connection.readyState === 1;
  return {
    status: 'ok',
    service: 'learn-mongodb-api',
    version: VERSION,
    mode: isMongoConnected ? 'mongodb-live' : 'mock-engine-fallback',
    timestamp: new Date().toISOString()
  };
}

// Liveness probe used by Docker HEALTHCHECK and CI.
app.get('/health', (_req: Request, res: Response) => {
  res.json(healthPayload());
});
app.get('/api/health', (_req: Request, res: Response) => {
  res.json(healthPayload());
});

// Users REST API
app.get('/api/users', getUsers);
app.get('/api/users/faceted', getFacetedUsers);
app.get('/api/users/:id', getUserById);
app.post('/api/users', createUser);
app.put('/api/users/:id', updateUserById);
app.delete('/api/users/:id', deleteUserById);

// Aggregation sandbox
app.post('/api/aggregate', runAggregationSandbox);
app.get('/api/sample-pipelines', getSamplePipelines);

// Index analyzer (ESR rule)
app.post('/api/index-analyzer', analyzeIndexFitness);

app.get('/', (_req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Global error handler: map the database errors a client can cause to 4xx.
app.use((err: Error & { code?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
    res.status(400).json({ success: false, error: err.message });
    return;
  }
  if (err.code === 11000) {
    res.status(409).json({ success: false, error: 'Duplicate key' });
    return;
  }
  console.error('Server error:', err.message);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

if (process.env.NODE_ENV !== 'test') {
  connectDatabase().then((status) => {
    console.log(
      status.isLive
        ? 'Connected to MongoDB.'
        : 'MONGODB_URI not set or unreachable: using the in-memory fallback store.'
    );
    const server = app.listen(PORT, HOST, () => {
      console.log(`learn-mongodb API listening on http://${HOST}:${PORT}`);
    });
    // Close the HTTP server and the connection pool cleanly on docker stop / Ctrl+C.
    const shutdown = () => {
      server.close(() => {
        void mongoose.disconnect().finally(() => process.exit(0));
      });
    };
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  });
}
