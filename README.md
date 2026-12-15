# vulcanium-telemetry

Cloudflare Workers + D1 receiver for anonymous GPU, driver, and Vulkan capability reports from [Vulcanium](https://github.com/lumexren/vulcanium).

## Endpoints

- `GET /` — Public hardware compatibility dashboard.
- `POST /v1/report` — Telemetry ingestion endpoint used by Vulcanium builds. No IP addresses, user accounts, URLs, or hardware serials are stored.
- `GET /v1/stats` — Public aggregated hardware compatibility summary (`Cache-Control: public, max-age=300`).

## D1 Setup

Create a D1 database bound as `DB`, then initialize the schema:

```bash
npx wrangler d1 execute vulcanium-telemetry --remote --file=schema.sql
```
