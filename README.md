# Coffee Mug Inventory System

I built this API to handle a basic inventory and order system. It's a Node.js and Express app, and I decided to go with a CQRS-style setup because it keeps the logic for changing data (Commands) separate from the logic for reading it (Queries). For the database, I just used SQLite with `better-sqlite3`—it's super easy to get running without any extra setup.

## A few things to note about the implementation

When I was putting this together, I had to make a few calls on how to handle the requirements:

- **Product Categories**: I added a `category` field to the products early on. The initial spec didn't strictly require it, but since the "Holiday Sales" logic depends on knowing what kind of product we're dealing with, it felt like the right move.
- **Pricing Logic**: The `PricingService` is where most of the heavy lifting happens. It checks volume discounts, seasonal sales, and location adjustments. I made sure it always picks the single best price for the customer. For example, if someone in Europe is buying enough units to trigger a volume discount that's better than the base price (even with VAT), they get that discount.
- **Holidays**: I stuck to the fixed-date Polish bank holidays. Handling movable holidays like Easter would have added a lot of complexity that didn't seem necessary for this task.
- **Stock Safety**: I wrapped the order placement in a database transaction. This way, we check the stock for every single item before committing anything. If one item is out of stock, the whole order fails, so we never end up with weird partial orders or negative stock.

## Technical Choices

I chose **SQLite** because it's just a file on disk, which makes it perfect for a demo or a small internal tool. You don't need to worry about connection strings or running a separate Docker container just to see the app work.

I used **Zod** for all the validation. It's really nice because it catches errors early and gives us proper TypeScript types for the request bodies.

The project is split into `products` and `orders` modules. It might feel a bit structured for a small app, but it makes it much easier to find where things are.

## Testing

I've got unit tests for the `PricingService` (since that's the most critical part) and integration tests that hit the actual API endpoints. You can run them with `npm test`. I also kept `npm run typecheck` passing to make sure the types stay solid.

## Trade-offs

If I had more time, I'd definitely add a proper migration system. Right now, the schema is just initialized in `init-db.ts`, which is fine for a start but gets annoying if you need to change the table structure later.

I also went with raw SQL instead of an ORM like Prisma. I personally find it easier to see exactly what's happening with the data when I'm using CQRS, even if it means writing a bit more boilerplate code to map the results.
