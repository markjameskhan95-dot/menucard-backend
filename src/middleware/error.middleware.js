import { isProd } from '../config/env.js';

export function notFound(_req, res) {
  res.status(404).json({ success: false, error: 'Not found', code: 'NOT_FOUND' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';

  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error('[error]', err);
  }

  res.status(status).json({
    success: false,
    error: err.message || 'Internal server error',
    code,
    ...(isProd ? {} : { stack: err.stack }),
  });
}
