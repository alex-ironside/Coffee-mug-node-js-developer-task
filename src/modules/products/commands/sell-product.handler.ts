import { CommandHandler } from '../../../core/cqrs/interfaces.ts';
import { SellProductCommand } from './sell-product.command.ts';
import { Database } from 'better-sqlite3';

export class SellProductCommandHandler implements CommandHandler<SellProductCommand> {
  constructor(private readonly db: Database) {}

  async handle(command: SellProductCommand): Promise<void> {
    if (command.amount <= 0) {
      throw new Error('Sell amount must be positive');
    }

    const product = this.db.prepare('SELECT stock FROM products WHERE id = ?').get(command.productId) as { stock: number } | undefined;

    if (!product) {
      throw new Error(`Product with id ${command.productId} not found`);
    }

    if (product.stock < command.amount) {
      throw new Error('Insufficient stock');
    }

    const stmt = this.db.prepare(
      'UPDATE products SET stock = stock - ? WHERE id = ?'
    );

    stmt.run(command.amount, command.productId);
  }
}
