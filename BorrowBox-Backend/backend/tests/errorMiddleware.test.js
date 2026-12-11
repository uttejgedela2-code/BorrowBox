
const { notFound, errorHandler } = require('../src/middleware/errorMiddleware');

describe('Error Middleware Tests', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      method: 'GET',
      originalUrl: '/api/items',
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();

    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1
  test('should pass a 404 error for an unknown route', () => {
    notFound(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0]).toMatchObject({
      statusCode: 404,
      message: 'Route not found: GET /api/items',
    });
  });

  // 2
  test('should include the HTTP method in the not found message', () => {
    req.method = 'POST';

    notFound(req, res, next);

    expect(next.mock.calls[0][0].message).toContain('POST');
  });

  // 3
  test('should include the requested URL in the not found message', () => {
    req.originalUrl = '/api/unknown';

    notFound(req, res, next);

    expect(next.mock.calls[0][0].message).toContain('/api/unknown');
  });

  // 4
  test('should return the status code from ApiError', () => {
    errorHandler(
      { statusCode: 403, message: 'Forbidden' },
      req, res, next
    );

    expect(res.status).toHaveBeenCalledWith(403);
  });

  // 5
  test('should return the original error message', () => {
    errorHandler(
      { statusCode: 400, message: 'Invalid request' },
      req, res, next
    );

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid request',
    });
  });

  // 6
  test('should use status 500 when no status code is provided', () => {
    errorHandler(
      { message: 'Unexpected failure' },
      req, res, next
    );

    expect(res.status).toHaveBeenCalledWith(500);
  });

  // 7
  test('should use default message when error message is missing', () => {
    errorHandler(
      { statusCode: 400 },
      req, res, next
    );

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Something went wrong',
    });
  });

  // 8
  test('should return validation errors with status 400', () => {
    const err = {
      name: 'ValidationError',
      errors: {
        name: { path: 'name', message: 'Name is required' },
      },
    };

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  // 9
  test('should use Validation failed as the validation error message', () => {
    const err = {
      name: 'ValidationError',
      errors: {},
    };

    errorHandler(err, req, res, next);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Validation failed',
      errors: [],
    });
  });

  // 10
  test('should map validation errors to field and message', () => {
    const err = {
      name: 'ValidationError',
      errors: {
        name: { path: 'name', message: 'Name is required' },
        email: { path: 'email', message: 'Invalid email' },
      },
    };

    errorHandler(err, req, res, next);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Validation failed',
      errors: [
        { field: 'name', message: 'Name is required' },
        { field: 'email', message: 'Invalid email' },
      ],
    });
  });

  // 11
  test('should return status 400 for MongoDB CastError', () => {
    errorHandler(
      { name: 'CastError', path: '_id', message: 'Cast failed' },
      req, res, next
    );

    expect(res.status).toHaveBeenCalledWith(400);
  });

  // 12
  test('should include the invalid field in CastError message', () => {
    errorHandler(
      { name: 'CastError', path: 'itemId' },
      req, res, next
    );

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid value for itemId',
    });
  });

  // 13
  test('should return status 409 for duplicate key errors', () => {
    errorHandler(
      { code: 11000, keyValue: { email: 'test@example.com' } },
      req, res, next
    );

    expect(res.status).toHaveBeenCalledWith(409);
  });

  // 14
  test('should identify the duplicate field in the error message', () => {
    errorHandler(
      { code: 11000, keyValue: { email: 'test@example.com' } },
      req, res, next
    );

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'A record with this email already exists',
    });
  });

  // 15
  test('should use generic duplicate message when keyValue is missing', () => {
    errorHandler(
      { code: 11000 },
      req, res, next
    );

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Duplicate value',
    });
  });

  // 16
  test('should return status 401 for invalid JWT', () => {
    errorHandler(
      { name: 'JsonWebTokenError', message: 'Invalid token' },
      req, res, next
    );

    expect(res.status).toHaveBeenCalledWith(401);
  });

  // 17
  test('should return status 401 for expired JWT', () => {
    errorHandler(
      { name: 'TokenExpiredError', message: 'Token expired' },
      req, res, next
    );

    expect(res.status).toHaveBeenCalledWith(401);
  });

  // 18
  test('should return a common message for JWT errors', () => {
    errorHandler(
      { name: 'JsonWebTokenError', message: 'Malformed token' },
      req, res, next
    );

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid or expired token. Please log in again.',
    });
  });

  // 19
  test('should return status 400 for invalid JSON request body', () => {
    errorHandler(
      { type: 'entity.parse.failed', message: 'Invalid JSON' },
      req, res, next
    );

    expect(res.status).toHaveBeenCalledWith(400);
  });

  // 20
  test('should return a specific message for invalid JSON', () => {
    errorHandler(
      { type: 'entity.parse.failed', message: 'Unexpected token' },
      req, res, next
    );

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Request body contains invalid JSON',
    });
  });

  // 21
  test('should preserve additional errors for ApiError', () => {
    const errors = [{ field: 'email', message: 'Invalid email' }];

    errorHandler(
      { statusCode: 400, message: 'Validation failed', errors },
      req, res, next
    );

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Validation failed',
      errors,
    });
  });

  // 22
  test('should not include errors property when errors are absent', () => {
    errorHandler(
      { statusCode: 400, message: 'Bad request' },
      req, res, next
    );

    const response = res.json.mock.calls[0][0];

    expect(response).not.toHaveProperty('errors');
  });

  // 23
  test('should log server errors to console', () => {
    const err = {
      statusCode: 500,
      message: 'Database failure',
    };

    errorHandler(err, req, res, next);

    expect(console.error).toHaveBeenCalledWith(err);
  });

  // 24
  test('should hide internal error message in production', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    try {
      errorHandler(
        { statusCode: 500, message: 'Database password leaked' },
        req, res, next
      );

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Internal server error',
      });
    } finally {
      if (originalEnv === undefined) {
        delete process.env.NODE_ENV;
      } else {
        process.env.NODE_ENV = originalEnv;
      }
    }
  });

  // 25
  test('should preserve internal error message outside production', () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    try {
      errorHandler(
        { statusCode: 500, message: 'Database failure' },
        req, res, next
      );

      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Database failure',
      });
    } finally {
      if (originalEnv === undefined) {
        delete process.env.NODE_ENV;
      } else {
        process.env.NODE_ENV = originalEnv;
      }
    }
  });
});
