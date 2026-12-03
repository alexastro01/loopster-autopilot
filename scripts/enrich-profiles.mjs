#!/usr/bin/env node
import { execFile as execFileCb } from 'node:child_process';
import { promisify } from 'node:util';

const execFile = promisify(execFileCb);

const workerUrl = (process.argv[2] || 'https://loopster-autopilot.dappcodinglab.workers.dev').replace(/\/+$/, '');
const SHOWCASE_SLUGS = new Set(['thrivea-com', 'posthog-com', 'mspilot-io', 'kanbanq-app', 'gptbots-ai']);
const TREG_BIN = '/Users/robert/.local/bin/treg';

const avatarCache = new Map();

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

function whyContactForTitle(title) {
  const t = (title || '').toLowerCase();
  if (/(founder|co-founder|ceo|chief executive)/.test(t)) {
    return 'Primary economic buyer who approves GTM spend and feels outbound ROI directly.';
  }
  if (/(growth|marketing|cmo|demand)/.test(t)) {
    return 'Owns pipeline velocity, signal-led campaigns, and conversion experiments.';
  }
  if (/(sales|cro|revenue|revops|business development)/.test(t)) {
    return 'Manages outbound quotas, enrichment stack costs, and Clay/Apollo seat renewals.';
  }
  return 'Key GTM stakeholder for scaling B2B customer acquisition.';
}

function buildSignals(startup, spec, buyerCount) {
  const company = startup.name;
  const domain = startup.domain;
  const micrositeUrl = `${workerUrl}/p/${startup.slug}`;
  const targetTitles = Array.isArray(spec.targetBuyerTitles) ? spec.targetBuyerTitles : ['Founder', 'Head of Growth'];
  const targetIndustries = Array.isArray(spec.targetIndustries) ? spec.targetIndustries : ['Information Technology'];
  const targetSizes = Array.isArray(spec.targetSizeBands) ? spec.targetSizeBands : ['21-50', '51-200'];
  const pricing = startup.pricing_signal || spec.pricingSignal || 'B2B SaaS Offer';

  const sourceMap = {
    product_hunt: {
      label: 'Product Hunt Launch Window',
      detail: `${company} launched on Product Hunt with an active B2B offer, when teams convert launch traffic into repeatable enterprise pipeline.`,
      proofLabel: 'Product Site ↗',
    },
    yc: {
      label: 'Recent YC Batch Scaling GTM',
      detail: `${company} is an active YC startup moving from founder-led sales to repeatable outbound and signal-driven prospect lists.`,
      proofLabel: 'Company Site ↗',
    },
    loopster_db: {
      label: 'High-Velocity Young SaaS (Loopster DB)',
      detail: `${company} matches Loopster's 2023-2026 fast-growing B2B SaaS profile where flat enrichment beats per-seat/credit bloat.`,
      proofLabel: 'Company Site ↗',
    },
    playground: {
      label: 'Live Pipeline Compilation Signal',
      detail: `${company} was compiled live with ${targetTitles.slice(0, 2).join(' and ')} buyer personas ready to target immediately.`,
      proofLabel: 'Company Site ↗',
    },
  };

  const srcMeta = sourceMap[startup.source] || sourceMap.playground;
  const signals = [
    {
      type: 'launch_trigger',
      label: srcMeta.label,
      detail: sanitize(srcMeta.detail),
      proofUrl: `https://${domain}`,
      proofLabel: srcMeta.proofLabel,
    },
    {
      type: 'b2b_offer',
      label: `Commercial B2B Offer (${pricing})`,
      detail: sanitize(
        `Crawled ${domain} and verified active B2B positioning (${pricing}). Teams selling ${pricing} rely on steady signal-qualified outbound.`
      ),
      proofUrl: `https://${domain}`,
      proofLabel: 'Verified Site ↗',
    },
    {
      type: 'clay_savings',
      label: `${buyerCount} Live Buyers Pre-Built + $7,272/yr Clay Savings`,
      detail: sanitize(
        `With Clay's Dec 2026 dual-meter pricing, enriching 10k leads/mo costs ~$815/mo vs ~$209/mo on Loopster's 750M DB. We already built ${company}'s buyer list as proof.`
      ),
      proofUrl: startup.loopster_share_url || micrositeUrl,
      proofLabel: startup.loopster_share_url ? 'Open Built Table ↗' : 'View Microsite ↗',
    },
    {
      type: 'qualification',
      label: `Qualified Non-Competitor (${startup.b2b_score}/100 B2B Fit)`,
      detail: sanitize(
        `${company} sells into ${targetIndustries.slice(0, 2).join(' and ')} (${targetSizes.join(', ')} emp) and does not compete with Loopster's data platform.`
      ),
      proofUrl: micrositeUrl,
      proofLabel: 'Buyer Microsite ↗',
    },
  ];

  return {
    headline: sanitize(
      `${company} is actively selling a ${pricing} product to ${targetTitles.slice(0, 2).join(' & ')}, making Loopster an immediate flat-fee pipeline upgrade.`
    ),
    urgencyScore: Math.min(99, Math.max(74, Number(startup.b2b_score || 85) + (buyerCount >= 12 ? 8 : 3))),
    recommendedAngle: sanitize(
      `Lead with the ${buyerCount} signal-verified buyers already compiled for ${company} instead of pitching features, then show the $7,272/yr savings over Clay's Dec 2026 pricing.`
    ),
    estimatedClaySavingsYr: 7272,
    signals,
  };
}

