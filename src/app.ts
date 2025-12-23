import express from 'express';
import dotenv from 'dotenv';
import { CommandBus } from './core/cqrs/command-bus.js';
import { QueryBus } from './core/cqrs/query-bus.js';

dotenv.config();

const app = express();
app.use(express.json());

const commandBus = new CommandBus();
const queryBus = new QueryBus();

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

export { app, commandBus, queryBus };
