import { QueryHandler } from '../../../core/cqrs/interfaces.ts';
import { GetProductsQuery } from './get-products.query.ts';
import { Product } from '../product.types.ts';
import { Database } from 'better-sqlite3';

export class GetProductsQueryHandler implements QueryHandler<GetProductsQuery, Product[]> {
  constructor(private readonly db: Database) {}

  async handle(_query: GetProductsQuery): Promise<Product[]> {
    const stmt = this.db.prepare('SELECT * FROM products');
    return stmt.all() as Product[];
  }
}
