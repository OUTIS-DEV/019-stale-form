import type { IncomingMessage, ServerResponse } from 'node:http';
import { validateChanges } from '../shared/validation.js';
import type { CustomerStore } from './customers.js';
import { HttpError, readJson, sendJson } from './http.js';
import type { Logger } from './logger.js';

const CUSTOMER_PATH = /^\/api\/customers\/([a-z0-9_]+)$/;

export function customerRoutes({ customers, log }: { customers: CustomerStore; log: Logger }) {
  return async function route(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;

    if (path === '/api/customers' && req.method === 'GET') {
      return sendJson(res, 200, { customers: customers.list() });
    }

    const match = CUSTOMER_PATH.exec(path);
    if (match) {
      const id = match[1];
      if (req.method === 'GET') {
        const customer = customers.get(id);
        if (!customer) throw new HttpError(404, 'customer_not_found', `There is no customer ${id}.`);
        return sendJson(res, 200, { customer });
      }
      if (req.method === 'PATCH') {
        if (!customers.get(id)) throw new HttpError(404, 'customer_not_found', `There is no customer ${id}.`);
        const result = validateChanges(await readJson(req));
        if (!result.ok) throw new HttpError(400, result.code, result.message);
        const updated = customers.update(id, result.changes)!;
        // Audit trail: who changed what is reviewed by the accounts team every Friday.
        log(updated.changed.length
          ? `[audit] ${id} updated: ${updated.changed.map(({ field, from, to }) => `${field} ${JSON.stringify(from)} -> ${JSON.stringify(to)}`).join(', ')}`
          : `[audit] ${id} saved with no changes`);
        return sendJson(res, 200, { customer: updated.customer });
      }
      throw new HttpError(405, 'method_not_allowed', `${req.method} is not supported here.`);
    }

    throw new HttpError(404, 'not_found', 'No such endpoint.');
  };
}
