import { AppError } from '../lib/asyncHandler.js';

/**
 * Validate req against a Zod schema with optional `body`, `query`, `params` keys.
 * On success, mutates req with parsed values. On failure throws 400.
 */
export function validate(schema) {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      if (parsed.body) req.body = parsed.body;
      if (parsed.query) req.query = parsed.query;
      if (parsed.params) req.params = parsed.params;
      next();
    } catch (err) {
      const message =
        err?.issues?.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') ||
        'Validation failed';
      next(new AppError(message, 400, 'VALIDATION_ERROR'));
    }
  };
}
