import { Command } from '../../../core/cqrs/interfaces.ts';

export class RestockProductCommand implements Command {
  readonly type = 'RestockProduct';
  constructor(
    public readonly productId: string,
    public readonly amount: number
  ) {}
}
