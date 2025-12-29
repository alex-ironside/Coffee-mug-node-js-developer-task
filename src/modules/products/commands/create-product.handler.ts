import { CommandHandler } from '../../../core/cqrs/interfaces.ts';
import { CreateProductCommand } from './create-product.command.ts';
import { productSchema } from '../product.schema.ts';
import { Database } from 'better-sqlite3';
import { randomUUID } from 'crypto';

export class CreateProductCommandHandler implements CommandHandler<CreateProductCommand> {
  constructor(private readonly db: Database) {}

  async handle(command: CreateProductCommand): Promise<void> {
    const data = productSchema.parse(command.payload);
    const id = randomUUID();

    const stmt = this.db.prepare(
      'INSERT INTO products (id, name, description, price, stock, category) VALUES (?, ?, ?, ?, ?, ?)'
    );

    stmt.run(id, data.name, data.description, data.price, data.stock, data.category);
  }
}
