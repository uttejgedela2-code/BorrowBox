
const Item = require('../src/models/Item');
const BorrowRequest = require('../src/models/BorrowRequest');
const reviewService = require('../src/services/reviewService');
const itemService = require('../src/services/itemService');
const { today } = require('../src/utils/dates');
const { CATEGORIES, ITEM_STATUS, REQUEST_STATUS } = require('../src/config/constants');

jest.mock('../src/models/Item');
jest.mock('../src/models/BorrowRequest');
jest.mock('../src/services/reviewService');

jest.mock('../src/utils/dates', () => ({
  today: jest.fn(),
}));

const USER_ID = 'user123';
const OWNER_ID = 'owner456';
const ITEM_ID = 'item789';

const createItemRecord = (overrides = {}) => ({
  _id: ITEM_ID,
  name: 'Electric Drill',
  description: 'A useful electric drill for home projects',
  category: CATEGORIES[0],
  imageUrl: 'https://example.com/drill.jpg',
  availabilityStatus: ITEM_STATUS.AVAILABLE,
  owner: {
    _id: OWNER_ID,
    equals: (id) => String(id) === OWNER_ID,
  },
  save: jest.fn().mockResolvedValue(true),
  deleteOne: jest.fn().mockResolvedValue(true),
  toObject: jest.fn().mockReturnValue({
    _id: ITEM_ID,
    name: 'Electric Drill',
  }),
  ...overrides,
});

const createFindChain = (result = []) => ({
  populate: jest.fn().mockReturnThis(),
  sort: jest.fn().mockReturnThis(),
  limit: jest.fn().mockResolvedValue(result),
});

