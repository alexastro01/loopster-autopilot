import type {
  B2BVerdict,
  BuyerRecord,
  CompileInput,
  Env,
  GtmSpec,
  LoopsterAccountProfile,
  LoopsterFitSignal,
  StartupContact,
  StartupRecord,
  StartupSource,
} from '../types';
import { classifyAndCompileGtmSpec } from './classifier';
import {
  crawlStartupSite,
  discoverCompanyTwitterHandle,
  normalizeUrlAndDomain,
} from './crawler';
import { dispatchEmailIfLive } from './email';
import {
  LoopsterClient,
  type LoopsterBuyerRow,
  type LoopsterSearchRecord,
} from './loopster';
import {
  checkNewInRoleSignal,
  composeWhyNowAndOpener,
  discoverFundedNicheCompanies,
  discoverHiringSignals,
  fetchGoogleNewsProof,
  formatUsdCompact,
  type FundedNicheSignal,
  type HiringCompanySignal,
} from './signals';
import { cleanJobTitle, sanitizeCopy } from './text';

export interface CompileResult {
  startup: StartupRecord;
  buyers: BuyerRecord[];
  masterShareUrl: string;
  quotaWarning?: string;
  timings: {
    crawlMs: number;
    classifyMs: number;
    loopsterSearchMs: number;
    loopsterTableMs: number;
    totalMs: number;
  };
}

interface ParsedBuyerDraft {
  firstName: string;
  fullName: string;
  title: string;
  seniority: string;
  companyName: string;
  companyDomain: string;
  companyIndustry: string;
  companySize: string;
  linkedinUrl: string;
  companyLinkedinUrl: string;
  roleStartedAt: string;
}

const TARGET_BUYERS = 5;

const NOISE_ROLE_RE =
  /\b(infrastructure|facilities|maintenance|helpdesk|it support|receptionist|warehouse|driver|nurse|dentist|pharmacist|paralegal|qa tester|sysadmin|help desk|office manager|executive assistant)\b/i;

