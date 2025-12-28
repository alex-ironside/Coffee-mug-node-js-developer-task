import { Command } from '../../../core/cqrs/interfaces.ts';

export class SellProductCommand implements Command {
  readonly type = 'SellProduct';
  constructor(
    public readonly productId: string,
    public readonly amount: number
  ) {}
}
