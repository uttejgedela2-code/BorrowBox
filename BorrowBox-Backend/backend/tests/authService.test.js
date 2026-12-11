
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const reviewService = require('../src/services/reviewService');
const authService = require('../src/services/authService');

jest.mock('bcryptjs');
jest.mock('../src/models/User');
jest.mock('../src/services/reviewService');

const USER_ID = 'user123';
const JWT_SECRET = 'borrowbox-test-secret';

const createUser = (overrides = {}) => ({
  _id: USER_ID,
  name: 'Test User',
  email: 'test@example.com',
  password: 'hashed-password',
  save: jest.fn().mockResolvedValue(true),
  toJSON: jest.fn().mockReturnValue({
    _id: USER_ID,
    name: 'Test User',
    email: 'test@example.com',
  }),
  ...overrides,
});

describe('Authentication Service Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    process.env.JWT_SECRET = JWT_SECRET;
    process.env.JWT_EXPIRES_IN = '7d';

    bcrypt.hash.mockResolvedValue('hashed-password');
    bcrypt.compare.mockResolvedValue(true);
    reviewService.getReputation.mockResolvedValue({
      average: 4.5,
      count: 2,
    });
  });

  afterAll(() => {
    delete process.env.JWT_SECRET;
    delete process.env.JWT_EXPIRES_IN;
  });

  // 1
  test('should normalize email to lowercase during registration', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue(createUser());

    await authService.register({
      name: 'Test User',
      email: 'TEST@EXAMPLE.COM',
      password: 'password123',
    });

    expect(User.findOne).toHaveBeenCalledWith({
      email: 'test@example.com',
    });
  });

  // 2
  test('should trim the name during registration', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue(createUser());

    await authService.register({
      name: '  Test User  ',
      email: 'test@example.com',
      password: 'password123',
    });

    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Test User',
      })
    );
  });

  // 3
  test('should throw 409 when email is already registered', async () => {
    User.findOne.mockResolvedValue(createUser());

    await expect(
      authService.register({
        name: 'Another User',
        email: 'test@example.com',
        password: 'password123',
      })
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(User.create).not.toHaveBeenCalled();
  });

  // 4
  test('should hash the password using bcrypt with salt rounds 10', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue(createUser());

    await authService.register({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });

    expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
  });

  // 5
  test('should create a user with the hashed password', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue(createUser());

    await authService.register({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });

    expect(User.create).toHaveBeenCalledWith({
      name: 'Test User',
      email: 'test@example.com',
      password: 'hashed-password',
    });
  });

  // 6
  test('should return the created user after registration', async () => {
    const user = createUser();

    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue(user);

    const result = await authService.register({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });

    expect(result.user).toBe(user);
  });

  // 7
  test('should generate a valid JWT after registration', async () => {
    const user = createUser();

    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue(user);

    const result = await authService.register({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });

    const decoded = jwt.verify(result.token, JWT_SECRET);

    expect(decoded.id).toBe(USER_ID);
  });

  // 8
  test('should normalize email during login', async () => {
    const user = createUser();

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(user),
    });

    await authService.login({
      email: '  TEST@EXAMPLE.COM  ',
      password: 'password123',
    });

    expect(User.findOne).toHaveBeenCalledWith({
      email: 'test@example.com',
    });
  });

  // 9
  test('should explicitly select the password field during login', async () => {
    const select = jest.fn().mockResolvedValue(createUser());

    User.findOne.mockReturnValue({ select });

    await authService.login({
      email: 'test@example.com',
      password: 'password123',
    });

    expect(select).toHaveBeenCalledWith('+password');
  });

  // 10
  test('should compare the supplied password with the stored hash', async () => {
    const user = createUser();

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(user),
    });

    await authService.login({
      email: 'test@example.com',
      password: 'password123',
    });

    expect(bcrypt.compare).toHaveBeenCalledWith(
      'password123',
      'hashed-password'
    );
  });

  // 11
  test('should return the user after successful login', async () => {
    const user = createUser();

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(user),
    });

    const result = await authService.login({
      email: 'test@example.com',
      password: 'password123',
    });

    expect(result.user).toBe(user);
  });

  // 12
  test('should reject login when password is incorrect', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(createUser()),
    });

    bcrypt.compare.mockResolvedValue(false);

    await expect(
      authService.login({
        email: 'test@example.com',
        password: 'wrong-password',
      })
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid email or password',
    });
  });

  // 13
  test('should reject login when user does not exist', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });

    await expect(
      authService.login({
        email: 'unknown@example.com',
        password: 'password123',
      })
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid email or password',
    });
  });

  // 14
  test('should not compare passwords when user does not exist', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });

    await expect(
      authService.login({
        email: 'unknown@example.com',
        password: 'password123',
      })
    ).rejects.toMatchObject({ statusCode: 401 });

    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  // 15
  test('should generate a valid JWT after successful login', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(createUser()),
    });

    const result = await authService.login({
      email: 'test@example.com',
      password: 'password123',
    });

    const decoded = jwt.verify(result.token, JWT_SECRET);

    expect(decoded.id).toBe(USER_ID);
  });

  // 16
  test('should throw 404 when profile user does not exist', async () => {
    User.findById.mockResolvedValue(null);

    await expect(
      authService.getProfile(USER_ID)
    ).rejects.toMatchObject({ statusCode: 404 });

    expect(reviewService.getReputation).not.toHaveBeenCalled();
  });

  // 17
  test('should fetch reputation for the requested user', async () => {
    User.findById.mockResolvedValue(createUser());

    await authService.getProfile(USER_ID);

    expect(reviewService.getReputation).toHaveBeenCalledWith(USER_ID);
  });

  // 18
  test('should return profile details with reputation', async () => {
    User.findById.mockResolvedValue(createUser());

    const reputation = { average: 4.5, count: 2 };
    reviewService.getReputation.mockResolvedValue(reputation);

    const result = await authService.getProfile(USER_ID);

    expect(result).toEqual({
      _id: USER_ID,
      name: 'Test User',
      email: 'test@example.com',
      reputation,
    });
  });

  // 19
  test('should fetch the profile using the supplied user ID', async () => {
    User.findById.mockResolvedValue(createUser());

    await authService.getProfile(USER_ID);

    expect(User.findById).toHaveBeenCalledWith(USER_ID);
  });

  // 20
  test('should throw 404 when updating a nonexistent user', async () => {
    User.findById.mockResolvedValue(null);

    await expect(
      authService.updateProfile(USER_ID, { name: 'Updated User' })
    ).rejects.toMatchObject({ statusCode: 404 });

    expect(reviewService.getReputation).not.toHaveBeenCalled();
  });

  // 21
  test('should trim whitespace from the updated name', async () => {
    const user = createUser();
    User.findById.mockResolvedValue(user);

    await authService.updateProfile(USER_ID, {
      name: '  Updated User  ',
    });

    expect(user.name).toBe('Updated User');
  });

  // 22
  test('should save the updated user profile', async () => {
    const user = createUser();
    User.findById.mockResolvedValue(user);

    await authService.updateProfile(USER_ID, {
      name: 'Updated User',
    });

    expect(user.save).toHaveBeenCalledTimes(1);
  });

  // 23
  test('should fetch the profile again after saving changes', async () => {
    const user = createUser();
    User.findById.mockResolvedValue(user);

    await authService.updateProfile(USER_ID, {
      name: 'Updated User',
    });

    expect(User.findById).toHaveBeenCalledTimes(2);
  });

  // 24
  test('should return the updated profile with reputation', async () => {
    const user = createUser({
      toJSON: jest.fn().mockReturnValue({
        _id: USER_ID,
        name: 'Updated User',
        email: 'test@example.com',
      }),
    });

    User.findById.mockResolvedValue(user);

    const reputation = { average: 5, count: 3 };
    reviewService.getReputation.mockResolvedValue(reputation);

    const result = await authService.updateProfile(USER_ID, {
      name: 'Updated User',
    });

    expect(result).toEqual({
      _id: USER_ID,
      name: 'Updated User',
      email: 'test@example.com',
      reputation,
    });
  });

  // 25
  test('should return a JWT containing the correct user ID and expiration', async () => {
    User.findOne.mockResolvedValue(null);
    const user = createUser();
    User.create.mockResolvedValue(user);

    const result = await authService.register({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });

    const decoded = jwt.verify(result.token, JWT_SECRET);

    expect(decoded.id).toBe(USER_ID);
    expect(decoded.exp).toBeGreaterThan(decoded.iat);
  });
});
