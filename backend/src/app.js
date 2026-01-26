import express from 'express';
import env from './config/env.js';
import cors from 'cors';
import apiRouter from './routes/index.js';
import requestLogger from './middleware/requestLogger.js';
import errorHandler from './middleware/errorHandler.js';
const app = express();
const PORT = env.PORT;

app.use(
  cors({
    origin: env.ALLOWED_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Login dev TODO: à retirer un jour
app.use(requestLogger);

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

app.use(errorHandler);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Cookly-api listening on port ${PORT}`);
});
