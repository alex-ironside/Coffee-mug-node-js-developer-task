import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../app.ts';
import { db } from '../../infrastructure/database/sqlite.ts';
import { Product } from './product.types.ts';

describe('Product Integration Tests', () => {
  beforeEach(() => {
    db.prepare('DELETE FROM products').run();
  });

  it('should create and list products', async () => {
    const product = {
      name: 'Test Mug',
      description: 'A test coffee mug',
      price: 15.99,
      stock: 100,
      category: 'electronics',
    };

    const createResponse = await request(app).post('/products').send(product);
    expect(createResponse.status).toBe(201);

    const listResponse = await request(app).get('/products');
    expect(listResponse.status).toBe(200);
    expect(listResponse.body).toHaveLength(1);
    expect(listResponse.body[0].name).toBe(product.name);
  });

  it('should return 400 for invalid product data', async () => {
    const invalidProduct = {
      name: '',
      price: -1,
      category: 'electronics',
    };

    const response = await request(app).post('/products').send(invalidProduct);
    expect(response.status).toBe(400);
  });

  it('should restock and sell products', async () => {
    const product = {
      name: 'Stock Test Mug',
      description: 'Test description',
      price: 10,
      stock: 10,
      category: 'electronics',
    };
    await request(app).post('/products').send(product);

    const productsResponse = await request(app).get('/products');
    const createdProduct = productsResponse.body.find((p: Product) => p.name === 'Stock Test Mug');
    const productId = createdProduct.id;

    const restockResponse = await request(app).post(`/products/${productId}/restock`).send({ amount: 20 });
    expect(restockResponse.status).toBe(200);

    const afterRestockResponse = await request(app).get('/products');
    const restockedProduct = afterRestockResponse.body.find((p: Product) => p.id === productId);
    expect(restockedProduct.stock).toBe(30);

    const sellResponse = await request(app).post(`/products/${productId}/sell`).send({ amount: 15 });
    expect(sellResponse.status).toBe(200);

    const afterSellResponse = await request(app).get('/products');
    const soldProduct = afterSellResponse.body.find((p: Product) => p.id === productId);
    expect(soldProduct.stock).toBe(15);

    const overSellResponse = await request(app).post(`/products/${productId}/sell`).send({ amount: 100 });
    expect(overSellResponse.status).toBe(400);
    expect(overSellResponse.body.error).toBe('Insufficient stock');
  });
});
