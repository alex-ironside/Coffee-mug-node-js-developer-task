export interface Command {
  readonly type: string;
}

export interface CommandHandler<T extends Command = Command> {
  handle(command: T): Promise<void>;
}

export interface Query {
  readonly type: string;
}

export interface QueryHandler<T extends Query = Query, R = unknown> {
  handle(query: T): Promise<R>;
}
