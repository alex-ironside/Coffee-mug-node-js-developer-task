import { Query } from '../../../core/cqrs/interfaces.ts';

export class GetProductsQuery implements Query {
  readonly type = 'GetProducts';
}
