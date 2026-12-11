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
- Send `/start` to the bot from the configured admin chat for a persistent menu with recent orders, contact submissions, and review lists by status. Orders are read-only.
- Pending reviews are published only after approval. Rejected reviews remain private, and moderation updates the original Telegram message with its result while removing its action buttons.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET` and `TELEGRAM_REVIEW_ADMIN_IDS`.
4. Apply database migrations with `npx prisma migrate deploy`.
5. Run `npm run dev` and open http://localhost:4000.

## Production deployment
The production workflow deploys from `main` to cPanel. Before pushing, configure these GitHub Actions repository secrets:

- `CPANEL_HOST`, `CPANEL_USER`, and `CPANEL_SSH_KEY`
- `DATABASE_URL` for the production PostgreSQL database
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and `TELEGRAM_WEBHOOK_SECRET`
- `CPANEL_PORT` if SSH uses a port other than 22

Configure the cPanel Node.js application to use Node.js 22, the application root `repositories/milano-app`, and startup file `app.js`. Set the runtime environment variables there: `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET`, and `TELEGRAM_REVIEW_ADMIN_IDS`. `TELEGRAM_CHAT_ID` must be the numeric Telegram user or group ID. The GitHub and cPanel `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and `TELEGRAM_WEBHOOK_SECRET` values must match. Every numeric ID in `TELEGRAM_REVIEW_ADMIN_IDS` receives private alerts and full admin-bot access; each admin must open the bot and send `/start` before it can message them. The production workflow applies database migrations, verifies the site and configured webhook, then registers the production Telegram webhook and admin commands. The older cPanel workflow is manual-only to prevent two automatic deployments from racing.

## Managing products
Manage products, categories, prices and payment accounts directly in the database (for example with `npx prisma studio`). Telegram admins are listed in `TELEGRAM_REVIEW_ADMIN_IDS`; they can use the full admin menu and receive private notifications after sending `/start` to the bot.

The production deployment registers the Telegram webhook at `https://milanofoodprocessing.com/api/telegram/reviews` with `message` and `callback_query` updates. `/start` shows the persistent “Milano Foods Management” keyboard. The menu separates new (`PENDING`) orders from approved (`CONFIRMED`) orders; `/orders` still shows all recent orders. Each order has a button to view its details, and pending orders can be approved from the detail view. The menu also provides contact submissions and pending, approved, and rejected reviews. Moderation updates the original notification with its final status and removes its action buttons. For local development, expose the app through an HTTPS tunnel before setting the webhook.

## Routes
`/`, `/products`, `/products/[slug]`, `/cart`, `/checkout`, `/order-confirmation`, `/recipes`, `/about`, `/contact`, `/delivery`, `/pickup`, `/privacy`, `/terms`.
