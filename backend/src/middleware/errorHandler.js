/**
 * Global error handling middleware
 * Must be mounted LAST in app.js
 *
 * Catches errors from:
 * - Route handlers (thrown errors or rejected promises)
 * - asyncHandler wrapper
 * - Other middleware
 *
 * Returns standardized response format: { error: { code, message } }
 * Logs errors to: backend/logs/errors.log
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Prisma } from '../../generated/prisma/client';
import { AppError } from '../utils/errors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logsDir = path.join(__dirname, '../../logs');

// Ensure logs directory exists
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const errorLogFile = path.join(logsDir, 'errors.log');

const errorHandler = (err, req, res, _next) => {
  // Handle Prisma unique constraint violations
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    const target = err.meta?.target || [];

    if (target.includes('user_id') && target.includes('name')) {
      return res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'Une liste avec ce nom existe déjà',
        },
      });
    }

    const field = err.meta?.target?.[0] || 'valeur';
    return res.status(409).json({
      error: {
        code: 'CONFLICT',
        message: `Cette ${field} existe déjà`,
      },
    });
  }

  // Gandle file size errors from Multer
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Lefchier dépasse la taille limite maximale de 2 Mo',
      },
    });
  }

  // Extract error properties
  const statusCode = err.statusCode || 500;
  const errorCode = err.errorCode || 'INTERNAL_ERROR';
  const message =
    err instanceof AppError
      ? err.message
      : process.env.NODE_ENV === 'production'
        ? 'Une erreur est survenue'
        : err.message || 'Une erreur est survenue';

  // Log errors for debugging (only 500+ errors)
  if (statusCode >= 500) {
    const timestamp = new Date().toISOString();
    const errorEntry = {
      timestamp,
      statusCode,
      code: errorCode,
      message,
      method: req.method,
      path: req.path,
      stack: err.stack,
    };

    // Log to console
    console.error(`[ERROR ${statusCode}]`, errorEntry);

    // Write to file
    fs.appendFile(errorLogFile, JSON.stringify(errorEntry) + '\n', (err) => {
      if (err) {
        console.error('Failed to write to error log:', err);
      }
    });
  }

  // Send response to client
  const response = {
    error: {
      code: errorCode,
      message,
    },
  };

  res.status(statusCode).json(response);
};

export default errorHandler;
