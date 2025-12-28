import express from 'express';
import { config } from 'dotenv';
import { CommandBus } from './core/cqrs/command-bus.ts';
import { QueryBus } from './core/cqrs/query-bus.ts';
import { productRouter } from './modules/products/product.routes.ts';
import { CreateProductCommandHandler } from './modules/products/commands/create-product.handler.ts';
import { GetProductsQueryHandler } from './modules/products/queries/get-products.handler.ts';
import { RestockProductCommandHandler } from './modules/products/commands/restock-product.handler.ts';
import { SellProductCommandHandler } from './modules/products/commands/sell-product.handler.ts';
import { db } from './infrastructure/database/sqlite.ts';
import { initDb } from './infrastructure/database/init-db.ts';

config();

initDb();

const app = express();
app.use(express.json());

const commandBus = new CommandBus();
const queryBus = new QueryBus();

commandBus.register('CreateProduct', new CreateProductCommandHandler(db));
commandBus.register('RestockProduct', new RestockProductCommandHandler(db));
commandBus.register('SellProduct', new SellProductCommandHandler(db));
queryBus.register('GetProducts', new GetProductsQueryHandler(db));

app.use('/products', productRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

export { app, commandBus, queryBus };
