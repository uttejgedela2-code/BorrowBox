
const BorrowRequest = require('../src/models/BorrowRequest');
const Item = require('../src/models/Item');
const Review = require('../src/models/Review');
const ApiError = require('../src/utils/ApiError');
const borrowService = require('../src/services/borrowService');
const { parseDate, today } = require('../src/utils/dates');
const { ITEM_STATUS, REQUEST_STATUS } = require('../src/config/constants');

jest.mock('../src/models/BorrowRequest');
jest.mock('../src/models/Item');
jest.mock('../src/models/Review');

jest.mock('../src/utils/dates', () => ({
  parseDate: jest.fn(),
  today: jest.fn(),
}));

const USER_ID = 'user123';
const OWNER_ID = 'owner456';
const ITEM_ID = 'item789';
const REQUEST_ID = 'request101';

const START_DATE = new Date('2099-01-10T00:00:00.000Z');
const END_DATE = new Date('2099-01-12T00:00:00.000Z');

const createItem = (overrides = {}) => ({
  _id: ITEM_ID,
  owner: {
    equals: (id) => String(id) === OWNER_ID,
  },
  availabilityStatus: ITEM_STATUS.AVAILABLE,
  ...overrides,
});

const createRequest = (overrides = {}) => {
  const request = {
    _id: REQUEST_ID,
    item: ITEM_ID,
    borrower: {
      equals: (id) => String(id) === USER_ID,
    },
    owner: {
      equals: (id) => String(id) === OWNER_ID,
    },
    startDate: START_DATE,
    endDate: END_DATE,
    status: REQUEST_STATUS.PENDING,
    returnedAt: null,
    save: jest.fn().mockResolvedValue(true),
    populate: jest.fn().mockResolvedValue(null),
    toObject: jest.fn().mockReturnValue({
      _id: REQUEST_ID,
      status: REQUEST_STATUS.PENDING,
    }),
    ...overrides,
  };

  request.populate.mockResolvedValue(request);
  return request;
};