function isRelevantBuyerTitle(title: string, spec: GtmSpec): boolean {
  const t = (title || '').toLowerCase();
  if (!t || NOISE_ROLE_RE.test(t)) return false;

  const targetJoined = spec.targetBuyerTitles.join(' ').toLowerCase();
  const wantsHr = /\b(hr|people|talent|recruit)\b/.test(targetJoined);
  const wantsEng = /\b(cto|engineer|devops|security|ciso|developer)\b/.test(targetJoined);
  const wantsFinance = /\b(cfo|finance|controller|accounting|treasury)\b/.test(targetJoined);

  if (!wantsHr && /\b(human resources|talent acquisition|recruiter|people ops)\b/.test(t)) {
    return false;
  }
  if (!wantsEng && /\b(software engineer|devops|site reliability|infrastructure|it director|network engineer)\b/.test(t)) {
    return false;
  }
  if (!wantsFinance && /\b(accountant|bookkeeper|controller|tax|audit)\b/.test(t)) {
    return false;
  }

  for (const target of spec.targetBuyerTitles) {
    const cleanTarget = target.toLowerCase().trim();
    if (cleanTarget && t.includes(cleanTarget)) return true;
    const words = cleanTarget
      .replace(/\b(of|and|the|head|vp|chief|director|manager)\b/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    if (words.some((w) => t.includes(w))) return true;
  }

  if (spec.loopsterSegment === 'agency' || /\b(marketing|growth|cmo|demand|brand)\b/.test(targetJoined)) {
    return /\b(cmo|marketing|growth|demand|brand|content|seo|paid|social|partnerships|community|revenue|cro|founder|co-founder|ceo|managing partner|president)\b/.test(
      t
    );
  }

  return /\b(founder|co-founder|ceo|coo|cmo|cro|cto|cfo|vp|head of|chief|president)\b/.test(t);
}

function makeSlug(domain: string): string {
  return domain
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function extractRawBuyers(
  records: LoopsterSearchRecord[],
  excludeDomain: string,
  maxPerCompany = 1,
  spec?: GtmSpec
): ParsedBuyerDraft[] {
  const out: ParsedBuyerDraft[] = [];
  const perCompanyCount = new Map<string, number>();

  for (const r of records) {
    const f = r.fields || {};
    const companyDomain = String(f.companyDomain || '').toLowerCase().trim();
    if (companyDomain && companyDomain === excludeDomain) continue;

    const fullName = String(f.name || `${f.firstName || ''} ${f.lastName || ''}`).trim();
    const firstName = String(f.firstName || fullName.split(' ')[0] || 'there').trim();
    const title = String(f.title || 'Decision Maker').trim();
    if (spec && !isRelevantBuyerTitle(title, spec)) continue;

    const companyName = String(f.companyName || companyDomain || 'Private Company').trim();
    const linkedinUrl = String(f.linkedinUrl || '').trim();
    if (!fullName) continue;

    const compKey = (companyDomain || companyName).toLowerCase();
    const currentCount = perCompanyCount.get(compKey) || 0;
    if (currentCount >= maxPerCompany) continue;
    perCompanyCount.set(compKey, currentCount + 1);

    out.push({
      firstName,
      fullName,
      title,
      seniority: String(f.seniority || 'Leader').trim(),
      companyName,
      companyDomain,
      companyIndustry: String(f.companyIndustry || 'Technology').trim(),
      companySize: String(f.companySizeBand || '21-50').trim(),
      linkedinUrl,
      companyLinkedinUrl: String(f.companyLinkedinUrl || '').trim(),
      roleStartedAt: String(f.roleStartedAt || '').trim(),
    });
  }

  return out;
}

async function buildEnrichedBuyer(
  spec: GtmSpec,
  buyer: ParsedBuyerDraft,
  hiringMap: Map<string, HiringCompanySignal>,
  fundedMap: Map<string, FundedNicheSignal>,
  allowNewsFetch: boolean,
  loopster?: LoopsterClient
): Promise<Omit<BuyerRecord, 'id' | 'startup_id' | 'created_at'>> {
  const hiring = buyer.companyDomain ? hiringMap.get(buyer.companyDomain) : undefined;
  const funded = buyer.companyDomain ? fundedMap.get(buyer.companyDomain) : undefined;

  let sigMeta: {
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
    extraContext?: string;
  };

  if (hiring) {
    const cleanTitle = cleanJobTitle(hiring.sampleJobTitle);
    const dateSuffix = hiring.newestPostAt ? ` (${hiring.newestPostAt})` : '';
    const hiringLabel =
      hiring.matchingJobs === 1
        ? `Hiring ${cleanTitle}${dateSuffix}`
        : `Hiring across ${hiring.matchingJobs} open roles, incl. ${cleanTitle}${dateSuffix}`;
    sigMeta = {
      signalType: 'hiring_jobs',
      signalLabel: hiringLabel,
      signalProofUrl: hiring.jobUrl,
      signalProofLabel: hiring.hasDirectJobPost ? 'Job Post ↗' : 'Careers ↗',
    };
  } else if (funded) {
    const parts: string[] = [];
    if (funded.foundedYear) parts.push(`Founded ${funded.foundedYear}`);
    const money = formatUsdCompact(funded.totalFunding);
    if (money) parts.push(`${money} raised`);
    if (funded.fundingRounds && !money) parts.push(`${funded.fundingRounds} funding rounds`);
    const tagPart = parts.length > 0 ? ` (${parts.join(' • ')})` : '';
    const fundedLabel = sanitizeCopy(
      `Funded ${funded.industry} startup${tagPart}`
    );

    const news = allowNewsFetch ? await fetchGoogleNewsProof(buyer.companyName, spec.newsKeywords) : null;
    if (news) {
      sigMeta = {
        signalType: 'news_announcement',
        signalLabel: news.headline,
        signalProofUrl: news.url,
        signalProofLabel: 'News Source ↗',
        extraContext: fundedLabel,
      };
    } else {
      const proofUrl = funded.companyLinkedinUrl || (buyer.companyDomain ? `https://${buyer.companyDomain}` : buyer.linkedinUrl);
      sigMeta = {
        signalType: 'funded_growth',
        signalLabel: fundedLabel,
        signalProofUrl: proofUrl,
        signalProofLabel: funded.companyLinkedinUrl ? 'Company LinkedIn ↗' : 'Company Site ↗',
        extraContext: funded.tagline || undefined,
      };
    }
  } else {
    const newRole = checkNewInRoleSignal(buyer.roleStartedAt, buyer.title, buyer.linkedinUrl);
    if (newRole) {
      sigMeta = {
        signalType: 'new_in_role',
        signalLabel: newRole.label,
        signalProofUrl: newRole.proofUrl,
        signalProofLabel: newRole.proofLabel,
      };
    } else if (allowNewsFetch) {
      const news = await fetchGoogleNewsProof(buyer.companyName, spec.newsKeywords);
      if (news) {
        sigMeta = {
          signalType: 'news_announcement',
          signalLabel: news.headline,
          signalProofUrl: news.url,
          signalProofLabel: 'News Source ↗',
        };
      } else {
        const fallbackUrl = buyer.companyLinkedinUrl
          ? buyer.companyLinkedinUrl
          : buyer.companyDomain
          ? `https://${buyer.companyDomain}`
          : buyer.linkedinUrl;
        sigMeta = {
          signalType: 'icp_match',
          signalLabel: `Verified ${buyer.companyIndustry} ICP (${buyer.companySize} emp)`,
          signalProofUrl: fallbackUrl,
          signalProofLabel: buyer.companyLinkedinUrl ? 'Company LinkedIn ↗' : 'Company Site ↗',
        };
      }
    } else {
      const fallbackUrl = buyer.companyLinkedinUrl
        ? buyer.companyLinkedinUrl
        : buyer.companyDomain
        ? `https://${buyer.companyDomain}`
        : buyer.linkedinUrl;
      sigMeta = {
        signalType: 'icp_match',
        signalLabel: `Verified ${buyer.companyIndustry} ICP (${buyer.companySize} emp)`,
        signalProofUrl: fallbackUrl,
        signalProofLabel: buyer.companyLinkedinUrl ? 'Company LinkedIn ↗' : 'Company Site ↗',
      };
    }
  }

  const nameParts = buyer.fullName.trim().split(/\s+/);
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
  const [composed, emailRes, twitterRes] = await Promise.all([
    Promise.resolve(composeWhyNowAndOpener(spec, buyer, sigMeta)),
    loopster && buyer.companyDomain
      ? loopster
          .findWorkEmail({
            linkedinUrl: buyer.linkedinUrl,
            firstName: buyer.firstName,
            lastName,
            domain: buyer.companyDomain,
          })
          .catch(() => ({ email: null, status: 'not_checked' }))
      : Promise.resolve({ email: null, status: 'not_checked' }),
    buyer.companyDomain
      ? discoverCompanyTwitterHandle(buyer.companyDomain).catch(() => null)
      : Promise.resolve(null),
  ]);

  return {
    full_name: buyer.fullName,
    title: buyer.title,
    seniority: buyer.seniority,
    company_name: buyer.companyName,
    company_domain: buyer.companyDomain,
    company_industry: buyer.companyIndustry,
    company_size: buyer.companySize,
    linkedin_url: buyer.linkedinUrl,
    fit_reason: composed.whyNow,
    signal_type: composed.signalType,
    signal_label: composed.signalLabel,
    signal_proof_url: composed.signalProofUrl,
    signal_proof_label: composed.signalProofLabel,
    why_now: composed.whyNow,
    personalized_opener: composed.personalizedOpener,
    photo_url: null,
    company_logo_url: buyer.companyDomain
      ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(buyer.companyDomain)}&sz=128`
      : null,
    email: emailRes.email || null,
    twitter_url: twitterRes?.url || null,
    twitter_handle: twitterRes?.handle || null,
  };
}

function whyContactForTitle(title: string): string {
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
  if (/(cto|engineering|operations|coo)/.test(t)) {
    return 'Evaluates API/MCP data pipelines and workflow automation reliability.';
  }
  return 'Key GTM stakeholder for scaling B2B customer acquisition.';
}

export function buildLoopsterAccountProfile(opts: {
  spec: GtmSpec;
  domain: string;
  fetchedPages: string[];
  pricingSignals: string[];
  source: StartupSource;
  buyerCount: number;
  micrositeUrl: string;
  loopsterShareUrl?: string | null;
}): LoopsterAccountProfile {
  const { spec, domain, fetchedPages, pricingSignals, source, buyerCount, micrositeUrl, loopsterShareUrl } = opts;
  const company = spec.companyName;
  const sourceCopy: Record<StartupSource, { label: string; detail: string; proofLabel: string }> = {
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
      detail: `${company} was compiled live with ${spec.targetBuyerTitles.slice(0, 2).join(' and ')} buyer personas ready to target immediately.`,
      proofLabel: 'Company Site ↗',
    },
  };

  const srcMeta = sourceCopy[source] || sourceCopy.playground;
  const pricingProofUrl = fetchedPages.includes('/pricing') ? `https://${domain}/pricing` : `https://${domain}`;
  const pricingEvidence =
    pricingSignals.length > 0 ? pricingSignals.slice(0, 3).join(', ') : spec.pricingSignal;

  const segmentBadge =
    spec.loopsterSegment === 'agency'
      ? 'Agency Account (Add clients without per-credit cost)'
      : spec.loopsterSegment === 'recruiting'
      ? 'Recruiting Account'
      : 'B2B SaaS / Revenue Team';
  const clientsClause =
    spec.detectedClients && spec.detectedClients.length > 0
      ? ` Observed clients: ${spec.detectedClients.slice(0, 4).join(', ')}.`
      : '';

  const signals: LoopsterFitSignal[] = [
    {
      type: 'launch_trigger',
      label: srcMeta.label,
      detail: sanitizeCopy(srcMeta.detail),
      proofUrl: `https://${domain}`,
      proofLabel: srcMeta.proofLabel,
    },
    {
      type: 'b2b_offer',
      label: `${segmentBadge} (${spec.pricingSignal})`,
      detail: sanitizeCopy(
        `${spec.wouldBuyLoopsterReason || `Crawled ${domain} and verified active B2B positioning (${pricingEvidence}).`}${clientsClause}`
      ),
      proofUrl: pricingProofUrl,
      proofLabel: fetchedPages.includes('/pricing') ? 'Verified /pricing ↗' : 'Verified Site ↗',
    },
    {
      type: 'clay_savings',
      label:
        buyerCount > 0
          ? `${buyerCount} Client Buyers Ready + Illustrative Stack Savings`
          : 'Flat-Rate Economics ($179/mo base)',
      detail: sanitizeCopy(
        buyerCount > 0
          ? `Loopster ($179/mo base, ~$209/mo at 10k leads/mo) replaces ~$600-$815/mo illustrative credit-metered spend. We compiled ${buyerCount} buyers for ${company} upfront.`
          : `Loopster ($179/mo base, ~$209/mo at 10k leads/mo) replaces ~$600-$815/mo illustrative credit-metered spend with unlimited native tables.`
      ),
      proofUrl: loopsterShareUrl || micrositeUrl,
      proofLabel: loopsterShareUrl ? 'Open Built Table ↗' : 'View Pipeline ↗',
    },
    {
      type: 'qualification',
      label: `Qualified Non-Competitor (${spec.b2bScore}/100 Fit)`,
      detail: sanitizeCopy(
        `${company} targets ${spec.targetBuyerTitles.slice(0, 3).join(', ')} (${spec.targetSizeBands.join(', ')} emp) using ${spec.signalStrategy || 'hiring_intent'} signals.`
      ),
      proofUrl: micrositeUrl,
      proofLabel: 'Client Pipeline ↗',
    },
  ];

  const urgencyScore = Math.min(99, Math.max(72, spec.b2bScore + (buyerCount >= TARGET_BUYERS ? 8 : 3)));

  return {
    headline: sanitizeCopy(
      spec.wouldBuyLoopsterReason ||
        `${company} is actively selling a ${spec.pricingSignal} offer to ${spec.targetBuyerTitles.slice(0, 2).join(' & ')}, making Loopster an immediate flat-fee pipeline upgrade.`
    ),
    urgencyScore,
    recommendedAngle: sanitizeCopy(
      buyerCount > 0
        ? `Lead with the ${buyerCount} signal-verified client buyers already compiled for ${company} instead of pitching features, then show ~$4.7k-$7.2k/yr illustrative savings vs credit-metered tools.`
        : `Lead with ${company}'s custom ICP strategy compiled on Loopster, then show ~$4.7k-$7.2k/yr illustrative savings vs credit-metered tools.`
    ),
    estimatedClaySavingsYr: 7272,
    signals,
  };
}

export async function compileStartup(
  env: Env,
  origin: string,
  input: CompileInput
): Promise<CompileResult> {
  const tStart = Date.now();
  const loopster = new LoopsterClient(env.LOOPSTER_API_KEY);
  const { domain } = normalizeUrlAndDomain(input.url);
  const slug = makeSlug(domain);
  const micrositeUrl = `${origin}/pipeline/${slug}`;

  // 1. Crawl startup homepage + /pricing
  const tCrawl0 = Date.now();
  const site = await crawlStartupSite(input.url, input.hintSummary);
  const crawlMs = Date.now() - tCrawl0;

  // 2. Workers AI B2B Offer Classification & Signal Thesis
  const tClass0 = Date.now();
  const spec = await classifyAndCompileGtmSpec(env, site, input.name, input.hintPricing);
  const classifyMs = Date.now() - tClass0;

  let verdict: B2BVerdict = 'qualified';
  if (spec.isCompetitor) verdict = 'rejected_competitor';
  else if (!spec.isB2B) verdict = 'rejected_b2c';

  // 3. Find Decision-Maker Contacts Roster (Founder/CEO/Growth/Sales) + Signal-First Buyers via Loopster MCP
  const tSearch0 = Date.now();
  const targetCompanyTitles = [
    'Founder',
    'Co-Founder',
    'CEO',
    'Head of Growth',
    'VP of Sales',
    'CRO',
    'Head of Marketing',
    'COO',
    'CTO',
  ];
  let founderName = '';
  let founderTitle = '';
  let founderLinkedin = '';
  let founderFirstName = 'there';
  let founderLastName = '';
  const contactsRoster: StartupContact[] = [];

  try {
    let founderRes = await loopster.searchPeople(
      {
        specificCompanies: { kind: 'textList', include: [site.domain], mode: 'exact' },
        jobTitle: { kind: 'textList', include: targetCompanyTitles, mode: 'contains' },
      },
      8
    );

    if (!founderRes.records?.length && spec.companyName) {
      founderRes = await loopster.searchPeople(
        {
          specificCompanies: { kind: 'textList', include: [spec.companyName], mode: 'exact' },
          jobTitle: { kind: 'textList', include: targetCompanyTitles, mode: 'contains' },
        },
        8
      );
    }

    const matchingContacts = (founderRes.records || []).filter((r) => {
      const f = r.fields || {};
      const cDom = String(f.companyDomain || '').toLowerCase().trim();
      const cName = String(f.companyName || '').toLowerCase().trim();
      return (
        (cDom && (cDom === site.domain || cDom.endsWith('.' + site.domain))) ||
        (cName && cName === spec.companyName.toLowerCase())
      );
    });

    const seenContactKeys = new Set<string>();
    for (const rec of matchingContacts) {
      const f = rec.fields || {};
      const cName = String(f.name || `${f.firstName || ''} ${f.lastName || ''}`).trim();
      if (!cName) continue;
      const cLi = String(f.linkedinUrl || '').trim();
      const dedupKey = (cLi || cName).toLowerCase();
      if (seenContactKeys.has(dedupKey)) continue;
      seenContactKeys.add(dedupKey);
      const cTitle = String(f.title || 'Leadership').trim();
      contactsRoster.push({
        name: cName,
        firstName: String(f.firstName || cName.split(' ')[0] || 'there').trim(),
        title: cTitle,
        seniority: String(f.seniority || 'Leader').trim(),
        linkedinUrl: cLi,
        photoUrl: null,
        whyContact: whyContactForTitle(cTitle),
      });
      if (contactsRoster.length >= 4) break;
    }

    const topContact = matchingContacts[0]?.fields;
    if (topContact) {
      founderName = String(topContact.name || '').trim();
      founderFirstName = String(topContact.firstName || founderName.split(' ')[0] || 'there').trim();
      founderLastName = String(topContact.lastName || founderName.split(' ').slice(1).join(' ') || '').trim();
      founderTitle = String(topContact.title || 'Founder').trim();
      founderLinkedin = String(topContact.linkedinUrl || '').trim();
    }
  } catch (err) {
    console.warn('Founder/contact lookup failed:', err);
  }

  let founderEmail: string | null = null;
  let founderEmailStatus = 'not_checked';
  if (input.lookupFounderEmail && (founderLinkedin || (founderFirstName && founderLastName && founderFirstName !== 'there'))) {
    const emailRes = await loopster.findWorkEmail({
      linkedinUrl: founderLinkedin,
      firstName: founderFirstName,
      lastName: founderLastName,
      domain: site.domain,
    });
    founderEmail = emailRes.email;
    founderEmailStatus = emailRes.status;
    if (contactsRoster.length > 0) {
      contactsRoster[0].email = founderEmail;
      contactsRoster[0].emailStatus = founderEmailStatus;
    }
  }

  const shouldPullBuyers = verdict === 'qualified' || input.source === 'playground';
  let enrichedBuyers: Array<Omit<BuyerRecord, 'id' | 'startup_id' | 'created_at'>> = [];
  let quotaWarning: string | undefined;
  const checkQuotaErr = (err: unknown) => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('402') || msg.includes('trial_limit')) {
      quotaWarning =
        'Loopster trial or workspace limit reached. Upgrade or update LOOPSTER_API_KEY to pull additional records.';
    }
  };

  if (shouldPullBuyers) {
    const strategy = spec.signalStrategy || 'funded_young_niche';
    let hiringMap = new Map<string, HiringCompanySignal>();
    let fundedMap = new Map<string, FundedNicheSignal>();

    const draftPool: ParsedBuyerDraft[] = [];
    const seenKeys = new Set<string>();
    const seenCompanyDomains = new Set<string>();

    const pushDrafts = (list: ParsedBuyerDraft[]) => {
      for (const item of list) {
        if (draftPool.length >= TARGET_BUYERS) break;
        const compKey = (item.companyDomain || item.companyName).toLowerCase().trim();
        if (!compKey || seenCompanyDomains.has(compKey)) continue;
        const key = (item.linkedinUrl || `${item.fullName}|${compKey}`).toLowerCase();
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        seenCompanyDomains.add(compKey);
        draftPool.push(item);
      }
    };

    if (strategy === 'funded_young_niche' || strategy === 'new_exec_growth') {
      fundedMap = await discoverFundedNicheCompanies(loopster, spec, site.domain);
      const fundedDomains = Array.from(fundedMap.keys()).slice(0, 14);

      if (fundedDomains.length > 0) {
        try {
          const titleRes = await loopster.searchPeople(
            {
              specificCompanies: { kind: 'textList', include: fundedDomains, mode: 'exact' },
              jobTitle: { kind: 'textList', include: spec.targetBuyerTitles, mode: 'contains' },
            },
            15
          );
          pushDrafts(extractRawBuyers(titleRes.records || [], site.domain, 1, spec));
        } catch (err) {
          checkQuotaErr(err);
          console.warn('Funded-niche title search failed:', err);
        }

        if (draftPool.length < TARGET_BUYERS) {
          try {
            const seniorRes = await loopster.searchPeople(
              {
                specificCompanies: { kind: 'textList', include: fundedDomains, mode: 'exact' },
                seniority: {
                  kind: 'multiSelect',
                  include: ['C Suite', 'VP', 'Head', 'Owner', 'Director'],
                },
              },
              15
            );
            pushDrafts(extractRawBuyers(seniorRes.records || [], site.domain, 1, spec));
          } catch (err) {
            checkQuotaErr(err);
            console.warn('Funded-niche seniority fallback failed:', err);
          }
        }
      }

      // Secondary signal cascade: if < 5 buyers, check Hiring Intent signals too
      if (draftPool.length < TARGET_BUYERS) {
        hiringMap = await discoverHiringSignals(loopster, spec, site.domain);
        const hiringDomains = Array.from(hiringMap.keys()).slice(0, 10);
        if (hiringDomains.length > 0) {
          try {
            const hRes = await loopster.searchPeople(
              {
                specificCompanies: { kind: 'textList', include: hiringDomains, mode: 'exact' },
                jobTitle: { kind: 'textList', include: spec.targetBuyerTitles, mode: 'contains' },
              },
              12
            );
            pushDrafts(extractRawBuyers(hRes.records || [], site.domain, 1, spec));
          } catch (err) {
            checkQuotaErr(err);
          }
        }
      }
    } else {
      // Hiring Intent primary
      hiringMap = await discoverHiringSignals(loopster, spec, site.domain);
      const hiringDomains = Array.from(hiringMap.keys()).slice(0, 10);

      if (hiringDomains.length > 0) {
        try {
          const titleRes = await loopster.searchPeople(
            {
              specificCompanies: { kind: 'textList', include: hiringDomains, mode: 'exact' },
              jobTitle: { kind: 'textList', include: spec.targetBuyerTitles, mode: 'contains' },
            },
            15
          );
          pushDrafts(extractRawBuyers(titleRes.records || [], site.domain, 1, spec));
        } catch (err) {
          checkQuotaErr(err);
        }

        if (draftPool.length < TARGET_BUYERS) {
          try {
            const seniorRes = await loopster.searchPeople(
              {
                specificCompanies: { kind: 'textList', include: hiringDomains, mode: 'exact' },
                seniority: {
                  kind: 'multiSelect',
                  include: ['C Suite', 'VP', 'Head', 'Director', 'Owner'],
                },
              },
              15
            );
            pushDrafts(extractRawBuyers(seniorRes.records || [], site.domain, 1, spec));
          } catch (err) {
            checkQuotaErr(err);
          }
        }
      }

      // Secondary signal cascade: Funded niche startups
      if (draftPool.length < TARGET_BUYERS) {
        fundedMap = await discoverFundedNicheCompanies(loopster, spec, site.domain);
        const freeDomains = Array.from(fundedMap.keys()).slice(0, 12);
        if (freeDomains.length > 0) {
          try {
            const freeRes = await loopster.searchPeople(
              {
                specificCompanies: { kind: 'textList', include: freeDomains, mode: 'exact' },
                jobTitle: { kind: 'textList', include: spec.targetBuyerTitles, mode: 'contains' },
              },
              15
            );
            pushDrafts(extractRawBuyers(freeRes.records || [], site.domain, 1, spec));
          } catch (err) {
            checkQuotaErr(err);
          }
        }
      }
    }

    // 3B. ICP backfill cascade up to TARGET_BUYERS (5) with strict relevance + zero duplicate companies
    if (draftPool.length < TARGET_BUYERS) {
      try {
        const pass1 = await loopster.searchPeople(
          {
            jobTitle: { kind: 'textList', include: spec.targetBuyerTitles, mode: 'contains' },
            companyIndustry: { kind: 'multiSelect', include: spec.targetIndustries },
            companySizeBand: { kind: 'multiSelect', include: spec.targetSizeBands },
          },
          15
        );
        pushDrafts(extractRawBuyers(pass1.records || [], site.domain, 1, spec));
      } catch (err) {
        checkQuotaErr(err);
        console.warn('ICP pass1 fallback:', err);
      }
    }

    if (draftPool.length < TARGET_BUYERS) {
      try {
        const pass2 = await loopster.searchPeople(
          {
            jobTitle: { kind: 'textList', include: spec.targetBuyerTitles, mode: 'contains' },
            companySizeBand: { kind: 'multiSelect', include: spec.targetSizeBands },
            companyCountry: { kind: 'textList', include: ['US'], mode: 'exact' },
          },
          15
        );
        pushDrafts(extractRawBuyers(pass2.records || [], site.domain, 1, spec));
      } catch (err) {
        checkQuotaErr(err);
        console.warn('ICP pass2 fallback:', err);
      }
    }

    if (draftPool.length < TARGET_BUYERS) {
      try {
        const pass3 = await loopster.searchPeople(
          {
            jobTitle: {
              kind: 'textList',
              include: ['CMO', 'Head of Marketing', 'Head of Growth', 'VP of Marketing', 'Founder'],
              mode: 'contains',
            },
            companySizeBand: { kind: 'multiSelect', include: ['11-20', '21-50', '51-200'] },
          },
          15
        );
        pushDrafts(extractRawBuyers(pass3.records || [], site.domain, 1, spec));
      } catch (err) {
        checkQuotaErr(err);
        console.warn('ICP pass3 fallback:', err);
      }
    }

    // 3C. Enrich top 5 buyers with signal proof + email + X handle + Google News
    let newsBudget = 3;
    enrichedBuyers = await Promise.all(
      draftPool.slice(0, TARGET_BUYERS).map((draft) => {
        const hasHiring = Boolean(draft.companyDomain && hiringMap.has(draft.companyDomain));
        const hasNewRole = Boolean(checkNewInRoleSignal(draft.roleStartedAt, draft.title, draft.linkedinUrl));
        const allowNews = !hasHiring && !hasNewRole && newsBudget > 0;
        if (allowNews) newsBudget--;
        return buildEnrichedBuyer(spec, draft, hiringMap, fundedMap, allowNews, loopster);
      })
    );
  }
  const loopsterSearchMs = Date.now() - tSearch0;

  // Look up existing record first so re-compiles preserve existing table/photo/contact metadata if Loopster quota is hit
  const existing = await env.DB.prepare(
    `SELECT id, founder_name, founder_title, founder_linkedin, founder_email,
            founder_email_status, founder_photo_url, contacts_json,
            loopster_table_id, loopster_share_url
     FROM startups WHERE domain = ?`
  )
    .bind(site.domain)
    .first<{
      id: string;
      founder_name?: string | null;
      founder_title?: string | null;
      founder_linkedin?: string | null;
      founder_email?: string | null;
      founder_email_status?: string | null;
      founder_photo_url?: string | null;
      contacts_json?: string | null;
      loopster_table_id?: string | null;
      loopster_share_url?: string | null;
    }>();

  if (!founderName && existing?.founder_name) {
    founderName = existing.founder_name;
    founderFirstName = founderName.split(' ')[0] || 'there';
    founderTitle = founderTitle || existing.founder_title || 'Founder';
    founderLinkedin = founderLinkedin || existing.founder_linkedin || '';
  }
  if (!founderEmail && existing?.founder_email) {
    founderEmail = existing.founder_email;
    founderEmailStatus = existing.founder_email_status || founderEmailStatus;
  }
  if (contactsRoster.length === 0 && existing?.contacts_json) {
    try {
      const prevContacts = JSON.parse(existing.contacts_json) as StartupContact[];
      if (Array.isArray(prevContacts) && prevContacts.length > 0) {
        contactsRoster.push(...prevContacts);
      }
    } catch {}
  }

  // 4. Create dedicated Loopster Buyer Table + Share Link & append to Master Table (graceful on 402 trial_limit)
  const tTable0 = Date.now();
  let wsMasterTableId = '';
  let wsMasterShareUrl = '';
  let wsWorkbookId = '';

  try {
    const ws = await loopster.ensureHackathonWorkspace(env.DB);
    wsWorkbookId = ws.workbookId;
    wsMasterTableId = ws.masterTableId;
    wsMasterShareUrl = ws.masterShareUrl;
  } catch (err) {
    console.warn('Workspace sync fallback:', err);
    const cachedMaster = await env.DB.prepare('SELECT value FROM workspace_meta WHERE key = ?')
      .bind('master_share_url')
      .first<{ value: string }>();
    wsMasterShareUrl = cachedMaster?.value || '';
  }

  let loopsterTableId = existing?.loopster_table_id || '';
  let loopsterShareUrl = existing?.loopster_share_url || '';

  if (enrichedBuyers.length > 0 && wsWorkbookId) {
    const loopsterRows: LoopsterBuyerRow[] = enrichedBuyers.map((b) => ({
      Name: b.full_name,
      Title: b.title,
      Seniority: b.seniority,
      Company: b.company_name,
      Domain: b.company_domain,
      Industry: b.company_industry,
      Size: b.company_size,
      LinkedIn: b.linkedin_url,
      'X / Twitter': b.twitter_url || '',
      Email: b.email || '',
      'Buying Signal': b.signal_label || 'ICP Match',
      'Signal Proof URL': b.signal_proof_url || b.linkedin_url,
      'Why They Want Your Product': b.why_now || b.fit_reason,
      'Personalized Opener': b.personalized_opener || '',
    }));

    try {
      const tbl = await loopster.createBuyerTableWithShareLink(
        wsWorkbookId,
        spec.companyName,
        loopsterRows
      );
      if (tbl.tableId) loopsterTableId = tbl.tableId;
      if (tbl.shareUrl) loopsterShareUrl = tbl.shareUrl;
    } catch (err) {
      checkQuotaErr(err);
      console.warn('Loopster buyer table skipped (trial/quota limit):', err);
      if (!loopsterShareUrl && wsMasterShareUrl) {
        loopsterShareUrl = wsMasterShareUrl;
      }
    }
  }

  const emailGreetingName =
    founderFirstName && founderFirstName !== 'there'
      ? founderFirstName
      : `${spec.companyName} team`;
  const compiledCount = enrichedBuyers.length;
  const finalEmailSubject = sanitizeCopy(
    compiledCount > 0
      ? spec.outreachToFounderSubject.replace(/\{\{BUYER_COUNT\}\}/g, String(compiledCount)).replace(/\b15\b/g, String(compiledCount))
      : `mapped ${spec.companyName}'s ICP on Loopster`
  );
  const rawEmailBody =
    compiledCount > 0
      ? spec.outreachToFounderBody
          .replace(/\{\{BUYER_COUNT\}\}/g, String(compiledCount))
          .replace(/\b15\s+(live|signal-backed|qualified)/gi, `${compiledCount} $1`)
      : `Hi {{founder_first_name}}, I read ${site.domain} and mapped out ${spec.companyName}'s ideal client profile and signal thesis on Loopster.\n\nReview your ICP setup and signal rules here: {{MICROSITE_URL}}\n\nBuilt on Loopster ($179/mo base). Worth a look?`;
  const finalEmailBody = sanitizeCopy(
    rawEmailBody
      .replace(/\{\{founder_first_name\}\}/g, emailGreetingName)
      .replace(/\{\{MICROSITE_URL\}\}/g, micrositeUrl)
      .replace(/\{\{LOOPSTER_TABLE_URL\}\}/g, loopsterShareUrl || wsMasterShareUrl || micrositeUrl)
  );

  const emailDispatch = await dispatchEmailIfLive(env, {
    to: founderEmail || `founder@${site.domain}`,
    subject: finalEmailSubject,
    body: finalEmailBody,
    slug,
    startupName: spec.companyName,
  });

  if (wsMasterTableId) {
    try {
      await loopster.appendToMasterTable(wsMasterTableId, {
        Startup: spec.companyName,
        Domain: site.domain,
        Source: input.source || 'playground',
        'B2B Verdict': `${verdict} (${spec.b2bScore}/100)`,
        'Pricing Signal': spec.pricingSignal,
        Founder: founderName ? `${founderName} (${founderTitle})` : 'Not listed in native DB',
        'Founder Email': founderEmail ? `${founderEmail} [${founderEmailStatus}]` : founderEmailStatus,
        'Buyers Found': enrichedBuyers.length,
        'Live Microsite': micrositeUrl,
        'Loopster Buyer Table': loopsterShareUrl || 'N/A',
        'Email Status': emailDispatch.status,
      });
    } catch (err) {
      checkQuotaErr(err);
      console.warn('Master table append skipped (trial/quota limit):', err);
    }
  }
  const loopsterTableMs = Date.now() - tTable0;

  // 5. Persist in Cloudflare D1
  const now = new Date().toISOString();
  const startupId = existing?.id || crypto.randomUUID();
  const totalMs = Date.now() - tStart;

  const existingBuyerCountRow = existing?.id
    ? await env.DB.prepare('SELECT COUNT(*) as c FROM buyers WHERE startup_id = ?')
        .bind(startupId)
        .first<{ c: number }>()
    : null;
  const existingBuyerCount = Number(existingBuyerCountRow?.c || 0);
  const effectiveBuyerCount =
    enrichedBuyers.length > 0 ? enrichedBuyers.length : existingBuyerCount;

  const loopsterProfile = buildLoopsterAccountProfile({
    spec,
    domain: site.domain,
    fetchedPages: site.fetchedPages,
    pricingSignals: site.pricingSignals,
    source: input.source || 'playground',
    buyerCount: effectiveBuyerCount,
    micrositeUrl,
    loopsterShareUrl,
  });

  if (existing?.founder_photo_url && contactsRoster.length > 0 && !contactsRoster[0].photoUrl) {
    contactsRoster[0].photoUrl = existing.founder_photo_url;
  }

  const startupRow: StartupRecord = {
    id: startupId,
    slug,
    name: spec.companyName,
    domain: site.domain,
    url: site.normalizedUrl,
    source: input.source || 'playground',
    tagline: input.tagline || site.description || null,
    b2b_verdict: verdict,
    b2b_score: spec.b2bScore,
    offer_summary: spec.offerSummary,
    pricing_signal: spec.pricingSignal,
    gtm_spec_json: JSON.stringify(spec),
    founder_name: founderName || null,
    founder_title: founderTitle || null,
    founder_linkedin: founderLinkedin || null,
    founder_email: founderEmail,
    founder_email_status: founderEmailStatus,
    loopster_table_id: loopsterTableId || null,
    loopster_share_url: loopsterShareUrl || null,
    buyer_count: effectiveBuyerCount,
    compile_ms: totalMs,
    email_subject: finalEmailSubject,
    email_body: finalEmailBody,
    email_status: emailDispatch.status,
    logo_url: site.logoUrl,
    founder_photo_url: existing?.founder_photo_url || null,
    contacts_json: JSON.stringify(contactsRoster),
    loopster_signals_json: JSON.stringify(loopsterProfile),
    created_at: now,
  };

  await env.DB.prepare(
    `INSERT OR REPLACE INTO startups (
      id, slug, name, domain, url, source, tagline, b2b_verdict, b2b_score,
      offer_summary, pricing_signal, gtm_spec_json, founder_name, founder_title,
      founder_linkedin, founder_email, founder_email_status, loopster_table_id,
      loopster_share_url, buyer_count, compile_ms, email_subject, email_body,
      email_status, logo_url, founder_photo_url, contacts_json, loopster_signals_json,
      created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      startupRow.id,
      startupRow.slug,
      startupRow.name,
      startupRow.domain,
      startupRow.url,
      startupRow.source,
      startupRow.tagline,
      startupRow.b2b_verdict,
      startupRow.b2b_score,
      startupRow.offer_summary,
      startupRow.pricing_signal,
      startupRow.gtm_spec_json,
      startupRow.founder_name,
      startupRow.founder_title,
      startupRow.founder_linkedin,
      startupRow.founder_email,
      startupRow.founder_email_status,
      startupRow.loopster_table_id,
      startupRow.loopster_share_url,
      startupRow.buyer_count,
      startupRow.compile_ms,
      startupRow.email_subject,
      startupRow.email_body,
      startupRow.email_status,
      startupRow.logo_url || null,
      startupRow.founder_photo_url || null,
      startupRow.contacts_json || null,
      startupRow.loopster_signals_json || null,
      startupRow.created_at
    )
    .run();

  const buyerRecords: BuyerRecord[] = enrichedBuyers.map((b) => ({
    id: crypto.randomUUID(),
    startup_id: startupId,
    ...b,
    created_at: now,
  }));

  let finalBuyers: BuyerRecord[] = buyerRecords;
  if (buyerRecords.length > 0) {
    await env.DB.prepare('DELETE FROM buyers WHERE startup_id = ?').bind(startupId).run();
    await env.DB.batch(
      buyerRecords.map((b) =>
        env.DB.prepare(
          `INSERT INTO buyers (
            id, startup_id, full_name, title, seniority, company_name,
            company_domain, company_industry, company_size, linkedin_url,
            fit_reason, signal_type, signal_label, signal_proof_url,
            signal_proof_label, why_now, personalized_opener, photo_url,
            company_logo_url, email, twitter_url, twitter_handle, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          b.id,
          b.startup_id,
          b.full_name,
          b.title,
          b.seniority,
          b.company_name,
          b.company_domain,
          b.company_industry,
          b.company_size,
          b.linkedin_url,
          b.fit_reason,
          b.signal_type,
          b.signal_label,
          b.signal_proof_url,
          b.signal_proof_label,
          b.why_now,
          b.personalized_opener,
          b.photo_url || null,
          b.company_logo_url || null,
          b.email || null,
          b.twitter_url || null,
          b.twitter_handle || null,
          b.created_at
        )
      )
    );
  } else if (existingBuyerCount > 0) {
    const existingBuyersRes = await env.DB.prepare('SELECT * FROM buyers WHERE startup_id = ?')
      .bind(startupId)
      .all<BuyerRecord>();
    finalBuyers = existingBuyersRes.results || [];
  }

  await env.DB.prepare(
    `INSERT INTO telemetry_events (id, startup_id, slug, event_type, meta_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
    .bind(
      crypto.randomUUID(),
      startupId,
      slug,
      'compile_completed',
      JSON.stringify({
        source: startupRow.source,
        buyerCount: finalBuyers.length,
        compileMs: totalMs,
        loopsterShareUrl: startupRow.loopster_share_url,
        quotaWarning: quotaWarning || null,
      }),
      now
    )
    .run();

  return {
    startup: startupRow,
    buyers: finalBuyers,
    masterShareUrl: wsMasterShareUrl,
    quotaWarning,
    timings: {
      crawlMs,
      classifyMs,
      loopsterSearchMs,
      loopsterTableMs,
      totalMs,
    },
  };
}
