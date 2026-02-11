/**
 * Request logging middleware
 * Logs: method, path, response status code, and duration
 * Mounted EARLY in app.js (before routes)
 *
 * Example output:
 *   [2026-01-26T10:30:45Z] GET /api/recipes/5 → 200 (45ms)
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logsDir = path.join(__dirname, '../../logs');

if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}
const requestLogFile = path.join(logsDir, 'requests.log');

const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  // Listen for respon finish event
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${req.method} ${req.path} → ${res.statusCode} (${duration}ms)\n`;
    console.log(logEntry.trim());
    fs.appendFile(requestLogFile, logEntry, (err) => {
      if (err) {
        console.error('Failed to write to request log:', err);
      }
    });
  });

  next();
};
export default requestLogger;
