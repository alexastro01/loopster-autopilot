#!/usr/bin/env node
import { execSync } from 'node:child_process';

const workerUrl = (process.argv[2] || '').replace(/\/+$/, '');
const slug = process.argv[3] || '';
if (!workerUrl || !slug) {
  console.error('Usage: node scripts/enrich-linkedin-proofs.mjs <LIVE_WORKER_URL> <SLUG>');
  process.exit(1);
}

const detailRes = await fetch(`${workerUrl}/api/startups/${slug}`);
if (!detailRes.ok) {
  throw new Error(`GET /api/startups/${slug} failed (${detailRes.status})`);
}
const { startup, buyers } = await detailRes.json();
let spec = {};
try {
  spec = JSON.parse(startup.gtm_spec_json || '{}');
} catch {}

// Pick up to 3 buyers from distinct companies
const seenDomains = new Set();
const targets = [];
for (const b of buyers || []) {
  const dom = (b.company_domain || '').toLowerCase();
  if (!dom || seenDomains.has(dom)) continue;
  seenDomains.add(dom);
  targets.push(b);
  if (targets.length >= 3) break;
}

console.log(`Enriching ${targets.length} buyers on ${startup.name} (${slug}) with live LinkedIn company posts via treg...`);

let updated = 0;
for (const buyer of targets) {
  try {
    let companyLinkedin = '';
    if (buyer.signal_proof_url && buyer.signal_proof_url.includes('linkedin.com/company/')) {
      companyLinkedin = buyer.signal_proof_url.split('/jobs')[0];
    } else {
      const blitzRaw = execSync(
        `treg call blitzapi.companies.domain-to-linkedin --method POST --data '${JSON.stringify({ domain: buyer.company_domain })}'`,
        { encoding: 'utf8', timeout: 20000 }
      );
      const blitz = JSON.parse(blitzRaw);
      companyLinkedin = blitz.company_linkedin_url || '';
    }

    if (!companyLinkedin) {
      console.log(`  - ${buyer.company_name}: no LinkedIn company URL`);
      continue;
    }

    const postsRaw = execSync(
      `treg call scrapecreators.x.v1-linkedin-company-posts --query "url=${companyLinkedin}"`,
      { encoding: 'utf8', timeout: 25000 }
    );
    const postsData = JSON.parse(postsRaw);
    const firstPost = (postsData.posts || []).find((p) => p && p.url && p.text);
    if (!firstPost) {
      console.log(`  - ${buyer.company_name}: no recent LinkedIn posts`);
      continue;
    }

    const companyLabel = buyer.company_name || buyer.companyName || 'your team';
    const snippet = String(firstPost.text).replace(/[—–]+/g, ', ').replace(/\s+/g, ' ').trim().slice(0, 120);
    const datePart = firstPost.datePublished ? String(firstPost.datePublished).slice(0, 10) : '';
    const firstName = (buyer.full_name || '').split(' ')[0] || 'there';
    const rawPain = String(spec.painPoint || 'core workflow bottlenecks')
      .replace(/[—–]+/g, ', ')
      .replace(/^[.,;:!?\s]+|[.,;:!?\s]+$/g, '')
      .trim();
    const cleanPain = rawPain ? rawPain.charAt(0).toLowerCase() + rawPain.slice(1) : 'core workflow bottlenecks';

    const whyNow = `${companyLabel} posted on LinkedIn${datePart ? ` (${datePart})` : ''}: "${snippet}...". Active momentum aligning with ${startup.name}'s focus on ${cleanPain}.`;
    const opener = `Hi ${firstName}, saw ${companyLabel}'s recent LinkedIn post ("${snippet.slice(0, 70)}..."). Teams leaning into that initiative usually run into ${cleanPain}. ${startup.name} solves that out of the box.`;

    const patchRes = await fetch(`${workerUrl}/api/buyers/${buyer.id}/signal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        signal_type: 'linkedin_post',
        signal_label: `LinkedIn Post${datePart ? ` (${datePart})` : ''}: "${snippet.slice(0, 85)}..."`,
        signal_proof_url: firstPost.url,
        signal_proof_label: 'LinkedIn Post ↗',
        why_now: whyNow,
        personalized_opener: opener,
      }),
    });

    if (patchRes.ok) {
      updated++;
      console.log(`  ✓ ${buyer.company_name} (${buyer.full_name}) → ${firstPost.url}`);
    }
  } catch (err) {
    console.warn(`  ✗ ${buyer.company_name}:`, err.message);
  }
}

console.log(`Updated ${updated} buyers with live LinkedIn post proofs.`);
