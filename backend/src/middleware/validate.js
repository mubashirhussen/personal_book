import { AppError } from '../utils/AppError.js';

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (result.success) {
      if (result.data.body !== undefined) {
        req.body = result.data.body;
      }
      if (result.data.params !== undefined) {
        req.params = result.data.params;
      }
      if (result.data.query !== undefined) {
        // In Express 5, req.query is a getter; update validated keys safely
        Object.defineProperty(req, 'query', {
          value: result.data.query,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
      return next();
    }

    const errors = result.error.issues.map((issue) => ({
      field: issue.path.slice(1).join('.') || issue.path.join('.') || 'request',
      message: issue.message,
    }));

    return next(new AppError('Validation failed.', 400, errors));
  };
}
