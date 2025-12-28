import { describe, it, expect, vi } from 'vitest';
import { CommandBus } from './command-bus.ts';
import { QueryBus } from './query-bus.ts';
import { Command, CommandHandler, Query, QueryHandler } from './interfaces.ts';

describe('CQRS Infrastructure', () => {
  it('should execute a command', async () => {
    const bus = new CommandBus();
    const command: Command = { type: 'TestCommand' };
    const handler: CommandHandler = {
      handle: vi.fn().mockResolvedValue(undefined),
    };

    bus.register('TestCommand', handler);
    await bus.execute(command);

    expect(handler.handle).toHaveBeenCalledWith(command);
  });

  it('should execute a query and return a result', async () => {
    const bus = new QueryBus();
    const query: Query = { type: 'TestQuery' };
    const handler: QueryHandler<Query, string> = {
      handle: vi.fn().mockResolvedValue('test-result'),
    };

    bus.register('TestQuery', handler);
    const result = await bus.execute<string>(query);

    expect(handler.handle).toHaveBeenCalledWith(query);
    expect(result).toBe('test-result');
  });

  it('should throw error if no handler is registered', async () => {
    const bus = new CommandBus();
    await expect(bus.execute({ type: 'Unknown' })).rejects.toThrow();
  });
});
