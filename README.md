# Milano Foods Storefront

Premium, responsive Milano Foods storefront built with Next.js App Router and TypeScript.

## Included
- Responsive homepage and brand design system
- Product catalog with category filters and search
- Product detail pages with flavor, style, size, carton options and image galleries
- Client-side shopping cart persisted in local storage
- Checkout with delivery/pickup choice and optional payment preference (CBE, Telebirr, Awash Bank, Bank of Abyssinia) and optional payment screenshot
- Order confirmation page and printable order summary
- Recipes, About, Contact, Delivery, Pickup, Privacy and Terms pages
- Customer reviews for placed orders

## How orders work
- All published products are **always available**. There is no stock tracking or reservation.
- When a customer places an order it is saved to the database and a plain **Telegram notification** is sent to your chat (customer, phone, delivery/pickup, items, total, notes, and the payment screenshot if attached).
- There is no confirmation step and no admin or Mini App. The Telegram message is only a notification.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.
4. Apply database migrations with `npx prisma migrate deploy`.
5. Run `npm run dev` and open http://localhost:4000.

## Managing products
There is no admin panel. Manage products, categories, prices, payment accounts and reviews directly in the database (for example with `npx prisma studio`).

## Routes
`/`, `/products`, `/products/[slug]`, `/cart`, `/checkout`, `/order-confirmation`, `/recipes`, `/about`, `/contact`, `/delivery`, `/pickup`, `/privacy`, `/terms`.