function extractPublicIdentifier(linkedinUrl) {
  const m = String(linkedinUrl || '').match(/linkedin\.com\/in\/([^/?#]+)/i);
  return m ? decodeURIComponent(m[1]).replace(/\/+$/, '') : '';
}

async function fetchLinkedInAvatar(linkedinUrl) {
  const pubId = extractPublicIdentifier(linkedinUrl);
  if (!pubId) return null;
  if (avatarCache.has(pubId)) return avatarCache.get(pubId);

  try {
    const { stdout } = await execFile(
      TREG_BIN,
      [
        '--json',
        'call',
        'harvestapi.linkedin.user.profile.main',
        '--query',
        'main=true',
        '--query',
        `publicIdentifier=${pubId}`,
      ],
      { timeout: 25000 }
    );
    const parsed = JSON.parse(stdout);
    const el = parsed?.result?.element || parsed?.element || {};
    const avatar = el.photo || el.profilePicture?.url || '';
    const valid = avatar && String(avatar).startsWith('http') ? String(avatar) : null;
    avatarCache.set(pubId, valid);
    return valid;
  } catch (err) {
    console.warn(`    ! treg avatar skipped for ${pubId}:`, (err?.message || String(err)).split('\n')[0]);
    avatarCache.set(pubId, null);
    return null;
  }
}

async function mapConcurrent(items, limit, fn) {
  const out = new Array(items.length);
  let nextIdx = 0;
  async function worker() {
    while (nextIdx < items.length) {
      const idx = nextIdx++;
      out[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return out;
}

const exportRes = await fetch(`${workerUrl}/api/outbound-export`);
if (!exportRes.ok) throw new Error(`GET /api/outbound-export failed (${exportRes.status})`);
const { leads } = await exportRes.json();

console.log(`Enriching ${leads.length} startups from ${workerUrl}...`);

for (const item of leads || []) {
  const slug = item.slug;
  if (!slug) continue;

  const detailRes = await fetch(`${workerUrl}/api/startups/${slug}`);
  if (!detailRes.ok) continue;
  const { startup, buyers } = await detailRes.json();

  let spec = {};
  try {
    spec = JSON.parse(startup.gtm_spec_json || '{}');
  } catch {}

  const isShowcase = SHOWCASE_SLUGS.has(slug);
  const logoUrl =
    startup.logo_url ||
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(startup.domain)}&sz=128`;

  let contacts = [];
  try {
    contacts = startup.contacts_json ? JSON.parse(startup.contacts_json) : [];
  } catch {
    contacts = [];
  }
  if (contacts.length === 0 && startup.founder_name) {
    contacts = [
      {
        name: startup.founder_name,
        firstName: startup.founder_name.split(' ')[0] || 'Founder',
        title: startup.founder_title || 'Founder',
        seniority: 'Founder / C-Suite',
        linkedinUrl: startup.founder_linkedin || '',
        email: startup.founder_email || null,
        emailStatus: startup.founder_email_status || 'not_checked',
        photoUrl: startup.founder_photo_url || null,
        whyContact: whyContactForTitle(startup.founder_title || 'Founder'),
      },
    ];
  }

  let founderPhotoUrl = startup.founder_photo_url || null;
  if (isShowcase) {
    if (!founderPhotoUrl && startup.founder_linkedin) {
      console.log(`  [${slug}] fetching founder LinkedIn photo: ${startup.founder_name}`);
      founderPhotoUrl = await fetchLinkedInAvatar(startup.founder_linkedin);
    }
    const contactTargets = contacts.slice(0, 3);
    await mapConcurrent(contactTargets, 3, async (c, idx) => {
      if (idx === 0 && founderPhotoUrl && !c.photoUrl) {
        c.photoUrl = founderPhotoUrl;
        return;
      }
      if (!c.photoUrl && c.linkedinUrl) {
        console.log(`  [${slug}] fetching contact #${idx + 1} photo: ${c.name}`);
        c.photoUrl = await fetchLinkedInAvatar(c.linkedinUrl);
      }
    });
    if (!founderPhotoUrl && contacts[0]?.photoUrl) {
      founderPhotoUrl = contacts[0].photoUrl;
    }
  }

  const loopsterProfile = startup.loopster_signals_json
    ? JSON.parse(startup.loopster_signals_json)
    : buildSignals(startup, spec, (buyers || []).length);

  const buyersList = buyers || [];
  const buyersNeedingPhoto = isShowcase
    ? buyersList.filter((b) => !b.photo_url && b.linkedin_url).slice(0, 6)
    : [];

  if (buyersNeedingPhoto.length > 0) {
    console.log(`  [${slug}] fetching up to ${buyersNeedingPhoto.length} buyer LinkedIn photos (concurrent=4)...`);
    await mapConcurrent(buyersNeedingPhoto, 4, async (b) => {
      b._fetchedPhotoUrl = await fetchLinkedInAvatar(b.linkedin_url);
    });
  }

  const buyerPhotos = [];
  for (const b of buyersList) {
    const photoUrl = b.photo_url || b._fetchedPhotoUrl || null;
    const companyLogoUrl =
      b.company_logo_url ||
      (b.company_domain
        ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(b.company_domain)}&sz=128`
        : null);

    if (photoUrl !== b.photo_url || companyLogoUrl !== b.company_logo_url) {
      buyerPhotos.push({
        id: b.id,
        photo_url: photoUrl,
        company_logo_url: companyLogoUrl,
      });
    }
  }

  const patchRes = await fetch(`${workerUrl}/api/startups/${slug}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      logo_url: logoUrl,
      founder_photo_url: founderPhotoUrl,
      contacts_json: contacts.length > 0 ? JSON.stringify(contacts) : undefined,
      loopster_signals_json: JSON.stringify(loopsterProfile),
      buyerPhotos,
    }),
  });

  const patchJson = await patchRes.json().catch(() => ({}));
  const enrichedPhotosCount = buyerPhotos.filter((x) => Boolean(x.photo_url)).length;
  console.log(
    `✓ ${startup.name} (${slug}) — founderPhoto=${Boolean(founderPhotoUrl)} buyerPhotosAdded=${enrichedPhotosCount}/${buyerPhotos.length}`,
    patchJson.ok ? 'OK' : patchJson
  );
}

console.log(`Done enriching all profiles (cached unique profiles: ${avatarCache.size}).`);
