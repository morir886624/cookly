import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { DateTime } from 'luxon';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logsDir = path.join(__dirname, '../../logs');
const logFile = path.join(logsDir, 'cron.log');

const write = (level, job, message) => {
  const ts = DateTime.now().setZone('Europe/Paris').toFormat('yyyy-MM-dd HH:mm:ss');
  const entry = `[${ts}] [${level.padEnd(5)}] [${job}] ${message}\n`;
  fs.appendFile(logFile, entry, (err) => {
    if (err) console.error('Failed to write cron log:', err);
  });
};

const cronLogger = {
  info: (job, message) => write('INFO', job, message),
  warn: (job, message) => write('WARN', job, message),
  error: (job, message) => write('ERROR', job, message),
};

export default cronLogger;
