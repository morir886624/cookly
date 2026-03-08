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
import { DateTime } from 'luxon';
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
    const ts = DateTime.now().setZone('Europe/Paris').toFormat('yyyy-MM-dd HH:mm:ss');
    const ip = req.headers['x-forwarded-for'] || req.ip || 'unknown';
    const userId = req.user?.userId ?? '-';
    const ua = req.headers['user-agent'] || '-';
    const uaTruncated = ua.length > 60 ? ua.slice(0, 60) + '...' : ua;
    const status = res.statusCode;
    const flag = status >= 500 ? '[ERR ]' : status >= 400 ? '[WARN]' : '[OK  ]';
    const logEntry = `[${ts}] ${flag} ${req.method.padEnd(6)} ${req.path.padEnd(30)} → ${status} (${duration}ms) | ip:${ip} user:${userId} ua:${uaTruncated}\n`;
    fs.appendFile(requestLogFile, logEntry, (err) => {
      if (err) {
        console.error('Failed to write to request log:', err);
      }
    });
  });

  next();
};
export default requestLogger;
