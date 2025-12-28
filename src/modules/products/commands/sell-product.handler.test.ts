import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SellProductCommandHandler } from './sell-product.handler.ts';
import { SellProductCommand } from './sell-product.command.ts';
import { Database } from 'better-sqlite3';

describe('SellProductCommandHandler', () => {
  let db: { prepare: any };
  let handler: SellProductCommandHandler;

  beforeEach(() => {
    db = {
      prepare: vi.fn().mockReturnValue({
        get: vi.fn().mockReturnValue({ stock: 100 }),
        run: vi.fn().mockReturnValue({ changes: 1 }),
      }),
    };
    handler = new SellProductCommandHandler(db as unknown as Database);
  });

  it('should decrease product stock', async () => {
    const command = new SellProductCommand('prod-1', 10);
    await handler.handle(command);

    expect(db.prepare).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE products SET stock = stock - ?')
    );
  });

  it('should throw error if amount is not positive', async () => {
    const command = new SellProductCommand('prod-1', 0);
    await expect(handler.handle(command)).rejects.toThrow('Sell amount must be positive');
  });

  it('should throw error if product not found', async () => {
    (db.prepare() as any).get.mockReturnValue(undefined);
    const command = new SellProductCommand('non-existent', 10);
    await expect(handler.handle(command)).rejects.toThrow('Product with id non-existent not found');
  });

  it('should throw error if insufficient stock', async () => {
    (db.prepare() as any).get.mockReturnValue({ stock: 5 });
    const command = new SellProductCommand('prod-1', 10);
    await expect(handler.handle(command)).rejects.toThrow('Insufficient stock');
  });
});
