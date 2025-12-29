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
import { orderRouter } from './modules/orders/order.routes.ts';
import { PlaceOrderCommandHandler } from './modules/orders/commands/place-order.handler.ts';
import { PricingService } from './modules/orders/pricing.service.ts';

config();

const app = express();
const commandBus = new CommandBus();
const queryBus = new QueryBus();
const pricingService = new PricingService();

initDb();

app.use(express.json());

commandBus.register('CreateProduct', new CreateProductCommandHandler(db));
commandBus.register('RestockProduct', new RestockProductCommandHandler(db));
commandBus.register('SellProduct', new SellProductCommandHandler(db));
commandBus.register('PlaceOrder', new PlaceOrderCommandHandler(db, pricingService));
queryBus.register('GetProducts', new GetProductsQueryHandler(db));

app.use('/products', productRouter);
app.use('/orders', orderRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

export { app, commandBus, queryBus };
