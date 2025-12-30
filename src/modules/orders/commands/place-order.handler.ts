import { CommandHandler } from '../../../core/cqrs/interfaces.ts';
import { PlaceOrderCommand } from './place-order.command.ts';
import { placeOrderSchema } from '../order.schema.ts';
import { Database } from 'better-sqlite3';
import { randomUUID } from 'crypto';
import { PricingService } from '../pricing.service.ts';

export class PlaceOrderCommandHandler implements CommandHandler<PlaceOrderCommand> {
  constructor(
    private readonly db: Database,
    private readonly pricingService: PricingService
  ) {}

  async handle(command: PlaceOrderCommand): Promise<void> {
    const data = placeOrderSchema.parse(command.payload);

    this.db.transaction(() => {
      const customer = this.db
        .prepare('SELECT * FROM customers WHERE id = ?')
        .get(data.customerId) as any;

      if (!customer) {
        throw new Error(`Customer ${data.customerId} not found`);
      }

      let totalOrderPrice = 0;
      const orderId = randomUUID();
      const orderItems: { id: string; productId: string; quantity: number; price: number }[] = [];

      for (const item of data.products) {
        const product = this.db
          .prepare('SELECT * FROM products WHERE id = ?')
          .get(item.productId) as any;

        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product ${item.productId}`);
        }

        const itemPrice = this.pricingService.calculatePrice(
          product.price,
          item.quantity,
          product.category,
          new Date(),
          customer.location
        );
        totalOrderPrice += itemPrice;

        orderItems.push({
          id: randomUUID(),
          productId: item.productId,
          quantity: item.quantity,
          price: product.price,
        });

        this.db
          .prepare('UPDATE products SET stock = stock - ? WHERE id = ?')
          .run(item.quantity, item.productId);
      }

      this.db
        .prepare('INSERT INTO orders (id, customer_id, total_price) VALUES (?, ?, ?)')
        .run(orderId, data.customerId, totalOrderPrice);

      const insertOrderItemStmt = this.db.prepare(
        'INSERT INTO order_items (id, order_id, product_id, quantity, price) VALUES (?, ?, ?, ?, ?)'
      );

      for (const orderItem of orderItems) {
        insertOrderItemStmt.run(
          orderItem.id,
          orderId,
          orderItem.productId,
          orderItem.quantity,
          orderItem.price
        );
      }
    })();
  }
}
