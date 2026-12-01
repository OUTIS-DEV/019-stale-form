import { createServer } from 'node:http';
import { createCustomerStore } from './customers.js';
import { HttpError, sendJson } from './http.js';
import { createLogger, type Logger } from './logger.js';
import { customerRoutes } from './routes.js';
import { seedCustomers } from './seed.js';

export type AppOptions = {
  /** The server clock in milliseconds. Tests pin it so timestamps are stable. */
  now?: () => number;
  log?: Logger;
};

/** The customers API: a plain Node HTTP server with in-memory data. */
export function createApp({ now = Date.now, log = createLogger(now) }: AppOptions = {}) {
  const customers = createCustomerStore(seedCustomers(), now);
  const route = customerRoutes({ customers, log });

  return createServer((req, res) => {
    // Request log: method, path, status and error code.
    res.on('finish', () => {
      const code = res.getHeader('x-error-code');
      log(`[http] ${req.method} ${req.url} ${res.statusCode}${res.statusCode >= 400 && code ? ` ${code}` : ''}`);
    });

    route(req, res).catch((error: unknown) => {
      if (error instanceof HttpError) return sendJson(res, error.status, { code: error.code, message: error.message });
      log(`[error] ${req.method} ${req.url} ${error instanceof Error ? error.stack : String(error)}`);
      sendJson(res, 500, { code: 'internal_error', message: 'Something went wrong on our side.' });
    });
  });
}
