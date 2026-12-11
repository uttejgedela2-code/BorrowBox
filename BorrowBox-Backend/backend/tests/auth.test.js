
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');

jest.mock('../src/services/authService', () => ({
  register: jest.fn(),
  login: jest.fn(),
  getProfile: jest.fn(),
  updateProfile: jest.fn()
}));

jest.mock('../src/models/User');

const authService = require('../src/services/authService');
const app = require('../src/app');

describe('BorrowBox Authentication APIs', () => {

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret-key';
  });

  test('POST /api/auth/register should register a user', async () => {
    authService.register.mockResolvedValue({
      user: {
        name: 'Test User',
        email: 'test@example.com'
      },
      token: 'test-token'
    });

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Test@12345'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(authService.register).toHaveBeenCalledTimes(1);
  });

  test('POST /api/auth/login should login a user', async () => {
    authService.login.mockResolvedValue({
      user: {
        name: 'Test User',
        email: 'test@example.com'
      },
      token: 'test-token'
    });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'Test@12345'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(authService.login).toHaveBeenCalledTimes(1);
  });

  test('GET /api/auth/me should reject requests without a token', async () => {
    const response = await request(app)
      .get('/api/auth/me');

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('GET /api/auth/me should reject an invalid token', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid-token');

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('GET /api/auth/me should allow a valid token', async () => {
    const token = jwt.sign(
      { id: '507f1f77bcf86cd799439011' },
      process.env.JWT_SECRET
    );

    User.findById.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011'
    });

    authService.getProfile.mockResolvedValue({
      name: 'Test User',
      email: 'test@example.com'
    });

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(authService.getProfile).toHaveBeenCalledTimes(1);
  });

});
