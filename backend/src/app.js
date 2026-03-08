import express from 'express';
import env from './config/env.js';
import cors from 'cors';
import helmet from 'helmet';
import apiRouter from './routes/index.js';
import requestLogger from './middleware/requestLogger.js';
import errorHandler from './middleware/errorHandler.js';
import cookieParser from 'cookie-parser';
import { NotFoundError } from './utils/errors.js';
import { startCleanupTokensJob } from './jobs/cleanupTokens.js';
import { startRecipesPipelineJob } from './jobs/recipePipeline.js';
import { startUsersCleanupJob } from './jobs/userCleanup.js';

const PORT = env.PORT;

const app = express();

app.set('trust proxy', 1);

app.use(
  cors({
    origin: env.ALLOWED_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use(cookieParser());

app.use(express.json());

// Login dev TODO: à retirer un jour
app.use(requestLogger);

app.use(
  helmet({
    crossOriginResourcePolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use('/api', apiRouter);

app.get('/', (req, res) => {
  res.json({
    message: 'Cookly API',
    version: '1.0.0',
    endpoints: {
      api: '/api',
      health: '/api/health',
      recipes: '/api/recipes',
      users: '/api/users',
      tags: '/api/tags',
      status: '/api/status',
    },
  });
});

app.use((req, _res, _next) => {
  throw new NotFoundError(`Route ${req.method} ${req.path} n'existe pas`);
});

app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Cookly-api listening on port ${PORT}`);
  startCleanupTokensJob();
  startRecipesPipelineJob();
  startUsersCleanupJob();
});
