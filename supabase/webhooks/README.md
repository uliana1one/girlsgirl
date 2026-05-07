## Supabase Database Webhooks (MVP)

Create 2 database webhooks (Dashboard → Database → Webhooks):

### 1) `feedback` insert

- **Table**: `feedback`
- **Events**: `INSERT`
- **Method**: `POST`
- **URL**: `https://<YOUR_BACKEND>.vercel.app/webhooks/feedback`
- **Header**: `x-webhook-secret: <WEBHOOK_SECRET>`

### 2) `requests` insert

- **Table**: `requests`
- **Events**: `INSERT`
- **Method**: `POST`
- **URL**: `https://<YOUR_BACKEND>.vercel.app/webhooks/request`
- **Header**: `x-webhook-secret: <WEBHOOK_SECRET>`

> Notes\n+>\n+>- Keep webhook secret long and random.\n+>- The webhook handler currently emails only `ADMIN_EMAIL`.\n+
