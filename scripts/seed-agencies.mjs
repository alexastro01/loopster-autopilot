import { execFileSync } from 'node:child_process';

const WORKER = 'https://loopster-autopilot.dappcodinglab.workers.dev';

const AGENCIES = [
  { url: 'https://r3ach.com', name: 'R3ACH', source: 'playground' },
  { url: 'https://refinelabs.com', name: 'Refine Labs', source: 'loopster_db' },
  { url: 'https://directiveconsulting.com', name: 'Directive', source: 'loopster_db' },
  { url: 'https://growthplays.com', name: 'Growth Plays', source: 'loopster_db' },
  { url: 'https://kalungi.com', name: 'Kalungi', source: 'loopster_db' },
  { url: 'https://singlegrain.com', name: 'Single Grain', source: 'loopster_db' },
  { url: 'https://animalz.co', name: 'Animalz', source: 'loopster_db' },
];

const FALLBACK_AGENCIES = [
  { url: 'https://poweredbysearch.com', name: 'Powered by Search', source: 'loopster_db' },
  { url: 'https://understoryagency.com', name: 'Understory', source: 'loopster_db' },
];

function tregCall(toolId, args) {
  try {
    const out = execFileSync('treg', ['call', toolId, '--args', JSON.stringify(args)], {
      encoding: 'utf8',
      timeout: 30000,
    });
    return JSON.parse(out);
  } catch (err) {
    console.warn(`  [treg] ${toolId} failed:`, err.message?.slice(0, 120));
    return null;
  }
}

async function compileAgency(item) {
  console.log(`\n→ Compiling ${item.name} (${item.url})...`);
  const res = await fetch(`${WORKER}/api/compile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: item.url,
      name: item.name,
      source: item.source,
      lookupFounderEmail: true,
    }),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  const s = data.startup;
  const buyers = data.buyers || [];
  console.log(
    `  ✓ ${s.name} (${s.slug}) | buyers=${buyers.length} | founder=${s.founder_name || 'N/A'} (${s.founder_email || s.founder_email_status}) | ms=${s.compile_ms}`
  );
  for (const b of buyers) {
    console.log(
      `     - ${b.full_name} (${b.title}) @ ${b.company_name} [${b.signal_type}] | LI:${b.linkedin_url ? 'Y' : 'N'} | X:${b.twitter_handle || 'N'} | Email:${b.email || 'N'}`
    );
  }
  return data;
}

async function enrichPhotosAndSocials(slug, buyers) {
  // Enrich founder + buyer LinkedIn photos and X handles when available via treg
  const startupRes = await fetch(`${WORKER}/api/startups/${slug}`).then((r) => r.json());
  const s = startupRes.startup;
  if (!s) return;

  const updates = [];
  for (const b of buyers) {
    let photoUrl = b.photo_url || null;
    let twitterUrl = b.twitter_url || null;
    let twitterHandle = b.twitter_handle || null;

    if (!photoUrl && b.linkedin_url) {
      const liRes = tregCall('scrapecreators.linkedin.profile', { url: b.linkedin_url });
      const data = liRes?.result || liRes;
      if (data?.image || data?.profile_pic_url || data?.avatar) {
        photoUrl = data.image || data.profile_pic_url || data.avatar;
      }
      if (!twitterHandle && (data?.twitter || data?.twitter_handle)) {
        const raw = String(data.twitter || data.twitter_handle).replace(/^@/, '').trim();
        if (raw && !raw.includes('/')) {
          twitterHandle = `@${raw}`;
          twitterUrl = `https://x.com/${raw}`;
        }
      }
    }

    if (photoUrl || twitterUrl) {
      updates.push({
        id: b.id,
        photo_url: photoUrl,
        twitter_url: twitterUrl,
        twitter_handle: twitterHandle,
      });
    }
  }

  let founderPhoto = s.founder_photo_url || null;
  if (!founderPhoto && s.founder_linkedin) {
    const fRes = tregCall('scrapecreators.linkedin.profile', { url: s.founder_linkedin });
    const data = fRes?.result || fRes;
    if (data?.image || data?.profile_pic_url || data?.avatar) {
      founderPhoto = data.image || data.profile_pic_url || data.avatar;
    }
  }

  if (founderPhoto || updates.length > 0) {
    await fetch(`${WORKER}/api/startups/${slug}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        founder_photo_url: founderPhoto,
        buyerPhotos: updates,
      }),
    });
    console.log(`  ✦ Media/X enriched for ${slug}: founderPhoto=${Boolean(founderPhoto)}, buyersUpdated=${updates.length}`);
  }
}

async function main() {
  const results = [];
  for (const item of AGENCIES) {
    try {
      const res = await compileAgency(item);
      results.push(res);
      await enrichPhotosAndSocials(res.startup.slug, res.buyers || []);
    } catch (err) {
      console.error(`  ✗ Failed ${item.url}:`, err.message);
    }
  }

  // Fallback if fewer than 6 healthy 5-buyer agencies compiled
  const healthyCount = results.filter((r) => (r.buyers || []).length >= 5).length;
  if (healthyCount < 6) {
    for (const item of FALLBACK_AGENCIES) {
      if (results.filter((r) => (r.buyers || []).length >= 5).length >= 7) break;
      try {
        const res = await compileAgency(item);
        results.push(res);
        await enrichPhotosAndSocials(res.startup.slug, res.buyers || []);
      } catch (err) {
        console.error(`  ✗ Fallback failed ${item.url}:`, err.message);
      }
    }
  }

  console.log(`\nSummary: compiled ${results.length} agencies total.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
