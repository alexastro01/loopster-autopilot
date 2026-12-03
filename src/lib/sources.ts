import type { CompileInput } from '../types';
import type { LoopsterClient } from './loopster';

interface YcCompanyRaw {
  name?: string;
  website?: string;
  one_liner?: string;
  long_description?: string;
  batch?: string;
  industries?: string[];
  status?: string;
  isHiring?: boolean;
}

const EXCLUDED_DOMAINS = new Set([
  'clay.com',
  'apollo.io',
  'zoominfo.com',
  'lusha.com',
  'loopster.ai',
  'heyreach.io',
  'smartlead.ai',
  'instantly.ai',
  '11x.ai',
  'artisan.co',
]);

export function isExcludedDomain(rawUrl: string): boolean {
  try {
    const u = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    return EXCLUDED_DOMAINS.has(host);
  } catch {
    return true;
  }
}

export async function fetchLoopsterStartupCandidates(
  loopster: LoopsterClient,
  limit = 6
): Promise<CompileInput[]> {
  const res = await loopster.searchCompanies(
    {
      industry: { kind: 'multiSelect', include: ['Marketing & Advertising'] },
      keywords: {
        kind: 'textList',
        include: ['agency', 'marketing', 'growth', 'demand', 'gtm'],
        mode: 'contains',
      },
      employeeCount: { kind: 'numberRange', min: 5, max: 120 },
      hasLiveDomain: { kind: 'boolean', value: true },
    },
    Math.min(limit * 3, 25)
  );

  const candidates: CompileInput[] = [];
  for (const rec of res.records || []) {
    const f = rec.fields || {};
    const rawSite = String(f.website || f.domain || '').trim();
    if (!rawSite || isExcludedDomain(rawSite)) continue;
    const desc = String(f.description || '').trim();
    if (desc.length < 40) continue;

    candidates.push({
      url: rawSite,
      name: String(f.name || '').trim() || undefined,
      tagline: String(f.tagline || '').trim() || desc.slice(0, 140),
      source: 'loopster_db',
      hintSummary: desc,
      lookupFounderEmail: true,
    });
    if (candidates.length >= limit) break;
  }

  return candidates;
}

export async function fetchYcStartupCandidates(limit = 6): Promise<CompileInput[]> {
  const res = await fetch('https://yc-oss.github.io/api/companies/all.json', {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    throw new Error(`YC directory fetch failed (${res.status})`);
  }
  const all = (await res.json()) as YcCompanyRaw[];

  const recentBatchRegex = /\b(2024|2025|2026|w24|s24|f24|w25|s25|f25|x25|w26|s26)\b/i;
  const candidates: CompileInput[] = [];

  for (const item of all) {
    if (!item.website || !item.name) continue;
    if (item.status && item.status.toLowerCase() !== 'active') continue;
    if (item.batch && !recentBatchRegex.test(item.batch)) continue;
    if (isExcludedDomain(item.website)) continue;

    const industries = (item.industries || []).join(' ').toLowerCase();
    const isB2BHint =
      industries.includes('b2b') ||
      industries.includes('saas') ||
      industries.includes('developer') ||
      industries.includes('enterprise') ||
      industries.includes('fintech') ||
      industries.includes('security');
    if (!isB2BHint) continue;

    const summary = [item.one_liner, item.long_description].filter(Boolean).join('. ');
    if (summary.length < 25) continue;

    candidates.push({
      url: item.website,
      name: item.name,
      tagline: `${item.batch ? `[YC ${item.batch}] ` : ''}${item.one_liner || ''}`.trim(),
      source: 'yc',
      hintSummary: summary.slice(0, 800),
      lookupFounderEmail: true,
    });
    if (candidates.length >= limit) break;
  }

  return candidates;
}
