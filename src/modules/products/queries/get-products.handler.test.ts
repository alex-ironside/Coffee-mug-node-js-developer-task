import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GetProductsQueryHandler } from './get-products.handler.ts';
import { GetProductsQuery } from './get-products.query.ts';
import { Database } from 'better-sqlite3';

describe('GetProductsQueryHandler', () => {
  let db: { prepare: any };
  let handler: GetProductsQueryHandler;

  beforeEach(() => {
    db = {
      prepare: vi.fn().mockReturnValue({
        all: vi.fn().mockReturnValue([
          { id: '1', name: 'Mug', description: 'A mug', price: 10, stock: 100 },
        ]),
      }),
    };
    handler = new GetProductsQueryHandler(db as unknown as Database);
  });

  it('should return a list of products', async () => {
    const query = new GetProductsQuery();
    const result = await handler.handle(query);

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Mug');
    expect(db.prepare).toHaveBeenCalledWith(expect.stringContaining('SELECT * FROM products'));
  });
});
