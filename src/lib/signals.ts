import type { GtmSpec } from '../types';
import type { LoopsterClient } from './loopster';
import { cleanPhraseForSentence, sanitizeCopy, toDisplayCompanyName } from './text';

export interface HiringCompanySignal {
  domain: string;
  companyName: string;
  matchingJobs: number;
  newestPostAt: string;
  sampleJobTitle: string;
  jobUrl: string;
  hasDirectJobPost: boolean;
  companyLinkedinUrl: string;
  industry: string;
  sizeBand: string;
}

export interface FundedNicheSignal {
  domain: string;
  companyName: string;
  tagline: string;
  foundedYear: number | null;
  totalFunding: number | null;
  fundingRounds: number | null;
  companyLinkedinUrl: string;
  industry: string;
  sizeBand: string;
}

export interface BuyerSignalResult {
  signalType:
    | 'hiring_jobs'
    | 'funded_growth'
    | 'linkedin_post'
    | 'news_announcement'
    | 'new_in_role'
    | 'icp_match';
  signalLabel: string;
  signalProofUrl: string;
  signalProofLabel: string;
  whyNow: string;
  personalizedOpener: string;
}

const SKIP_DOMAINS = new Set([
  'linkedin.com',
  'indeed.com',
  'glassdoor.com',
  'amazon.com',
  'google.com',
  'microsoft.com',
  'meta.com',
  'apple.com',
  'alignerr.com',
]);

export function formatUsdCompact(usd: number | null | undefined): string {
  if (!usd || usd <= 0) return '';
  if (usd >= 1_000_000_000) return `$${(usd / 1_000_000_000).toFixed(1)}B`;
  if (usd >= 1_000_000) return `$${Math.round(usd / 1_000_000)}M`;
  if (usd >= 1_000) return `$${Math.round(usd / 1_000)}K`;
  return `$${usd}`;
}

export async function discoverFundedNicheCompanies(
  loopster: LoopsterClient,
  spec: GtmSpec,
  excludeDomain: string
): Promise<Map<string, FundedNicheSignal>> {
  const signalMap = new Map<string, FundedNicheSignal>();
  const keywords = (spec.targetCompanyKeywords || []).slice(0, 5);
  const yearMin = spec.targetFoundedYearMin || 2022;
  const fundMin = spec.targetFundingMinUsd ?? 500_000;
  const fundMax = spec.targetFundingMaxUsd ?? 35_000_000;
  const roundsMax = spec.targetFundingRoundsMax ?? 4;

  const parseRecords = (records: Array<{ fields?: Record<string, unknown> }>) => {
    for (const rec of records || []) {
      const f = rec.fields || {};
      const domain = String(f.domain || f.website || '').toLowerCase().trim();
      if (!domain || domain === excludeDomain || SKIP_DOMAINS.has(domain) || signalMap.has(domain)) {
        continue;
      }
      signalMap.set(domain, {
        domain,
        companyName: String(f.name || domain).trim(),
        tagline: sanitizeCopy(String(f.tagline || '').trim()).slice(0, 120),
        foundedYear: typeof f.foundedYear === 'number' ? f.foundedYear : null,
        totalFunding: typeof f.totalFunding === 'number' ? f.totalFunding : null,
        fundingRounds: typeof f.fundingRounds === 'number' ? f.fundingRounds : null,
        companyLinkedinUrl: String(f.linkedinUrl || '').trim(),
        industry: String(f.industry || 'Technology').trim(),
        sizeBand: String(f.sizeBand || '11-50').trim(),
      });
    }
  };

  try {
    // Tier 1: Exact niche keywords + young founded year + seed/Series A funding range
    if (keywords.length > 0) {
      const strictFilters: Record<string, unknown> = {
        keywords: { kind: 'textList', include: keywords, mode: 'contains' },
        hasLiveDomain: { kind: 'boolean', value: true },
        foundedYear: { kind: 'numberRange', min: yearMin, max: 2026 },
        totalFunding: { kind: 'numberRange', min: fundMin, max: fundMax },
      };
      if (roundsMax) {
        strictFilters.fundingRounds = { kind: 'numberRange', min: 1, max: roundsMax };
      }
      const res1 = await loopster.searchCompanies(strictFilters, 14);
      parseRecords(res1.records || []);
    }

    // Tier 2: Relax funding & round caps, keep young founded year + keywords
    if (signalMap.size < 6 && keywords.length > 0) {
      const res2 = await loopster.searchCompanies(
        {
          keywords: { kind: 'textList', include: keywords, mode: 'contains' },
          hasLiveDomain: { kind: 'boolean', value: true },
          foundedYear: { kind: 'numberRange', min: Math.max(2020, yearMin - 1), max: 2026 },
        },
        14
      );
      parseRecords(res2.records || []);
    }

    // Tier 3: Broaden to keywords + live domain (or target industries if no keywords)
    if (signalMap.size < 5) {
      const broadFilters: Record<string, unknown> = {
        hasLiveDomain: { kind: 'boolean', value: true },
        foundedYear: { kind: 'numberRange', min: 2021, max: 2026 },
      };
      if (keywords.length > 0) {
        broadFilters.keywords = { kind: 'textList', include: keywords.slice(0, 3), mode: 'contains' };
      } else if (spec.targetIndustries?.length) {
        broadFilters.industry = { kind: 'multiSelect', include: spec.targetIndustries.slice(0, 2) };
      }
      const res3 = await loopster.searchCompanies(broadFilters, 14);
      parseRecords(res3.records || []);
    }
  } catch (err) {
    console.warn('discoverFundedNicheCompanies fallback:', err);
  }

  return signalMap;
}