describe('Borrow Service Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    today.mockReturnValue(new Date('2026-12-11T00:00:00.000Z'));

    parseDate.mockImplementation((value) => {
      if (!value || isNaN(new Date(value).getTime())) return null;
      return new Date(`${value}T00:00:00.000Z`);
    });
  });

  // 1
  test('should reject an invalid start date', async () => {
    parseDate.mockReturnValueOnce(null);

    await expect(
      borrowService.createRequest(USER_ID, {
        itemId: ITEM_ID,
        startDate: 'invalid',
        endDate: '2099-01-12',
      })
    ).rejects.toMatchObject({ statusCode: 400 });

    expect(Item.findById).not.toHaveBeenCalled();
  });

  // 2
  test('should reject an invalid end date', async () => {
    parseDate.mockReturnValueOnce(START_DATE).mockReturnValueOnce(null);

    await expect(
      borrowService.createRequest(USER_ID, {
        itemId: ITEM_ID,
        startDate: '2099-01-10',
        endDate: 'invalid',
      })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  // 3
  test('should reject a start date in the past', async () => {
    await expect(
      borrowService.createRequest(USER_ID, {
        itemId: ITEM_ID,
        startDate: '2020-01-01',
        endDate: '2020-01-02',
      })
    ).rejects.toMatchObject({ statusCode: 400 });

    expect(Item.findById).not.toHaveBeenCalled();
  });

  // 4
  test('should reject an end date before the start date', async () => {
    await expect(
      borrowService.createRequest(USER_ID, {
        itemId: ITEM_ID,
        startDate: '2099-01-12',
        endDate: '2099-01-10',
      })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  // 5
  test('should throw 404 when the requested item does not exist', async () => {
    Item.findById.mockResolvedValue(null);

    await expect(
      borrowService.createRequest(USER_ID, {
        itemId: ITEM_ID,
        startDate: '2099-01-10',
        endDate: '2099-01-12',
      })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  // 6
  test('should prevent a user from borrowing their own item', async () => {
    Item.findById.mockResolvedValue({
      _id: ITEM_ID,
      owner: { equals: (id) => String(id) === USER_ID },
      availabilityStatus: ITEM_STATUS.AVAILABLE,
    });

    await expect(
      borrowService.createRequest(USER_ID, {
        itemId: ITEM_ID,
        startDate: '2099-01-10',
        endDate: '2099-01-12',
      })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  // 7
  test('should reject borrowing when the item is unavailable', async () => {
    Item.findById.mockResolvedValue(
      createItem({ availabilityStatus: ITEM_STATUS.UNAVAILABLE })
    );

    await expect(
      borrowService.createRequest(USER_ID, {
        itemId: ITEM_ID,
        startDate: '2099-01-10',
        endDate: '2099-01-12',
      })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  // 8
  test('should prevent duplicate pending requests for the same item', async () => {
    Item.findById.mockResolvedValue(createItem());
    BorrowRequest.findOne.mockResolvedValueOnce({ _id: 'existing-request' });

    await expect(
      borrowService.createRequest(USER_ID, {
        itemId: ITEM_ID,
        startDate: '2099-01-10',
        endDate: '2099-01-12',
      })
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(BorrowRequest.create).not.toHaveBeenCalled();
  });

  // 9
  test('should reject dates overlapping an approved borrowing', async () => {
    Item.findById.mockResolvedValue(createItem());
    BorrowRequest.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ _id: 'overlapping-request' });

    await expect(
      borrowService.createRequest(USER_ID, {
        itemId: ITEM_ID,
        startDate: '2099-01-10',
        endDate: '2099-01-12',
      })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  // 10
  test('should successfully create a borrowing request', async () => {
    const item = createItem();
    const request = createRequest();

    Item.findById.mockResolvedValue(item);
    BorrowRequest.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null);
    BorrowRequest.create.mockResolvedValue(request);

    const result = await borrowService.createRequest(USER_ID, {
      itemId: ITEM_ID,
      startDate: '2099-01-10',
      endDate: '2099-01-12',
      message: 'Please keep the item ready',
    });

    expect(BorrowRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        item: ITEM_ID,
        borrower: USER_ID,
        owner: item.owner,
        message: 'Please keep the item ready',
      })
    );

    expect(result).toBe(request);
    expect(request.populate).toHaveBeenCalled();
  });

  // 11
  test('should throw 404 when approving a nonexistent request', async () => {
    BorrowRequest.findById.mockResolvedValue(null);

    await expect(
      borrowService.approveRequest(REQUEST_ID, OWNER_ID)
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  // 12
  test('should prevent a non-owner from approving a request', async () => {
    BorrowRequest.findById.mockResolvedValue(createRequest());

    await expect(
      borrowService.approveRequest(REQUEST_ID, 'other-user')
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  // 13
  test('should reject approval of a non-pending request', async () => {
    BorrowRequest.findById.mockResolvedValue(
      createRequest({ status: REQUEST_STATUS.REJECTED })
    );

    await expect(
      borrowService.approveRequest(REQUEST_ID, OWNER_ID)
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  // 14
  test('should prevent approval when another approved request overlaps', async () => {
    BorrowRequest.findById.mockResolvedValue(createRequest());
    BorrowRequest.findOne.mockResolvedValue({ _id: 'conflicting-request' });

    await expect(
      borrowService.approveRequest(REQUEST_ID, OWNER_ID)
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(BorrowRequest.findOne).toHaveBeenCalled();
  });

  // 15
  test('should successfully approve a pending request', async () => {
    const request = createRequest();

    BorrowRequest.findById.mockResolvedValue(request);
    BorrowRequest.findOne.mockResolvedValue(null);

    const result = await borrowService.approveRequest(REQUEST_ID, OWNER_ID);

    expect(request.status).toBe(REQUEST_STATUS.APPROVED);
    expect(request.save).toHaveBeenCalled();
    expect(result).toBe(request);
  });

  // 16
  test('should successfully reject a pending request', async () => {
    const request = createRequest();

    BorrowRequest.findById.mockResolvedValue(request);

    const result = await borrowService.rejectRequest(REQUEST_ID, OWNER_ID);

    expect(request.status).toBe(REQUEST_STATUS.REJECTED);
    expect(request.save).toHaveBeenCalled();
    expect(result).toBe(request);
  });

  // 17
  test('should prevent a non-owner from rejecting a request', async () => {
    BorrowRequest.findById.mockResolvedValue(createRequest());

    await expect(
      borrowService.rejectRequest(REQUEST_ID, 'other-user')
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  // 18
  test('should successfully cancel a pending request', async () => {
    const request = createRequest();

    BorrowRequest.findById.mockResolvedValue(request);

    const result = await borrowService.cancelRequest(REQUEST_ID, USER_ID);

    expect(request.status).toBe(REQUEST_STATUS.CANCELLED);
    expect(request.save).toHaveBeenCalled();
    expect(result).toBe(request);
  });

  // 19
  test('should prevent a non-borrower from cancelling a request', async () => {
    BorrowRequest.findById.mockResolvedValue(createRequest());

    await expect(
      borrowService.cancelRequest(REQUEST_ID, 'other-user')
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  // 20
  test('should successfully confirm the return of an approved item', async () => {
    const request = createRequest({
      status: REQUEST_STATUS.APPROVED,
    });

    BorrowRequest.findById.mockResolvedValue(request);

    const result = await borrowService.confirmReturn(REQUEST_ID, OWNER_ID);

    expect(request.status).toBe(REQUEST_STATUS.RETURNED);
    expect(request.returnedAt).toBeInstanceOf(Date);
    expect(request.save).toHaveBeenCalled();
    expect(result).toBe(request);
  });

  // 21
  test('should prevent a non-owner from confirming a return', async () => {
    BorrowRequest.findById.mockResolvedValue(
      createRequest({ status: REQUEST_STATUS.APPROVED })
    );

    await expect(
      borrowService.confirmReturn(REQUEST_ID, 'other-user')
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  // 22
  test('should return sent requests with the correct review flag', async () => {
    const request = createRequest({
      toObject: jest.fn().mockReturnValue({ _id: REQUEST_ID }),
    });

    BorrowRequest.find.mockReturnValue({
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockResolvedValue([request]),
    });

    Review.find.mockReturnValue({
      select: jest.fn().mockResolvedValue([
        { borrowRequest: REQUEST_ID },
      ]),
    });

    const result = await borrowService.getSentRequests(USER_ID);

    expect(BorrowRequest.find).toHaveBeenCalledWith({
      borrower: USER_ID,
    });
    expect(result[0].hasReviewed).toBe(true);
  });

  // 23
  test('should return received requests with false review flag when not reviewed', async () => {
    const request = createRequest({
      toObject: jest.fn().mockReturnValue({ _id: REQUEST_ID }),
    });

    BorrowRequest.find.mockReturnValue({
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockResolvedValue([request]),
    });

    Review.find.mockReturnValue({
      select: jest.fn().mockResolvedValue([]),
    });

    const result = await borrowService.getReceivedRequests(OWNER_ID);

    expect(BorrowRequest.find).toHaveBeenCalledWith({
      owner: OWNER_ID,
    });
    expect(result[0].hasReviewed).toBe(false);
  });

  // 24
  test('should apply a valid status filter to sent requests', async () => {
    BorrowRequest.find.mockReturnValue({
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockResolvedValue([]),
    });

    Review.find.mockReturnValue({
      select: jest.fn().mockResolvedValue([]),
    });

    await borrowService.getSentRequests(USER_ID, REQUEST_STATUS.PENDING);

    expect(BorrowRequest.find).toHaveBeenCalledWith({
      borrower: USER_ID,
      status: REQUEST_STATUS.PENDING,
    });
  });

  // 25
  test('should calculate dashboard statistics correctly', async () => {
    Item.countDocuments
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(6);

    BorrowRequest.countDocuments
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(5);

    const result = await borrowService.getDashboardStats(USER_ID);

    expect(result).toEqual({
      totalItems: 10,
      availableItems: 6,
      pendingRequests: 3,
      activeBorrowings: 2,
      completedReturns: 5,
    });

    expect(Item.countDocuments).toHaveBeenCalledTimes(2);
    expect(BorrowRequest.countDocuments).toHaveBeenCalledTimes(3);
  });
});
