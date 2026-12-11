
const mongoose = require('mongoose');

jest.mock('../src/models/Review');
jest.mock('../src/models/BorrowRequest');
jest.mock('../src/models/User');

const Review = require('../src/models/Review');
const BorrowRequest = require('../src/models/BorrowRequest');
const User = require('../src/models/User');

const {
  getReputation,
  createReview,
  getUserReviews
} = require('../src/services/reviewService');

const { REQUEST_STATUS } = require('../src/config/constants');

const USER_ID = '507f1f77bcf86cd799439011';
const OWNER_ID = '507f1f77bcf86cd799439012';
const REQUEST_ID = '507f1f77bcf86cd799439013';
const ITEM_ID = '507f1f77bcf86cd799439014';

describe('Review Service Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createBorrowRequest = ({
    borrowerId = USER_ID,
    ownerId = OWNER_ID,
    status = REQUEST_STATUS.RETURNED
  } = {}) => ({
    _id: new mongoose.Types.ObjectId(REQUEST_ID),
    borrower: new mongoose.Types.ObjectId(borrowerId),
    owner: new mongoose.Types.ObjectId(ownerId),
    item: new mongoose.Types.ObjectId(ITEM_ID),
    status
  });

  test('should throw 404 when borrow request does not exist', async () => {
    BorrowRequest.findById.mockResolvedValue(null);

    await expect(
      createReview(USER_ID, {
        borrowRequestId: REQUEST_ID,
        rating: 5
      })
    ).rejects.toMatchObject({
      statusCode: 404,
      message: 'Borrow request not found'
    });

    expect(Review.create).not.toHaveBeenCalled();
  });

  test('should throw 403 when user did not participate in borrowing', async () => {
    BorrowRequest.findById.mockResolvedValue(
      createBorrowRequest()
    );

    await expect(
      createReview('507f1f77bcf86cd799439099', {
        borrowRequestId: REQUEST_ID,
        rating: 5
      })
    ).rejects.toMatchObject({
      statusCode: 403
    });

    expect(Review.create).not.toHaveBeenCalled();
  });

  test('should throw 400 when item is not returned', async () => {
    BorrowRequest.findById.mockResolvedValue(
      createBorrowRequest({ status: 'pending' })
    );

    await expect(
      createReview(USER_ID, {
        borrowRequestId: REQUEST_ID,
        rating: 5
      })
    ).rejects.toMatchObject({
      statusCode: 400
    });

    expect(Review.create).not.toHaveBeenCalled();
  });

  test('should throw 409 when user already reviewed the borrowing', async () => {
    BorrowRequest.findById.mockResolvedValue(
      createBorrowRequest()
    );

    Review.findOne.mockResolvedValue({
      _id: 'existing-review'
    });

    await expect(
      createReview(USER_ID, {
        borrowRequestId: REQUEST_ID,
        rating: 5
      })
    ).rejects.toMatchObject({
      statusCode: 409
    });

    expect(Review.create).not.toHaveBeenCalled();
  });

  test('borrower should be able to review the owner', async () => {
    BorrowRequest.findById.mockResolvedValue(
      createBorrowRequest()
    );

    Review.findOne.mockResolvedValue(null);

    const createdReview = {
      _id: 'new-review',
      rating: 5
    };

    Review.create.mockResolvedValue(createdReview);

    const result = await createReview(USER_ID, {
      borrowRequestId: REQUEST_ID,
      rating: 5,
      comment: 'Great experience'
    });

    expect(result).toEqual(createdReview);

    expect(Review.create).toHaveBeenCalledWith({
      reviewer: USER_ID,
      reviewee: new mongoose.Types.ObjectId(OWNER_ID),
      item: new mongoose.Types.ObjectId(ITEM_ID),
      borrowRequest: new mongoose.Types.ObjectId(REQUEST_ID),
      rating: 5,
      comment: 'Great experience'
    });
  });

  test('owner should be able to review the borrower', async () => {
    BorrowRequest.findById.mockResolvedValue(
      createBorrowRequest()
    );

    Review.findOne.mockResolvedValue(null);
    Review.create.mockResolvedValue({ rating: 4 });

    await createReview(OWNER_ID, {
      borrowRequestId: REQUEST_ID,
      rating: 4,
      comment: 'Good borrower'
    });

    expect(Review.create).toHaveBeenCalledWith(
      expect.objectContaining({
        reviewer: OWNER_ID,
        reviewee: new mongoose.Types.ObjectId(USER_ID),
        rating: 4
      })
    );
  });

  test('should calculate reputation correctly', async () => {
    Review.aggregate.mockResolvedValue([
      {
        average: 4.26,
        count: 5
      }
    ]);

    const result = await getReputation(USER_ID);

    expect(result).toEqual({
      average: 4.3,
      count: 5
    });

    expect(Review.aggregate).toHaveBeenCalledTimes(1);
    expect(Review.aggregate).toHaveBeenCalledWith([
      {
        $match: {
          reviewee: new mongoose.Types.ObjectId(USER_ID)
        }
      },
      {
        $group: {
          _id: '$reviewee',
          average: { $avg: '$rating' },
          count: { $sum: 1 }
        }
      }
    ]);
  });

  test('should return zero reputation when no reviews exist', async () => {
    Review.aggregate.mockResolvedValue([]);

    const result = await getReputation(USER_ID);

    expect(result).toEqual({
      average: 0,
      count: 0
    });
  });

  test('should throw 404 when requested user does not exist', async () => {
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue(null)
    });

    await expect(
      getUserReviews(USER_ID)
    ).rejects.toMatchObject({
      statusCode: 404,
      message: 'User not found'
    });
  });

  test('should fetch user reviews and reputation', async () => {
    const user = {
      _id: USER_ID,
      name: 'Test User'
    };

    const reviews = [
      { rating: 5 },
      { rating: 4 }
    ];

    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue(user)
    });

    const sort = jest.fn().mockResolvedValue(reviews);
    const populate = jest.fn().mockReturnThis();

    Review.find.mockReturnValue({
      populate,
      sort
    });

    Review.aggregate.mockResolvedValue([
      {
        average: 4.5,
        count: 2
      }
    ]);

    const result = await getUserReviews(USER_ID);

    expect(result.user).toEqual(user);
    expect(result.reviews).toEqual(reviews);
    expect(result.reputation).toEqual({
      average: 4.5,
      count: 2
    });

    expect(User.findById).toHaveBeenCalledWith(USER_ID);
    expect(populate).toHaveBeenNthCalledWith(1, 'reviewer', 'name');
    expect(populate).toHaveBeenNthCalledWith(2, 'item', 'name');
    expect(sort).toHaveBeenCalledWith({
      createdAt: -1
    });
  });
});