export async function discoverHiringSignals(
  loopster: LoopsterClient,
  spec: GtmSpec,
  excludeDomain: string
): Promise<Map<string, HiringCompanySignal>> {
  const signalMap = new Map<string, HiringCompanySignal>();
  const titles = (spec.hiringSignalTitles || ['Software Engineer', 'DevOps']).slice(0, 3);

  try {
    let hiringRes = await loopster.searchCompaniesHiring(
      {
        jobTitle: { include: titles, mode: 'contains' },
        hideStaffingAgencies: true,
        postedWithinDays: 30,
        companySizeBand: ['11-50', '51-200', '201-500'],
      },
      8
    );

    if ((hiringRes.records || []).length < 4) {
      hiringRes = await loopster.searchCompaniesHiring(
        {
          jobTitle: { include: titles, mode: 'contains' },
          hideStaffingAgencies: true,
          postedWithinDays: 30,
        },
        8
      );
    }

    const candidates: Array<{
      domain: string;
      companyName: string;
      matchingJobs: number;
      newestPostAt: string;
      companyLinkedinUrl: string;
      industry: string;
      sizeBand: string;
    }> = [];

    for (const rec of hiringRes.records || []) {
      const f = rec.fields || {};
      const domain = String(f.domain || '').toLowerCase().trim();
      if (!domain || domain === excludeDomain || SKIP_DOMAINS.has(domain)) continue;
      candidates.push({
        domain,
        companyName: String(f.companyName || domain).trim(),
        matchingJobs: Number(f.matchingJobs || 1),
        newestPostAt: String(f.newestPostAt || '').slice(0, 10),
        companyLinkedinUrl: String(f.linkedinUrl || '').trim(),
        industry: String(f.industry || 'Technology').trim(),
        sizeBand: String(f.sizeBand || '51-200').trim(),
      });
    }

    if (candidates.length === 0) return signalMap;

    const domainList = candidates.slice(0, 8).map((c) => c.domain);
    const jobsRes = await loopster.searchJobs(
      {
        jobTitle: { include: titles, mode: 'contains' },
        specificCompanies: domainList,
        postedWithinDays: 30,
      },
      12
    );

    const jobByDomain = new Map<string, { title: string; jobUrl: string; postedAt: string }>();
    for (const jr of jobsRes.records || []) {
      const jf = jr.fields || {};
      const dom = String(jf.companyDomain || '').toLowerCase().trim();
      const jobUrl = String(jf.jobUrl || '').trim();
      if (!dom || !jobUrl || jobByDomain.has(dom)) continue;
      jobByDomain.set(dom, {
        title: String(jf.title || titles[0]).trim(),
        jobUrl,
        postedAt: String(jf.postedAt || '').slice(0, 10),
      });
    }

    for (const c of candidates) {
      const job = jobByDomain.get(c.domain);
      const directUrl = job?.jobUrl || '';
      const hasDirectJobPost =
        Boolean(directUrl) &&
        /(jobs\/view|greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|boards\.|smartrecruiters|breezy)/i.test(
          directUrl
        );
      signalMap.set(c.domain, {
        domain: c.domain,
        companyName: c.companyName,
        matchingJobs: c.matchingJobs,
        newestPostAt: job?.postedAt || c.newestPostAt,
        sampleJobTitle: job?.title || titles[0],
        jobUrl:
          directUrl ||
          (c.companyLinkedinUrl ? `${c.companyLinkedinUrl.replace(/\/$/, '')}/jobs/` : `https://${c.domain}/careers`),
        hasDirectJobPost,
        companyLinkedinUrl: c.companyLinkedinUrl,
        industry: c.industry,
        sizeBand: c.sizeBand,
      });
    }
  } catch (err) {
    console.warn('discoverHiringSignals fallback:', err);
  }

  return signalMap;
}

export async function fetchGoogleNewsProof(
  companyName: string,
  keywords: string[] = []
): Promise<{ headline: string; url: string; publishedAt: string } | null> {
  if (!companyName || companyName.length < 2) return null;
  const kwClause = keywords.length > 0 ? keywords.slice(0, 3).join(' OR ') : 'funding OR launches OR announces';
  const query = `"${companyName}" (${kwClause} OR raises OR expands)`;
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;

  try {
    const res = await fetch(rssUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LoopsterAutopilot/1.0)' },
      signal: AbortSignal.timeout(3200),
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
    const pubDate = (item.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '').trim();

    if (!titleRaw || !link) return null;
    const cleanCompany = companyName.replace(/[^a-zA-Z0-9 ]/g, '').trim().toLowerCase();
    const firstWord = cleanCompany.split(/\s+/)[0];
    if (firstWord && firstWord.length >= 3 && !titleRaw.toLowerCase().includes(firstWord)) {
      return null;
    }

    return {
      headline: sanitizeCopy(titleRaw.slice(0, 140)),
      url: link,
      publishedAt: pubDate.slice(0, 16),
    };
  } catch {
    return null;
  }
}

