import { Router } from 'express';
import { commandBus, queryBus } from '../../app.ts';
import { CreateProductCommand } from './commands/create-product.command.ts';
import { RestockProductCommand } from './commands/restock-product.command.ts';
import { SellProductCommand } from './commands/sell-product.command.ts';
import { GetProductsQuery } from './queries/get-products.query.ts';
import { Product } from './product.types.ts';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const command = new CreateProductCommand(req.body);
    await commandBus.execute(command);
    res.status(201).send();
  } catch (error: unknown) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.post('/:id/restock', async (req, res) => {
  try {
    const { amount } = req.body;
    const command = new RestockProductCommand(req.params.id, amount);
    await commandBus.execute(command);
    res.status(200).send();
  } catch (error: unknown) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.post('/:id/sell', async (req, res) => {
  try {
    const { amount } = req.body;
    const command = new SellProductCommand(req.params.id, amount);
    await commandBus.execute(command);
    res.status(200).send();
  } catch (error: unknown) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.get('/', async (_req, res) => {
  try {
    const query = new GetProductsQuery();
    const products = await queryBus.execute<Product[]>(query);
    res.json(products);
  } catch (error: unknown) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

export { router as productRouter };
