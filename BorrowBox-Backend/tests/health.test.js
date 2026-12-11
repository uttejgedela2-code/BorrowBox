
const request = require('supertest');
const app = require('../src/app');

describe('BorrowBox Health API', () => {

  test('GET /api/health should return status 200', async () => {

    const response = await request(app).get('/api/health');

    expect(response.statusCode).toBe(200);

    expect(response.body).toEqual({
      success: true,
      message: 'BorrowBox API is running',
      data: null
    });

  });

});
