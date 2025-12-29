import { Command } from '../../../core/cqrs/interfaces.ts';
import { PlaceOrderDto } from '../order.types.ts';

export class PlaceOrderCommand implements Command {
  readonly type = 'PlaceOrder';
  constructor(readonly payload: PlaceOrderDto) {}
}
