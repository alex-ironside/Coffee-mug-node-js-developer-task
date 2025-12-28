import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RestockProductCommandHandler } from './restock-product.handler.ts';
import { RestockProductCommand } from './restock-product.command.ts';
import { Database } from 'better-sqlite3';

describe('RestockProductCommandHandler', () => {
  let db: { prepare: any };
  let handler: RestockProductCommandHandler;

  beforeEach(() => {
    db = {
      prepare: vi.fn().mockReturnValue({
        run: vi.fn().mockReturnValue({ changes: 1 }),
      }),
    };
    handler = new RestockProductCommandHandler(db as unknown as Database);
  });

  it('should increase product stock', async () => {
    const command = new RestockProductCommand('prod-1', 10);
    await handler.handle(command);

    expect(db.prepare).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE products SET stock = stock + ?')
    );
  });

  it('should throw error if amount is not positive', async () => {
    const command = new RestockProductCommand('prod-1', 0);
    await expect(handler.handle(command)).rejects.toThrow('Restock amount must be positive');
  });

  it('should throw error if product not found', async () => {
    (db.prepare() as any).run.mockReturnValue({ changes: 0 });
    const command = new RestockProductCommand('non-existent', 10);
    await expect(handler.handle(command)).rejects.toThrow('Product with id non-existent not found');
  });
});
