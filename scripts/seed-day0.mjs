#!/usr/bin/env node
import { execSync } from 'node:child_process';

const workerUrl = (process.argv[2] || '').replace(/\/+$/, '');
if (!workerUrl) {
  console.error('Usage: node scripts/seed-day0.mjs <LIVE_WORKER_URL>');
  process.exit(1);
}

async function postJson(path, body) {
  const res = await fetch(`${workerUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`POST ${path} failed (${res.status}): ${text}`);
  }
  return JSON.parse(text);
}

async function seedProductHunt() {
  console.log('\n[1/3] Fetching today\'s Product Hunt launches via treg...');
  let raw = '';
  try {
    raw = execSync(
      `treg call crawl4ai.producthunt.launches.today_detailed --method POST --data '{"limit": 15}'`,
      { encoding: 'utf8', timeout: 45000 }
    );
  } catch (err) {
    console.warn('treg Product Hunt call skipped:', err.message);
    return;
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    console.warn('Could not parse treg output as JSON.');
    return;
  }

  const rows = parsed.rows || parsed.result?.rows || [];
  const excluded = /(clay\.com|apollo\.io|loopster\.ai|producthunt\.com|youtube\.com|github\.com)/i;

  const b2bRows = rows
    .filter((r) => {
      if (!r.website || excluded.test(r.website)) return false;
      const text = `${r.category || ''} ${r.tagline || ''} ${r.summary || ''}`.toLowerCase();
      return /(saas|b2b|api|developer|team|enterprise|workflow|analytics|security|ops|automation|crm|cloud)/i.test(text);
    })
    .slice(0, 3);

  console.log(`Found ${b2bRows.length} B2B Product Hunt launches to compile.`);
  for (const r of b2bRows) {
    try {
      const out = await postJson('/api/compile', {
        url: r.website,
        name: r.name,
        tagline: r.tagline,
        source: 'product_hunt',
        hintSummary: r.summary,
        hintPricing: r.pricing,
        lookupFounderEmail: true,
      });
      console.log(`  ✓ PH compiled: ${out.startup.name} (${out.startup.buyer_count} buyers) → ${out.startup.loopster_share_url}`);
    } catch (err) {
      console.warn(`  ✗ PH skipped ${r.website}:`, err.message);
    }
  }
}

async function seedYc() {
  console.log('\n[2/3] Ingesting recent YC B2B startups...');
  const out = await postJson('/api/ingest/yc', { limit: 3 });
  for (const s of out.startups || []) {
    console.log(`  ✓ YC compiled: ${s.name} (${s.buyer_count} buyers) → ${s.loopster_share_url}`);
  }
}

async function seedLoopsterDb() {
  console.log('\n[3/3] Ingesting B2B startups directly from Loopster 75M DB...');
  const out = await postJson('/api/ingest/loopster', { limit: 3 });
  for (const s of out.startups || []) {
    console.log(`  ✓ Loopster DB compiled: ${s.name} (${s.buyer_count} buyers) → ${s.loopster_share_url}`);
  }
}

await seedProductHunt();
await seedYc();
await seedLoopsterDb();

console.log('\nDone! Check live worker:', workerUrl);
console.log('Mission Control:', `${workerUrl}/control`);
