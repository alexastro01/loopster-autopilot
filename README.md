# Loopster Autopilot | Ignite Season 2 Hackathon

**Marketing & GTM Agency Watchlist and 5-Buyer Client Pipeline Engine** built on **Cloudflare Workers + D1 + `gpt-6-luna` / Workers AI + Loopster MCP**.

Live App: https://loopster-autopilot.dappcodinglab.workers.dev

## What It Does
Instead of pitching marketing and GTM agencies cold with generic product claims, **Loopster Autopilot**:
1. **Tracks B2B Marketing, Creator & GTM Agencies** via the Watchlist (`/`) or Loopster's **75M Companies DB** (`search_companies`).
2. **Crawls each agency's site, case studies, and `/pricing`**, then runs **`gpt-6-luna`** (with Cloudflare Workers AI Llama 3.3 70B fallback) to extract client profiles, niche keywords, and the optimal signal strategy (`funded_young_niche`, `hiring_intent`, or `new_exec_growth`).
3. **Queries Loopster MCP (`https://app.loopster.ai/api/mcp`)** to:
   - Discover the agency founder and look up their work email (`loopster-data-find-work-email` + `icypeas-find-email` fallback)
   - Pull **5 deduplicated, title-filtered client buyers** from Loopster's **750M People DB** (`search_people` + `search_companies_hiring` + `search_jobs`)
   - Enrich each buyer with **LinkedIn, X/Twitter, Work Email, and verifiable signal proof links**
   - Create a dedicated **Loopster Buyer Table + no-login Share Link** (`create_table` + `insert_rows` + `create_share_link`) inside an Ignite S2 workbook (`create_workbook` + `move_table`)
4. **Generates & tracks live deliverables**:
   - **Watchlist (`/`):** Add any agency URL and watch the 5-stage pipeline compile live.
   - **Thesis (`/thesis`):** Interactive 4-stage animated workflow + segment, persona, economics, and live D1 counters.
   - **Use Cases (`/use-cases`):** LinkedIn Comment/DM & X Reply/DM playbooks backed by live agencies.
   - **Client Pipeline (`/pipeline/:slug`):** Shareable 5-buyer table with LinkedIn, X, and Email CTAs, CSV export, and cost calculator.
   - **Company Profile (`/company/:slug`):** Internal fit breakdown, contacts, staged founder outreach, and live engagement telemetry.
   - **Architecture (`/architecture`):** GTM flow diagram + interactive system blueprint with walkthrough mode.
   - **Control (`/control`):** Staged outreach queue, wallet telemetry, and 4s live engagement feed.

---

## Email Sending Safety (`EMAIL_MODE="staged"`)
By default, `EMAIL_MODE` is `"staged"` in `wrangler.jsonc`. Founder drafts are stored safely in Cloudflare D1 and synced to Loopster tables without sending live emails automatically.

To enable live sending later:
- **Resend:**
  ```bash
  npx wrangler secret put RESEND_API_KEY
  # Configure EMAIL_FROM and EMAIL_MODE="live" in wrangler.jsonc, then deploy
  ```
- **Outbound Webhook (Smartlead / HeyReach / Custom):**
  ```bash
  npx wrangler secret put OUTBOUND_WEBHOOK_URL
  # Set EMAIL_MODE="live" in wrangler.jsonc, then deploy
  ```

---

## Local Setup & Deployment
```bash
npm install
cp .dev.vars.example .dev.vars
# Fill in your own LOOPSTER_API_KEY and OPENAI_API_KEY inside .dev.vars

npx wrangler d1 migrations apply loopster-autopilot-db --local
npx wrangler d1 migrations apply loopster-autopilot-db --remote

printf '%s' 'YOUR_LOOPSTER_API_KEY' | npx wrangler secret put LOOPSTER_API_KEY
printf '%s' 'YOUR_OPENAI_API_KEY' | npx wrangler secret put OPENAI_API_KEY

npm run typecheck
npm run deploy
```
