import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import fastifyStatic from '@fastify/static';
import fastify, { type FastifyError, type FastifyInstance, type FastifyRequest, type RawServerDefault } from 'fastify';
import type { ApiError } from '@ceao/shared';
import { healthRoutes } from './modules/health.ts';
import type { Database } from './platform/database.ts';
import { decide, type Access, type Viewer } from './policy/policy.ts';

declare module 'fastify' {
  interface FastifyContextConfig { access?: Access }
}

export interface AppOptions {
  db: Database;
  /** The built web app. Left out in most tests. */
  webFolder?: string;
  findViewer?: (request: FastifyRequest) => Promise<Viewer | null>;
  logger?: boolean;
}

const problem = (code: string, message: string): ApiError => ({ error: { code, message } });
const isApi = (url: string) => /^\/api(\/|\?|$)/.test(url);

export function buildApp({ db, webFolder, findViewer = async () => null, logger = false }: AppOptions) {
  // Addresses are logged without their query. Bodies are never logged.
  const app: FastifyInstance = fastify<RawServerDefault>({
    logger: logger && { serializers: { req: (request) => ({ method: request.method, path: request.url?.split('?')[0] }) } },
  });
  const routes: { name: string; access: Access }[] = [];

  app.addHook('onRoute', (route) => {
    if (!isApi(route.url)) return;
    const access = route.config?.access;
    if (!access) throw new Error(`${String(route.method)} ${route.url} must say who may use it`);
    for (const method of [route.method].flat()) {
      if (method !== 'HEAD') routes.push({ name: `${method} ${route.url}`, access });
    }
  });
  app.addHook('onRequest', async (request, reply) => {
    const access = request.routeOptions.config.access;
    if (!access) return; // Not an API route: the hook above guarantees that.
    const decision = decide(access, access === 'public' ? null : await findViewer(request));
    if (!decision.allowed) return reply.code(decision.status).send(problem(decision.code, decision.message));
  });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    const status = error.statusCode && error.statusCode < 500 ? error.statusCode : 500;
    // The message may hold something private, so only the kind of error is logged.
    if (status === 500) request.log.error({ kind: error.name, code: error.code }, 'Request failed');
    return reply.code(status).send(status === 500
      ? problem('server_error', 'Something went wrong. Please try again.')
      : problem('bad_request', 'That request didn’t look right.'));
  });

  const root = webFolder && existsSync(join(webFolder, 'index.html')) ? webFolder : null;
  if (root) app.register(fastifyStatic, { root, wildcard: false });
  app.setNotFoundHandler((request, reply) => {
    const path = request.url.split('?')[0] ?? '/';
    // The app decides what to show for its own addresses, such as /album.
    if (root && request.method === 'GET' && !isApi(path) && !extname(path)) return reply.sendFile('index.html');
    return reply.code(404).send(problem('not_found', 'We couldn’t find that.'));
  });

  healthRoutes(app, db);
  return Object.assign(app, { ceaoRoutes: routes });
}
