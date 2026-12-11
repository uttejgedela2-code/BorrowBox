
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const { CATEGORIES } = require('../src/config/constants');

jest.mock('../src/services/itemService', () => ({
  getItems: jest.fn(),
  getMyItems: jest.fn(),
  getItemById: jest.fn(),
  createItem: jest.fn(),
  updateItem: jest.fn(),
  deleteItem: jest.fn()
}));

jest.mock('../src/models/User');

const itemService = require('../src/services/itemService');
const app = require('../src/app');

const USER_ID = '507f1f77bcf86cd799439011';
const ITEM_ID = '507f1f77bcf86cd799439012';

describe('BorrowBox Item APIs', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    process.env.JWT_SECRET = 'test-secret-key';

    User.findById.mockResolvedValue({
      _id: USER_ID
    });
  });

  const getToken = () =>
    jwt.sign({ id: USER_ID }, process.env.JWT_SECRET);

  const authRequest = () => ({
    Authorization: `Bearer ${getToken()}`
  });

  test('GET /api/items should return available items', async () => {
    itemService.getItems.mockResolvedValue([
      { name: 'Drill Machine' }
    ]);

    const response = await request(app)
      .get('/api/items')
      .set(authRequest());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(itemService.getItems).toHaveBeenCalledTimes(1);
  });

  test('GET /api/items/mine should return logged-in user items', async () => {
    itemService.getMyItems.mockResolvedValue([
      { name: 'Projector' }
    ]);

    const response = await request(app)
      .get('/api/items/mine')
      .set(authRequest());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(itemService.getMyItems).toHaveBeenCalledWith(USER_ID);
  });

  test('POST /api/items should create an item', async () => {
    const itemData = {
      name: 'Drill Machine',
      description: 'A useful electric drill for home projects',
      category: CATEGORIES[0]
    };

    itemService.createItem.mockResolvedValue(itemData);

    const response = await request(app)
      .post('/api/items')
      .set(authRequest())
      .send(itemData);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(itemService.createItem).toHaveBeenCalledWith(
      USER_ID,
      itemData
    );
  });

  test('POST /api/items should reject invalid item data', async () => {
    const response = await request(app)
      .post('/api/items')
      .set(authRequest())
      .send({ name: '' });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(itemService.createItem).not.toHaveBeenCalled();
  });

  test('GET /api/items/:id should return item details', async () => {
    itemService.getItemById.mockResolvedValue({
      name: 'Projector'
    });

    const response = await request(app)
      .get(`/api/items/${ITEM_ID}`)
      .set(authRequest());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(itemService.getItemById).toHaveBeenCalledWith(ITEM_ID);
  });

  test('PUT /api/items/:id should update an item', async () => {
    const updateData = { name: 'Updated Projector' };

    itemService.updateItem.mockResolvedValue(updateData);

    const response = await request(app)
      .put(`/api/items/${ITEM_ID}`)
      .set(authRequest())
      .send(updateData);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(itemService.updateItem).toHaveBeenCalledWith(
      ITEM_ID,
      USER_ID,
      updateData
    );
  });

  test('PUT /api/items/:id should reject an empty update', async () => {
    const response = await request(app)
      .put(`/api/items/${ITEM_ID}`)
      .set(authRequest())
      .send({});

    expect(response.statusCode).toBe(400);
    expect(itemService.updateItem).not.toHaveBeenCalled();
  });

  test('DELETE /api/items/:id should delete an item', async () => {
    itemService.deleteItem.mockResolvedValue();

    const response = await request(app)
      .delete(`/api/items/${ITEM_ID}`)
      .set(authRequest());

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(itemService.deleteItem).toHaveBeenCalledWith(
      ITEM_ID,
      USER_ID
    );
  });

  test('GET /api/items should reject requests without a token', async () => {
    const response = await request(app).get('/api/items');

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });
});