describe('Item Service Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    today.mockReturnValue(new Date('2026-12-11T00:00:00.000Z'));
  });

  // 1
  test('should list only available items by default', async () => {
    Item.find.mockReturnValue(createFindChain([]));

    await itemService.getItems({});

    expect(Item.find).toHaveBeenCalledWith({
      availabilityStatus: ITEM_STATUS.AVAILABLE,
    });
  });

  // 2
  test('should include unavailable items when status is all', async () => {
    Item.find.mockReturnValue(createFindChain([]));

    await itemService.getItems({ status: 'all' });

    expect(Item.find).toHaveBeenCalledWith({});
  });

  // 3
  test('should filter items by a valid category', async () => {
    Item.find.mockReturnValue(createFindChain([]));

    await itemService.getItems({ category: CATEGORIES[0] });

    expect(Item.find).toHaveBeenCalledWith({
      availabilityStatus: ITEM_STATUS.AVAILABLE,
      category: CATEGORIES[0],
    });
  });

  // 4
  test('should ignore an invalid category', async () => {
    Item.find.mockReturnValue(createFindChain([]));

    await itemService.getItems({ category: 'InvalidCategory' });

    expect(Item.find).toHaveBeenCalledWith({
      availabilityStatus: ITEM_STATUS.AVAILABLE,
    });
  });

  // 5
  test('should search item names and descriptions', async () => {
    Item.find.mockReturnValue(createFindChain([]));

    await itemService.getItems({ search: 'drill' });

    const filter = Item.find.mock.calls[0][0];

    expect(filter.$or).toHaveLength(2);
    expect(filter.$or[0].name).toBeInstanceOf(RegExp);
    expect(filter.$or[1].description).toBeInstanceOf(RegExp);
    expect(filter.$or[0].name.test('Electric Drill')).toBe(true);
  });

  // 6
  test('should trim whitespace from search text', async () => {
    Item.find.mockReturnValue(createFindChain([]));

    await itemService.getItems({ search: '  drill  ' });

    const filter = Item.find.mock.calls[0][0];

    expect(filter.$or[0].name.source).toBe('drill');
  });

  // 7
  test('should ignore an empty search string', async () => {
    Item.find.mockReturnValue(createFindChain([]));

    await itemService.getItems({ search: '   ' });

    expect(Item.find).toHaveBeenCalledWith({
      availabilityStatus: ITEM_STATUS.AVAILABLE,
    });
  });

  // 8
  test('should populate owner and sort listings by newest first', async () => {
    const chain = createFindChain([]);
    Item.find.mockReturnValue(chain);

    await itemService.getItems({});

    expect(chain.populate).toHaveBeenCalledWith('owner', 'name');
    expect(chain.sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  // 9
  test('should limit item listings to 100 results', async () => {
    const chain = createFindChain([]);
    Item.find.mockReturnValue(chain);

    await itemService.getItems({});

    expect(chain.limit).toHaveBeenCalledWith(100);
  });

  // 10
  test('should fetch only the logged-in user items', async () => {
    Item.find.mockReturnValue(createFindChain([]));

    await itemService.getMyItems(USER_ID);

    expect(Item.find).toHaveBeenCalledWith({ owner: USER_ID });
  });

  // 11
  test('should populate owner and sort personal items by newest first', async () => {
    const chain = createFindChain([]);
    Item.find.mockReturnValue(chain);

    await itemService.getMyItems(USER_ID);

    expect(chain.populate).toHaveBeenCalledWith('owner', 'name');
    expect(chain.sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  // 12
  test('should throw 404 when an item does not exist', async () => {
    Item.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(null),
    });

    await expect(
      itemService.getItemById(ITEM_ID)
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  // 13
  test('should fetch upcoming approved bookings for an item', async () => {
    const item = createItemRecord();

    Item.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(item),
    });

    BorrowRequest.find.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockResolvedValue([]),
    });

    reviewService.getReputation.mockResolvedValue({ average: 4, count: 2 });

    await itemService.getItemById(ITEM_ID);

    expect(BorrowRequest.find).toHaveBeenCalledWith({
      item: ITEM_ID,
      status: REQUEST_STATUS.APPROVED,
      endDate: { $gte: today() },
    });
  });

  // 14
  test('should select booking start and end dates', async () => {
    const item = createItemRecord();
    const bookingChain = {
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockResolvedValue([]),
    };

    Item.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(item),
    });

    BorrowRequest.find.mockReturnValue(bookingChain);
    reviewService.getReputation.mockResolvedValue({ average: 0, count: 0 });

    await itemService.getItemById(ITEM_ID);

    expect(bookingChain.select).toHaveBeenCalledWith('startDate endDate');
    expect(bookingChain.sort).toHaveBeenCalledWith({ startDate: 1 });
  });

  // 15
  test('should fetch the item owner reputation', async () => {
    const item = createItemRecord();
    const reputation = { average: 4.8, count: 5 };

    Item.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(item),
    });

    BorrowRequest.find.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockResolvedValue([]),
    });

    reviewService.getReputation.mockResolvedValue(reputation);

    const result = await itemService.getItemById(ITEM_ID);

    expect(reviewService.getReputation).toHaveBeenCalledWith(OWNER_ID);
    expect(result.ownerReputation).toEqual(reputation);
  });

  // 16
  test('should return item details with bookings and reputation', async () => {
    const item = createItemRecord();
    const bookings = [{ startDate: new Date('2099-01-10') }];
    const reputation = { average: 4.5, count: 2 };

    Item.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(item),
    });

    BorrowRequest.find.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockResolvedValue(bookings),
    });

    reviewService.getReputation.mockResolvedValue(reputation);

    const result = await itemService.getItemById(ITEM_ID);

    expect(result).toEqual({
      _id: ITEM_ID,
      name: 'Electric Drill',
      bookings,
      ownerReputation: reputation,
    });
  });

  // 17
  test('should create an item with the logged-in user as owner', async () => {
    const data = {
      name: 'Projector',
      description: 'A projector for presentations',
      category: CATEGORIES[0],
      imageUrl: 'https://example.com/projector.jpg',
      availabilityStatus: ITEM_STATUS.AVAILABLE,
    };

    Item.create.mockResolvedValue(data);

    await itemService.createItem(USER_ID, data);

    expect(Item.create).toHaveBeenCalledWith({
      ...data,
      owner: USER_ID,
    });
  });

  // 18
  test('should return the newly created item', async () => {
    const createdItem = { _id: ITEM_ID, name: 'Projector' };
    Item.create.mockResolvedValue(createdItem);

    const result = await itemService.createItem(USER_ID, {
      name: 'Projector',
    });

    expect(result).toBe(createdItem);
  });

  // 19
  test('should throw 404 when updating a nonexistent item', async () => {
    Item.findById.mockResolvedValue(null);

    await expect(
      itemService.updateItem(ITEM_ID, OWNER_ID, { name: 'Updated name' })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  // 20
  test('should prevent a non-owner from updating an item', async () => {
    Item.findById.mockResolvedValue(createItemRecord());

    await expect(
      itemService.updateItem(ITEM_ID, 'other-user', { name: 'Updated name' })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  // 21
  test('should update allowed item fields', async () => {
    const item = createItemRecord();
    Item.findById.mockResolvedValue(item);

    await itemService.updateItem(ITEM_ID, OWNER_ID, {
      name: 'Updated Drill',
      description: 'Updated description',
      category: CATEGORIES[0],
      imageUrl: 'https://example.com/new.jpg',
      availabilityStatus: ITEM_STATUS.AVAILABLE,
    });

    expect(item.name).toBe('Updated Drill');
    expect(item.description).toBe('Updated description');
    expect(item.category).toBe(CATEGORIES[0]);
    expect(item.imageUrl).toBe('https://example.com/new.jpg');
    expect(item.save).toHaveBeenCalled();
  });

  // 22
  test('should ignore fields that are not allowed for updates', async () => {
    const item = createItemRecord();
    Item.findById.mockResolvedValue(item);

    await itemService.updateItem(ITEM_ID, OWNER_ID, {
      owner: 'other-owner',
      unknownField: 'unexpected value',
    });

    expect(item.owner.equals(OWNER_ID)).toBe(true);
    expect(item.unknownField).toBeUndefined();
  });

  // 23
  test('should throw 404 when deleting a nonexistent item', async () => {
    Item.findById.mockResolvedValue(null);

    await expect(
      itemService.deleteItem(ITEM_ID, OWNER_ID)
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  // 24
  test('should prevent a non-owner from deleting an item', async () => {
    Item.findById.mockResolvedValue(createItemRecord());

    await expect(
      itemService.deleteItem(ITEM_ID, 'other-user')
    ).rejects.toMatchObject({ statusCode: 403 });

    expect(BorrowRequest.findOne).not.toHaveBeenCalled();
  });

  // 25
  test('should prevent deletion during active borrowing and delete related requests otherwise', async () => {
    const item = createItemRecord();
    Item.findById.mockResolvedValue(item);

    BorrowRequest.findOne.mockResolvedValueOnce({
      _id: 'active-request',
    });

    await expect(
      itemService.deleteItem(ITEM_ID, OWNER_ID)
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(BorrowRequest.deleteMany).not.toHaveBeenCalled();
    expect(item.deleteOne).not.toHaveBeenCalled();

    BorrowRequest.findOne.mockResolvedValueOnce(null);
    BorrowRequest.deleteMany.mockResolvedValue({ deletedCount: 2 });

    await itemService.deleteItem(ITEM_ID, OWNER_ID);

    expect(BorrowRequest.deleteMany).toHaveBeenCalledWith({
      item: ITEM_ID,
    });
    expect(item.deleteOne).toHaveBeenCalled();
  });
});
