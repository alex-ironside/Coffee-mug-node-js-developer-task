import { Command, CommandHandler } from './interfaces.ts';

export class CommandBus {
  private handlers: Map<string, CommandHandler<Command>> = new Map();

  register(commandType: string, handler: CommandHandler<Command>): void {
    this.handlers.set(commandType, handler);
  }

  async execute(command: Command): Promise<void> {
    const handler = this.handlers.get(command.type);
    if (!handler) {
      throw new Error(`No handler registered for command: ${command.type}`);
    }
    await handler.handle(command);
  }
}
