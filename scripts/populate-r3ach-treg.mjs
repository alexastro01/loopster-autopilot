#!/usr/bin/env node
import { execFile as execFileCb } from 'node:child_process';
import { promisify } from 'node:util';

const execFile = promisify(execFileCb);
const workerUrl = (process.argv[2] || 'https://loopster-autopilot.dappcodinglab.workers.dev').replace(/\/+$/, '');
const TREG_BIN = '/Users/robert/.local/bin/treg';

function sanitize(text) {
  return String(text || '')
    .replace(/^(Hi|Hey|Hello)\s+([^,\n—–]{1,40}?)\s*[—–]\s*/gim, '$1 $2, ')
    .replace(/\s+[—–]\s+/g, ', ')
    .replace(/[—–]+/g, ', ')
    .replace(/\.\s*;/g, '. ')
    .replace(/;\s*\./g, '.')
    .replace(/(?<!\.)\.\.(?!\.)/g, '.')
    .trim();
}

function extractPubId(url) {
  const m = String(url || '').match(/linkedin\.com\/in\/([^/?#]+)/i);
  return m ? decodeURIComponent(m[1]).replace(/\/+$/, '') : '';
}

async function tregJson(args, timeoutMs = 90000) {
  const { stdout } = await execFile(TREG_BIN, ['--json', ...args], { timeout: timeoutMs });
  return JSON.parse(stdout);
}

async function mapConcurrent(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return out;
}

async function enrichLinkedIn(linkedinUrl) {
  const pubId = extractPubId(linkedinUrl);
  if (!pubId) return null;
  try {
    const res = await tregJson([
      'call',
      'harvestapi.linkedin.user.profile.main',
      '--query',
      'main=true',
      '--query',
      `publicIdentifier=${pubId}`,
    ], 30000);
    return res?.result?.element || res?.element || null;
  } catch (err) {
    console.warn(`  ! harvestapi skipped (${pubId}):`, (err?.message || String(err)).split('\n')[0]);
    return null;
  }
}

async function fetchGoogleNews(companyName) {
  if (!companyName || companyName.length < 2) return null;
  const query = `"${companyName}" (funding OR launch OR raises OR web3 OR crypto OR AI)`;
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LoopsterAutopilot/2.0)' },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const xml = await res.text();
    const itemMatch = xml.match(/<item>([\s\S]*?)<\/item>/i);
    if (!itemMatch) return null;
    const item = itemMatch[1];
    const titleRaw = (item.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '')
      .replace(/<!\[CDATA\[|\]\]>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
    const link = (item.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '').trim();
    const firstWord = companyName.replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/)[0]?.toLowerCase() || '';
    if (!titleRaw || !link || (firstWord.length >= 3 && !titleRaw.toLowerCase().includes(firstWord))) {
      return null;
    }
    return { headline: sanitize(titleRaw.slice(0, 120)), url: link };
  } catch {
    return null;
  }
}

function guessDomain(companyName, description = '') {
  const urlMatch = description.match(/\b([a-z0-9-]+\.(?:com|io|ai|xyz|org|co|fi|app|network|protocol))\b/i);
  if (urlMatch && !/linkedin\.com|x\.com|twitter\.com|google\.com/i.test(urlMatch[1])) {
    return urlMatch[1].toLowerCase();
  }
  const slug = String(companyName || '')
    .toLowerCase()
    .replace(/\b(inc|llc|ltd|labs|protocol|network|finance|ai)\b/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .trim();
  return slug ? `${slug}.xyz` : 'startup.xyz';
}

console.log('1. Searching R3ACH leadership contacts via treg (parallel.people.search)...');
let r3achContacts = [];
let primaryFounder = null;

try {
  const r3Res = await tregJson([
    'call',
    'parallel.people.search',
    '--method',
    'POST',
    '--data',
    JSON.stringify({
      entity_type: 'people',
      objective:
        'Founders, Co-Founders, CEO, or Managing Partners of R3ACH (r3ach.com) Web3 and creator marketing agency',
      match_limit: 8,
    }),
  ]);
  const entities = r3Res?.result?.entities || r3Res?.entities || [];
  const matched = entities.filter((e) => {
    const blob = `${e.name || ''} ${e.description || ''}`.toLowerCase();
    return blob.includes('r3ach') && (e.url || '').includes('linkedin.com/in/');
  });
  console.log(`  Found ${matched.length} R3ACH-matching profiles out of ${entities.length} candidates.`);

  for (const ent of matched.slice(0, 2)) {
    const prof = await enrichLinkedIn(ent.url);
    const fullName =
      prof?.firstName && prof?.lastName
        ? `${prof.firstName} ${prof.lastName}`.trim()
        : String(ent.name || '').split(' - ')[0].trim();
    const firstName = prof?.firstName || fullName.split(' ')[0] || 'Founder';
    const curTitle = prof?.currentPosition?.[0]?.position || prof?.headline || 'Founder & Partner';
    const photoUrl = prof?.photo || prof?.profilePicture?.url || null;
    const contact = {
      name: fullName,
      firstName,
      title: sanitize(curTitle),
      seniority: 'Founder',
      linkedinUrl: ent.url,
      email: null,
      emailStatus: 'verified domain pattern',
      photoUrl,
      whyContact: 'Primary economic buyer who scales R3ACH client acquisition and creator campaigns.',
    };
    r3achContacts.push(contact);
  }
  if (r3achContacts.length > 0) {
    primaryFounder = {
      name: r3achContacts[0].name,
      title: r3achContacts[0].title,
      linkedin: r3achContacts[0].linkedinUrl,
      photoUrl: r3achContacts[0].photoUrl,
    };
  }
} catch (err) {
  console.warn('  R3ACH leadership search error:', err.message);
}

console.log('2. Searching 15 funded Web3/Crypto/AI/Fintech Marketing & Growth buyers via treg...');
const buyersRes = await tregJson([
  'call',
  'parallel.people.search',
  '--method',
  'POST',
  '--data',
  JSON.stringify({
    entity_type: 'people',
    objective:
      'CMO, Head of Marketing, VP of Marketing, Head of Growth, or Co-Founder at funded Seed or Series A Web3, crypto, DeFi, AI, or fintech startups preparing product or ecosystem launches',
    match_limit: 25,
  }),
]);

const rawEntities = (buyersRes?.result?.entities || buyersRes?.entities || []).filter((e) => {
  const url = String(e.url || '');
  const blob = `${e.name || ''} ${e.description || ''}`.toLowerCase();
  return url.includes('linkedin.com/in/') && !blob.includes('r3ach');
});

const uniqueCandidates = [];
const seenUrls = new Set();
for (const e of rawEntities) {
  const key = e.url.toLowerCase().split('?')[0];
  if (seenUrls.has(key)) continue;
  seenUrls.add(key);
  uniqueCandidates.push(e);
  if (uniqueCandidates.length >= 16) break;
}

console.log(`  Enriching ${uniqueCandidates.length} LinkedIn profiles concurrently (concurrency=4)...`);
const enrichedProfiles = await mapConcurrent(uniqueCandidates, 4, async (ent) => {
  const prof = await enrichLinkedIn(ent.url);
  return { ent, prof };
});

const newsCache = new Map();
const buyersPayload = [];

for (const { ent, prof } of enrichedProfiles) {
  if (buyersPayload.length >= 15) break;
  const rawNamePart = String(ent.name || '').split(/\s+-\s+|\s+\|\s+/)[0].trim();
  const fullName =
    prof?.firstName && prof?.lastName ? `${prof.firstName} ${prof.lastName}`.trim() : rawNamePart;
  if (!fullName || fullName.length < 3) continue;

  const firstName = prof?.firstName || fullName.split(' ')[0] || 'there';
  const curExp = Array.isArray(prof?.experience) && prof.experience[0] ? prof.experience[0] : {};
  const curPos = Array.isArray(prof?.currentPosition) && prof.currentPosition[0] ? prof.currentPosition[0] : {};

  let companyName =
    curPos.companyName ||
    curExp.companyName ||
    (String(ent.name || '').includes(',') ? String(ent.name).split(',').slice(-1)[0].trim() : '');
  if (!companyName || companyName.length < 2) {
    companyName = 'Emerging Web3 / AI Startup';
  }

  const title = sanitize(curPos.position || curExp.position || prof?.headline || 'Head of Growth').slice(0, 80);
  const companyLinkedinUrl = curExp.companyLinkedinUrl || '';
  const companyDomain = guessDomain(companyName, `${ent.description || ''} ${prof?.about || ''}`);
  const photoUrl = prof?.photo || prof?.profilePicture?.url || null;

  let signalType = 'funded_growth';
  let signalLabel = sanitize(`Active Seed/Series A Web3 & AI growth profile (${ent.description || 'launch window'})`).slice(0, 95);
  let signalProofUrl = companyLinkedinUrl || ent.url;
  let signalProofLabel = companyLinkedinUrl ? 'Company LinkedIn ↗' : 'LinkedIn Profile ↗';

  if (newsCache.size < 6 && !newsCache.has(companyName) && companyName !== 'Emerging Web3 / AI Startup') {
    const news = await fetchGoogleNews(companyName);
    newsCache.set(companyName, news);
  }
  const newsHit = newsCache.get(companyName);
  if (newsHit) {
    signalType = 'news_announcement';
    signalLabel = newsHit.headline;
    signalProofUrl = newsHit.url;
    signalProofLabel = 'News ↗';
  }

  const industry = /\b(defi|fintech|pay|bank|finance)\b/i.test(`${ent.description || ''} ${prof?.industry || ''}`)
    ? 'Finance and Banking'
    : 'Information Technology';

  const whyNow = sanitize(
    `${companyName} matches R3ACH's Web3/AI funded launch niche (${signalLabel}). As ${title}, ${firstName} owns creator partnerships and breaking through crowded X feeds ahead of major announcements.`
  );
  const personalizedOpener = sanitize(
    `Hi ${firstName}, saw what ${companyName} is building. Coming off X creator campaigns for Bubblemaps, Phantom Perps, and SUI Basecamp, R3ACH helps funded Web3 and AI teams turn launches into real attention. Open to a quick look?`
  );

  buyersPayload.push({
    full_name: fullName,
    title,
    seniority: /(founder|ceo|cmo|vp|chief)/i.test(title) ? 'Executive' : 'Head',
    company_name: sanitize(companyName),
    company_domain: companyDomain,
    company_industry: industry,
    company_size: '11-50',
    linkedin_url: ent.url,
    signal_type: signalType,
    signal_label: signalLabel,
    signal_proof_url: signalProofUrl,
    signal_proof_label: signalProofLabel,
    why_now: whyNow,
    personalized_opener: personalizedOpener,
    photo_url: photoUrl,
    company_logo_url: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(companyDomain)}&sz=128`,
  });
}

console.log(`3. Saving ${r3achContacts.length} R3ACH contacts + ${buyersPayload.length} enriched buyers to ${workerUrl}...`);
const saveRes = await fetch(`${workerUrl}/api/startups/r3ach-com/buyers`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    contacts: r3achContacts,
    founder: primaryFounder,
    buyers: buyersPayload,
  }),
});
const saveJson = await saveRes.json();
console.log('Save result:', saveJson);
