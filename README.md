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
- Customer reviews are saved as pending, sent to Telegram with **Approve** and **Reject** controls, and published only after an authorized admin approves them.
- Orders still have no admin confirmation step. Review messages include moderation buttons and are not published until approved.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET` and `TELEGRAM_REVIEW_ADMIN_IDS`.
4. Apply database migrations with `npx prisma migrate deploy`.
5. Run `npm run dev` and open http://localhost:4000.

## Managing products
Manage products, categories, prices and payment accounts directly in the database (for example with `npx prisma studio`). Review moderation is handled in the configured Telegram chat; only the numeric user IDs in `TELEGRAM_REVIEW_ADMIN_IDS` can approve or reject.

For production, configure the Telegram bot webhook to `https://<your-site>/api/telegram/reviews` and pass the same `TELEGRAM_WEBHOOK_SECRET` as Telegram's `secret_token`. For local development, expose the app through an HTTPS tunnel before setting the webhook.

## Routes
`/`, `/products`, `/products/[slug]`, `/cart`, `/checkout`, `/order-confirmation`, `/recipes`, `/about`, `/contact`, `/delivery`, `/pickup`, `/privacy`, `/terms`.
