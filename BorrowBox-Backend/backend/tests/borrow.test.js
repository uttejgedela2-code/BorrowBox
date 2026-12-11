
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');

jest.mock('../src/services/borrowService', () => ({
  createRequest: jest.fn(),
  getSentRequests: jest.fn(),
  getReceivedRequests: jest.fn(),
  getDashboardStats: jest.fn(),
  approveRequest: jest.fn(),
  rejectRequest: jest.fn(),
  cancelRequest: jest.fn(),
  confirmReturn: jest.fn()
}));

jest.mock('../src/models/User');

const borrowService = require('../src/services/borrowService');
const app = require('../src/app');

const USER_ID = '507f1f77bcf86cd799439011';
const REQUEST_ID = '507f1f77bcf86cd799439012';

describe('BorrowBox Borrow Request APIs', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    process.env.JWT_SECRET = 'test-secret-key';

    User.findById.mockResolvedValue({
      _id: USER_ID
    });
  });

  const getToken = () => {
    return jwt.sign(
      { id: USER_ID },
      process.env.JWT_SECRET
    );
  };

  const authenticatedRequest = () => {
    return request(app);
  };

  const tokenHeader = () => ({
    Authorization: `Bearer ${getToken()}`
  });

  test('POST /api/borrow-requests should create a borrow request', async () => {
    borrowService.createRequest.mockResolvedValue({
      _id: REQUEST_ID,
      status: 'pending'
    });

    const response = await authenticatedRequest()
      .post('/api/borrow-requests')
      .set(tokenHeader())
      .send({
        itemId: '507f1f77bcf86cd799439013',
        startDate: '2099-01-10',
        endDate: '2099-01-12',
        message: 'I would like to borrow this item.'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(borrowService.createRequest).toHaveBeenCalledTimes(1);
    expect(borrowService.createRequest).toHaveBeenCalledWith(
      USER_ID,
      expect.objectContaining({
        itemId: '507f1f77bcf86cd799439013'
      })
    );
  });

  test('GET /api/borrow-requests/sent should fetch sent requests', async () => {
    borrowService.getSentRequests.mockResolvedValue([]);

    const response = await authenticatedRequest()
      .get('/api/borrow-requests/sent')
      .set(tokenHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(borrowService.getSentRequests).toHaveBeenCalledWith(
      USER_ID,
      undefined
    );
  });

  test('GET /api/borrow-requests/received should fetch received requests', async () => {
    borrowService.getReceivedRequests.mockResolvedValue([]);

    const response = await authenticatedRequest()
      .get('/api/borrow-requests/received')
      .set(tokenHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(borrowService.getReceivedRequests).toHaveBeenCalledWith(
      USER_ID,
      undefined
    );
  });

  test('GET /api/borrow-requests/dashboard should fetch dashboard stats', async () => {
    borrowService.getDashboardStats.mockResolvedValue({
      total: 5
    });

    const response = await authenticatedRequest()
      .get('/api/borrow-requests/dashboard')
      .set(tokenHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(borrowService.getDashboardStats).toHaveBeenCalledWith(USER_ID);
  });

  test('PATCH /:id/approve should approve a request', async () => {
    borrowService.approveRequest.mockResolvedValue({
      _id: REQUEST_ID,
      status: 'approved'
    });

    const response = await authenticatedRequest()
      .patch(`/api/borrow-requests/${REQUEST_ID}/approve`)
      .set(tokenHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(borrowService.approveRequest).toHaveBeenCalledWith(
      REQUEST_ID,
      USER_ID
    );
  });

  test('PATCH /:id/reject should reject a request', async () => {
    borrowService.rejectRequest.mockResolvedValue({
      _id: REQUEST_ID,
      status: 'rejected'
    });

    const response = await authenticatedRequest()
      .patch(`/api/borrow-requests/${REQUEST_ID}/reject`)
      .set(tokenHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(borrowService.rejectRequest).toHaveBeenCalledWith(
      REQUEST_ID,
      USER_ID
    );
  });

  test('PATCH /:id/cancel should cancel a request', async () => {
    borrowService.cancelRequest.mockResolvedValue({
      _id: REQUEST_ID,
      status: 'cancelled'
    });

    const response = await authenticatedRequest()
      .patch(`/api/borrow-requests/${REQUEST_ID}/cancel`)
      .set(tokenHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(borrowService.cancelRequest).toHaveBeenCalledWith(
      REQUEST_ID,
      USER_ID
    );
  });

  test('PATCH /:id/return should confirm a return', async () => {
    borrowService.confirmReturn.mockResolvedValue({
      _id: REQUEST_ID,
      status: 'returned'
    });

    const response = await authenticatedRequest()
      .patch(`/api/borrow-requests/${REQUEST_ID}/return`)
      .set(tokenHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(borrowService.confirmReturn).toHaveBeenCalledWith(
      REQUEST_ID,
      USER_ID
    );
  });

  test('Borrow request APIs should reject requests without authentication', async () => {
    const response = await authenticatedRequest()
      .get('/api/borrow-requests/sent');

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('POST should reject invalid borrow request data', async () => {
    const response = await authenticatedRequest()
      .post('/api/borrow-requests')
      .set(tokenHeader())
      .send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(borrowService.createRequest).not.toHaveBeenCalled();
  });
});
