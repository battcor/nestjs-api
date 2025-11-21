import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { INestApplication, HttpStatus } from '@nestjs/common';
import { AppModule } from '../../src/app.module';
import { ProductService } from '../../src/product/product.service';

// --- Mocking Setup ---
// Mock the service to isolate the tests from the database
const mockProductService = {
  createProduct: jest.fn((dto) => ({ id: 99, ...dto })),
  searchProducts: jest.fn(() => ({
    products: [{ id: 100, name: 'Test Product', price: 50.0 }],
    total: 1,
    page: 1,
    limit: 10,
  })),
  updateProduct: jest.fn((id, dto) => ({ id, ...dto })),
  deleteProduct: jest.fn(() => true),
};
// --- End Mocking Setup ---

describe('ProductController (e2e) - Authenticated Tests', () => {
  let app: INestApplication;
  let adminToken: string; // Variable to store the JWT token

  beforeAll(async () => {
    // 1. Set up the NestJS testing module
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      // NOTE: You would typically mock the UserService/AuthService here
      // to control login credentials without hitting the real database.
      // For now, we hit the live login endpoint with known credentials.
      .overrideProvider(ProductService)
      .useValue(mockProductService)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // 2. Perform Admin Login and save the token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        username: 'admin', // Use your known admin credentials
        password: '12345', // Use your known admin credentials
      })
      .expect(HttpStatus.OK);

    // Assert the response structure and save the token
    expect(loginResponse.body.access_token).toBeDefined();
    adminToken = loginResponse.body.access_token;
  });

  // --- Authenticated Test Cases ---

  it('/products (GET) - Should return data with a valid token', () => {
    return request(app.getHttpServer())
      .get('/products')
      .set('Authorization', `Bearer ${adminToken}`) // Use the token here
      .expect(HttpStatus.OK)
      .expect((res) => {
        expect(res.body.products.length).toBe(1);
      });
  });

  it('/products (POST) - Admin should successfully create a product', () => {
    const createDto = {
      name: 'New E2E Product',
      description: 'E2E test item',
      price: 15.0,
      category: 'Test',
    };

    return request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${adminToken}`) // Use the token here
      .send(createDto)
      .expect(HttpStatus.CREATED);
  });

  it('/products/:id (DELETE) - Admin should successfully delete a product', () => {
    return request(app.getHttpServer())
      .delete('/products/5')
      .set('Authorization', `Bearer ${adminToken}`) // Use the token here
      .expect(HttpStatus.NO_CONTENT);
  });

  it('/products/:id (DELETE) - Should fail for UNAUTHORIZED access', () => {
    // Test without a token
    return request(app.getHttpServer())
      .delete('/products/6')
      .expect(HttpStatus.UNAUTHORIZED);
  });

  afterAll(async () => {
    await app.close();
  });
});
