import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CreateProductCommandHandler } from './create-product.handler.ts';
import { CreateProductCommand } from './create-product.command.ts';
import { Database } from 'better-sqlite3';

describe('CreateProductCommandHandler', () => {
  let db: { prepare: any };
  let handler: CreateProductCommandHandler;

  beforeEach(() => {
    db = {
      prepare: vi.fn().mockReturnValue({
        run: vi.fn().mockReturnValue({ lastInsertRowid: '1' }),
      }),
    };
    handler = new CreateProductCommandHandler(db as unknown as Database);
  });

  it('should create a product and persist it to the database', async () => {
    const payload = {
      name: 'Coffee Mug',
      description: 'A beautiful mug',
      price: 15,
      stock: 100,
      category: 'home',
    };
    const command = new CreateProductCommand(payload);

    await handler.handle(command);

    expect(db.prepare).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO products')
    );
  });

  it('should throw error if validation fails', async () => {
    const payload = {
      name: '',
      description: 'A beautiful mug',
      price: -15,
      stock: 100,
      category: 'home',
    };
    const command = new CreateProductCommand(payload);

    await expect(handler.handle(command)).rejects.toThrow();
  });
});
