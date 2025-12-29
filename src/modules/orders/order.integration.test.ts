import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../app.ts';
import { db } from '../../infrastructure/database/sqlite.ts';
import { randomUUID } from 'crypto';

describe('Order Integration Tests', () => {
  beforeEach(() => {
    db.prepare('DELETE FROM order_items').run();
    db.prepare('DELETE FROM orders').run();
    db.prepare('DELETE FROM products').run();
  });

  it('should place an order via API', async () => {
    const productId = randomUUID();
    db.prepare('INSERT INTO products (id, name, description, price, stock) VALUES (?, ?, ?, ?, ?)')
      .run(productId, 'Test Product', 'Description', 100, 10);

    const orderData = {
      customerId: randomUUID(),
      items: [
        { productId, quantity: 2 },
      ],
    };

    const response = await request(app)
      .post('/orders')
      .send(orderData);

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Order placed successfully');

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId) as any;
    expect(product.stock).toBe(8);

    const order = db.prepare('SELECT * FROM orders').get() as any;
    expect(order).toBeDefined();
    expect(order.total_price).toBe(200);

    const orderItem = db.prepare('SELECT * FROM order_items').get() as any;
    expect(orderItem).toBeDefined();
    expect(orderItem.product_id).toBe(productId);
    expect(orderItem.quantity).toBe(2);
  });

  it('should apply 10% discount for 5 units via API', async () => {
    const productId = randomUUID();
    db.prepare('INSERT INTO products (id, name, description, price, stock) VALUES (?, ?, ?, ?, ?)')
      .run(productId, 'Discount Product', 'Description', 100, 10);

    const orderData = {
      customerId: randomUUID(),
      items: [
        { productId, quantity: 5 },
      ],
    };

    const response = await request(app)
      .post('/orders')
      .send(orderData);

    expect(response.status).toBe(201);
    const order = db.prepare('SELECT * FROM orders').get() as any;
    expect(order.total_price).toBe(450); // 100 * 5 * 0.9
  });

  it('should return 400 if stock is insufficient', async () => {
    const productId = randomUUID();
    db.prepare('INSERT INTO products (id, name, description, price, stock) VALUES (?, ?, ?, ?, ?)')
      .run(productId, 'Test Product', 'Description', 100, 1);

    const orderData = {
      customerId: randomUUID(),
      items: [
        { productId, quantity: 2 },
      ],
    };

    const response = await request(app)
      .post('/orders')
      .send(orderData);

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Insufficient stock');
  });
});
