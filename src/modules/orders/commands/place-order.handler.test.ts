import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PlaceOrderCommandHandler } from './place-order.handler.ts';
import { PlaceOrderCommand } from './place-order.command.ts';
import { Database } from 'better-sqlite3';
import { PricingService } from '../pricing.service.ts';

describe('PlaceOrderCommandHandler', () => {
  let db: Database;
  let pricingService: PricingService;
  let handler: PlaceOrderCommandHandler;

  beforeEach(() => {
    db = {
      prepare: vi.fn().mockReturnValue({
        get: vi.fn(),
        run: vi.fn(),
      }),
      transaction: vi.fn((fn) => fn),
    } as unknown as Database;
    pricingService = {
      calculatePrice: vi.fn((unitPrice, quantity, category, date, location) => unitPrice * quantity),
    } as unknown as PricingService;
    handler = new PlaceOrderCommandHandler(db, pricingService);
  });

  it('should place an order successfully', async () => {
    const productId = '550e8400-e29b-41d4-a716-446655440001';
    const command = new PlaceOrderCommand({
      customerId: '550e8400-e29b-41d4-a716-446655440000',
      products: [
        { productId, quantity: 2 },
      ],
    });

    const product = { id: productId, price: 100, stock: 10 };
    const customer = { id: '550e8400-e29b-41d4-a716-446655440000', location: 'US' };
    const getProductStmt = { get: vi.fn().mockReturnValue(product) };
    const getCustomerStmt = { get: vi.fn().mockReturnValue(customer) };
    const updateStockStmt = { run: vi.fn() };
    const insertOrderStmt = { run: vi.fn() };
    const insertOrderItemStmt = { run: vi.fn() };

    vi.mocked(db.prepare).mockImplementation((sql: string) => {
      if (sql.includes('SELECT * FROM products')) return getProductStmt as any;
      if (sql.includes('SELECT * FROM customers')) return getCustomerStmt as any;
      if (sql.includes('UPDATE products SET stock')) return updateStockStmt as any;
      if (sql.includes('INSERT INTO orders')) return insertOrderStmt as any;
      if (sql.includes('INSERT INTO order_items')) return insertOrderItemStmt as any;
      return { get: vi.fn(), run: vi.fn() } as any;
    });

    await handler.handle(command);

    expect(updateStockStmt.run).toHaveBeenCalledWith(2, productId);
    expect(insertOrderStmt.run).toHaveBeenCalled();
    expect(insertOrderItemStmt.run).toHaveBeenCalled();
  });

  it('should throw error if product does not exist', async () => {
    const productId = '550e8400-e29b-41d4-a716-446655440002';
    const command = new PlaceOrderCommand({
      customerId: '550e8400-e29b-41d4-a716-446655440000',
      products: [
        { productId, quantity: 1 },
      ],
    });

    const customer = { id: '550e8400-e29b-41d4-a716-446655440000', location: 'US' };
    vi.mocked(db.prepare).mockImplementation((sql: string) => {
      if (sql.includes('SELECT * FROM customers')) return { get: vi.fn().mockReturnValue(customer) } as any;
      if (sql.includes('SELECT * FROM products')) return { get: vi.fn().mockReturnValue(undefined) } as any;
      return { get: vi.fn(), run: vi.fn() } as any;
    });

    await expect(handler.handle(command)).rejects.toThrow(`Product ${productId} not found`);
  });

  it('should throw error if insufficient stock', async () => {
    const productId = '550e8400-e29b-41d4-a716-446655440003';
    const command = new PlaceOrderCommand({
      customerId: '550e8400-e29b-41d4-a716-446655440000',
      products: [
        { productId, quantity: 20 },
      ],
    });

    const product = { id: productId, price: 100, stock: 10 };
    const customer = { id: '550e8400-e29b-41d4-a716-446655440000', location: 'US' };
    vi.mocked(db.prepare).mockImplementation((sql: string) => {
      if (sql.includes('SELECT * FROM customers')) return { get: vi.fn().mockReturnValue(customer) } as any;
      if (sql.includes('SELECT * FROM products')) return { get: vi.fn().mockReturnValue(product) } as any;
      return { get: vi.fn(), run: vi.fn() } as any;
    });

    await expect(handler.handle(command)).rejects.toThrow(`Insufficient stock for product ${productId}`);
  });
});