export function checkNewInRoleSignal(
  roleStartedAt: string,
  title: string,
  linkedinUrl: string
): { label: string; proofUrl: string; proofLabel: string } | null {
  if (!roleStartedAt || !linkedinUrl) return null;
  if (roleStartedAt >= '2026-03-01') {
    return {
      label: sanitizeCopy(`New ${title} (started ${roleStartedAt.slice(0, 7)})`),
      proofUrl: linkedinUrl,
      proofLabel: 'LinkedIn Profile ↗',
    };
  }
  return null;
}

export function composeWhyNowAndOpener(
  spec: GtmSpec,
  buyer: {
    firstName: string;
    fullName: string;
    title: string;
    companyName: string;
    companyDomain: string;
    companySize: string;
    companyIndustry: string;
  },
  sig: {
    signalType: BuyerSignalResult['signalType'];
    signalLabel: string;
    signalProofUrl: string;
    signalProofLabel: string;
    extraContext?: string;
  }
): BuyerSignalResult {
  const first = buyer.firstName || buyer.fullName.split(' ')[0] || 'there';
  const pain = cleanPhraseForSentence(spec.painPoint || 'manual operational bottlenecks');
  const company = toDisplayCompanyName(spec.companyName, '');
  const clientProof =
    spec.detectedClients && spec.detectedClients.length > 0
      ? ` (similar to our work with ${spec.detectedClients.slice(0, 2).join(' and ')})`
      : '';

  if (sig.signalType === 'funded_growth') {
    const contextPart = sig.extraContext ? ` ${sig.extraContext}.` : '';
    return {
      ...sig,
      whyNow: sanitizeCopy(
        `${buyer.companyName} matches ${company}'s target niche: ${sig.signalLabel}.${contextPart} ${spec.signalThesis} As ${buyer.title}, ${first} owns ${pain}.`
      ),
      personalizedOpener: sanitizeCopy(
        `Hi ${first}, saw ${buyer.companyName}'s momentum (${sig.signalLabel}). Teams at this stage usually run into ${pain}. At ${company}${clientProof}, we help turn launches into real attention. Worth a quick chat?`
      ),
    };
  }

  if (sig.signalType === 'hiring_jobs') {
    const cleanSignal = sanitizeCopy(sig.signalLabel).replace(/\s*\(\d{4}-\d{2}-\d{2}\)\s*$/, '').trim();
    const hiringPhrase = cleanSignal.replace(/^Hiring\b/, 'hiring');
    return {
      ...sig,
      whyNow: sanitizeCopy(
        `${buyer.companyName} is ${hiringPhrase}. ${spec.signalThesis} As ${buyer.title}, ${first} owns solving ${pain}.`
      ),
      personalizedOpener: sanitizeCopy(
        `Hi ${first}, saw ${buyer.companyName} is ${hiringPhrase}. Teams scaling that fast usually run into ${pain}. ${company} solves that out of the box.`
      ),
    };
  }

  if (sig.signalType === 'news_announcement') {
    const extra = sig.extraContext ? ` (${sig.extraContext})` : '';
    return {
      ...sig,
      whyNow: sanitizeCopy(
        `Recent news ("${sig.signalLabel}")${extra} signals active budget and momentum at ${buyer.companyName}, making ${buyer.title} a prime buyer for ${company}.`
      ),
      personalizedOpener: sanitizeCopy(
        `Hi ${first}, congrats on the recent headline ("${sig.signalLabel.slice(0, 75)}"). With ${buyer.companyName} pushing forward${clientProof}, wanted to share how ${company} solves ${pain}.`
      ),
    };
  }

  if (sig.signalType === 'new_in_role') {
    return {
      ...sig,
      whyNow: sanitizeCopy(
        `${sig.signalLabel} at ${buyer.companyName} (${buyer.companySize} emp). New leaders in their first 9 months actively overhaul their stack to fix ${pain}.`
      ),
      personalizedOpener: sanitizeCopy(
        `Hi ${first}, congrats on stepping into the ${buyer.title} seat at ${buyer.companyName}. As you audit tooling around ${pain}, worth a quick look at ${company}?`
      ),
    };
  }

  return {
    ...sig,
    whyNow: sanitizeCopy(
      `${buyer.title} at ${buyer.companyName} (${buyer.companySize} emp, ${buyer.companyIndustry}) matches ${company}'s ${spec.pricingSignal} buyer profile.`
    ),
    personalizedOpener: sanitizeCopy(
      `Hi ${first}, noticed ${buyer.companyName} is growing across ${buyer.companyIndustry}. At ${company}${clientProof}, we help ${buyer.title}s solve ${pain}.`
    ),
  };
}
