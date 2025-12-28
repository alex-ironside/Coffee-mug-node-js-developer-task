import { CommandHandler } from '../../../core/cqrs/interfaces.ts';
import { RestockProductCommand } from './restock-product.command.ts';
import { Database } from 'better-sqlite3';

export class RestockProductCommandHandler implements CommandHandler<RestockProductCommand> {
  constructor(private readonly db: Database) {}

  async handle(command: RestockProductCommand): Promise<void> {
    if (command.amount <= 0) {
      throw new Error('Restock amount must be positive');
    }

    const stmt = this.db.prepare(
      'UPDATE products SET stock = stock + ? WHERE id = ?'
    );

    const result = stmt.run(command.amount, command.productId);

    if (result.changes === 0) {
      throw new Error(`Product with id ${command.productId} not found`);
    }
  }
}
