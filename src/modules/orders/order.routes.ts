import { Router } from 'express';
import { commandBus } from '../../app.ts';
import { PlaceOrderCommand } from './commands/place-order.command.ts';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const command = new PlaceOrderCommand(req.body);
    await commandBus.execute(command);
    res.status(201).json({ message: 'Order placed successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export { router as orderRouter };
