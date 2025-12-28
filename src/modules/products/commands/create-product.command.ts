import { Command } from '../../../core/cqrs/interfaces.ts';
import { CreateProductDto } from '../product.types.ts';

export class CreateProductCommand implements Command {
  readonly type = 'CreateProduct';
  constructor(public readonly payload: CreateProductDto) {}
}
