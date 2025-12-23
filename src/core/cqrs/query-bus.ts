import { Query, QueryHandler } from './interfaces.js';

export class QueryBus {
  private handlers: Map<string, QueryHandler<Query, unknown>> = new Map();

  register(queryType: string, handler: QueryHandler<Query, unknown>): void {
    this.handlers.set(queryType, handler);
  }

  async execute<R>(query: Query): Promise<R> {
    const handler = this.handlers.get(query.type);
    if (!handler) {
      throw new Error(`No handler registered for query: ${query.type}`);
    }
    return (await handler.handle(query)) as R;
  }
}
