
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');

jest.mock('../src/services/reviewService', () => ({
  createReview: jest.fn(),
  getUserReviews: jest.fn(),
  getReputation: jest.fn()
}));

jest.mock('../src/models/User');

const reviewService = require('../src/services/reviewService');
const app = require('../src/app');

const USER_ID = '507f1f77bcf86cd799439011';
const REVIEWEE_ID = '507f1f77bcf86cd799439012';
const REVIEW_ID = '507f1f77bcf86cd799439013';
const BORROW_REQUEST_ID = '507f1f77bcf86cd799439014';

describe('BorrowBox Review APIs', () => {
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

  const tokenHeader = () => ({
    Authorization: `Bearer ${getToken()}`
  });

  test('POST /api/reviews should create a review', async () => {
    reviewService.createReview.mockResolvedValue({
      _id: REVIEW_ID,
      rating: 5,
      comment: 'Great experience'
    });

    const response = await request(app)
      .post('/api/reviews')
      .set(tokenHeader())
      .send({
        borrowRequestId: BORROW_REQUEST_ID,
        rating: 5,
        comment: 'Great experience'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(reviewService.createReview).toHaveBeenCalledTimes(1);
  });

  test('POST should pass correct user ID and review data to service', async () => {
    reviewService.createReview.mockResolvedValue({
      _id: REVIEW_ID,
      rating: 4
    });

    const reviewData = {
      borrowRequestId: BORROW_REQUEST_ID,
      rating: 4,
      comment: 'Good experience'
    };

    await request(app)
      .post('/api/reviews')
      .set(tokenHeader())
      .send(reviewData);

    expect(reviewService.createReview).toHaveBeenCalledWith(
      USER_ID,
      expect.objectContaining(reviewData)
    );
  });

  test('POST should reject invalid review rating', async () => {
    const response = await request(app)
      .post('/api/reviews')
      .set(tokenHeader())
      .send({
        borrowRequestId: BORROW_REQUEST_ID,
        rating: 6,
        comment: 'Invalid rating'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(reviewService.createReview).not.toHaveBeenCalled();
  });

  test('POST should reject requests without authentication', async () => {
    const response = await request(app)
      .post('/api/reviews')
      .send({
        borrowRequestId: BORROW_REQUEST_ID,
        rating: 5
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
    expect(reviewService.createReview).not.toHaveBeenCalled();
  });

  test('GET /api/reviews/user/:userId should fetch user reviews', async () => {
    reviewService.getUserReviews.mockResolvedValue({
      user: { _id: REVIEWEE_ID },
      reviews: [],
      reputation: { average: 0, count: 0 }
    });

    const response = await request(app)
      .get(`/api/reviews/user/${REVIEWEE_ID}`)
      .set(tokenHeader());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(reviewService.getUserReviews).toHaveBeenCalledTimes(1);
  });

  test('GET should pass the correct user ID to review service', async () => {
    reviewService.getUserReviews.mockResolvedValue({
      user: { _id: REVIEWEE_ID },
      reviews: [],
      reputation: { average: 4.5, count: 2 }
    });

    await request(app)
      .get(`/api/reviews/user/${REVIEWEE_ID}`)
      .set(tokenHeader());

    expect(reviewService.getUserReviews).toHaveBeenCalledWith(
      REVIEWEE_ID
    );
  });

  test('GET should reject requests without authentication', async () => {
    const response = await request(app)
      .get(`/api/reviews/user/${REVIEWEE_ID}`);

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
    expect(reviewService.getUserReviews).not.toHaveBeenCalled();
  });

  test('POST should handle review service errors', async () => {
    reviewService.createReview.mockRejectedValue(
      new Error('Database failure')
    );

    const response = await request(app)
      .post('/api/reviews')
      .set(tokenHeader())
      .send({
        borrowRequestId: BORROW_REQUEST_ID,
        rating: 5,
        comment: 'Good experience'
      });

    expect(response.statusCode).toBe(500);
  });

  test('GET should handle review service errors', async () => {
    reviewService.getUserReviews.mockRejectedValue(
      new Error('Database failure')
    );

    const response = await request(app)
      .get(`/api/reviews/user/${REVIEWEE_ID}`)
      .set(tokenHeader());

    expect(response.statusCode).toBe(500);
  });
});
