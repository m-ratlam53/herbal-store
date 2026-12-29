import winston from 'winston';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const { combine, timestamp, printf, colorize, align } = winston.format;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logDir = path.join(__dirname, '../../logs');

if (process.env.NODE_ENV === 'production') {
  try {
    fs.mkdirSync(logDir, { recursive: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(`[logger] Could not create log directory: ${err.message}`);
  }
}

const plainFormat = combine(
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  printf(({ timestamp: ts, level, message }) =>
    `[${ts}] ${level.toUpperCase()}: ${message}`
  )
);

const colorFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  align(),
  printf((info) => `[${info.timestamp}] ${info.level}: ${info.message}`)
);

const transports = [
  new winston.transports.Console({ format: colorFormat }),
];

if (process.env.NODE_ENV === 'production') {
  transports.push(
    new winston.transports.File({
      filename:  path.join(logDir, 'error.log'),
      level:     'error',
      format:    plainFormat,
      maxsize:   5 * 1024 * 1024,
      maxFiles:  5,
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      format:   plainFormat,
      maxsize:  10 * 1024 * 1024,
      maxFiles: 5,
    })
  );
}

const logger = winston.createLogger({
  level:      process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  transports,
});

export default logger;
