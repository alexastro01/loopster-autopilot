import type { Env, GtmSpec, LoopsterSegment, SignalStrategy } from '../types';
import type { CrawledSite } from './crawler';
import { clampSummary, cleanPhraseForSentence, sanitizeCopy, toDisplayCompanyName } from './text';

export const VALID_LOOPSTER_INDUSTRIES = [
  'Information Technology',
  'Professional and Business Services',
  'Marketing & Advertising',
  'Manufacturing',
  'Retail',
  'Finance and Banking',
  'Health and Pharmaceuticals',
  'Transportation and Logistics',
  'Education',
  'Telecommunications',
  'Construction',
  'Food and Beverage',
  'Automotive',
] as const;

export const VALID_LOOPSTER_SIZE_BANDS = [
  '11-20',
  '21-50',
  '51-200',
  '201-500',
  '501-1000',
] as const;

const COMPETITOR_KEYWORDS =
  /\b(clay\.com|apollo\.io|zoominfo|contact database|email finder|waterfall enrichment|ai sdr|b2b lead database|data enrichment platform)\b/i;

function parseJsonFromText(raw: string): unknown {
  const stripped = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const jsonMatch = stripped.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  try {
    return JSON.parse(jsonMatch[0]);
  } catch {
    return null;
  }
}

function extractParsedGtmSpec(aiRes: unknown): Partial<GtmSpec> | null {
  if (!aiRes || typeof aiRes !== 'object') return null;
  const obj = aiRes as {
    response?: unknown;
    choices?: Array<{ message?: { content?: unknown } }>;
  };

  let candidate: unknown = null;

  if (obj.response && typeof obj.response === 'object') {
    candidate = obj.response;
  } else if (typeof obj.response === 'string') {
    candidate = parseJsonFromText(obj.response);
  } else if (typeof obj.choices?.[0]?.message?.content === 'string') {
    candidate = parseJsonFromText(obj.choices[0].message.content);
  }

  if (!candidate || typeof candidate !== 'object') return null;
  const spec = candidate as Partial<GtmSpec>;
  const hasCoreField =
    Boolean(spec.companyName) ||
    Boolean(spec.offerSummary) ||
    (Array.isArray(spec.targetBuyerTitles) && spec.targetBuyerTitles.length > 0);
  return hasCoreField ? spec : null;
}

async function callOpenAIModel(
  apiKey: string,
  model: string,
  prompt: string
): Promise<Partial<GtmSpec> | null> {
  const isLunaReasoning = /luna|gpt-5|gpt-6/i.test(model);
  const payload: Record<string, unknown> = {
    model,
    messages: [
      {
        role: 'system',
        content:
          'You are a Principal B2B GTM Engineer. Output strictly valid JSON matching the requested schema. Escape newlines inside strings as \\n and NEVER use em dashes or en dashes.',
      },
      { role: 'user', content: prompt },
    ],
    response_format: { type: 'json_object' },
    max_completion_tokens: 3500,
  };
  if (!isLunaReasoning) {
    payload.temperature = 0.2;
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(22000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`OpenAI ${model} HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  return extractParsedGtmSpec(data);
}

export async function classifyAndCompileGtmSpec(
  env: Env,
  site: CrawledSite,
  inputName?: string,
  hintPricing?: string
): Promise<GtmSpec> {
  const prompt = `Analyze the website content below for "${inputName || site.domain}" (${site.normalizedUrl}) as a Principal B2B GTM Engineer building a Go-To-Market playbook for Loopster (loopster.ai).

First, evaluate Step 0: WOULD THIS COMPANY REALISTICALLY BUY LOOPSTER?
Loopster sells unlimited B2B contact data + GTM workflows & signals to:
- "agency": GTM, marketing, creator/influencer, PR, SEO, growth, or lead-gen agencies that need to find new B2B clients or partners without per-credit bloat
- "b2b_saas": B2B SaaS, AI, DevTools, FinTech, HRIS startups & revenue teams selling to businesses
- "recruiting": Recruiting / executive search firms
- "competitor": Direct B2B contact databases, waterfall enrichment tools, or AI SDRs competing with Loopster
- "low_fit": Consumer B2C apps, local offline shops, personal blogs with no B2B outbound need

Second, inspect their case studies, client names, and offer carefully, then pick the single BEST "signalStrategy" for discovering THEIR ideal future customers:
- "funded_young_niche": Best for marketing/creator/growth/branding agencies OR companies selling to young funded startups launching products (e.g., an agency like R3ACH serving Web3, crypto, AI, and fintech companies that raised Seed to Series A and need launch attention). Hiring software engineers is NOT the signal here! Provide 3-6 lowercase "targetCompanyKeywords" (e.g. ["web3","crypto","defi","ai","fintech"]), "targetFoundedYearMin" (e.g. 2022), "targetFundingMinUsd" (e.g. 1000000), "targetFundingMaxUsd" (e.g. 30000000), and "targetFundingRoundsMax" (e.g. 3).
- "hiring_intent": Best when open job postings prove urgent need (e.g. HRIS software when a company hires HR/People Ops; DevTools/Infra when hiring engineers/DevOps; Security when hiring Compliance/Security).
- "new_exec_growth": Best for enterprise/RevOps tools where a newly hired VP/Head (< 9 months in role) or expansion headline triggers a stack overhaul.

Return ONLY valid JSON with this exact schema:
{
  "loopsterSegment": "agency" | "b2b_saas" | "recruiting" | "low_fit" | "competitor",
  "wouldBuyLoopsterReason": string (1 crisp sentence explaining why this company would or wouldn't use Loopster to win clients),
  "detectedClients": string[] (up to 6 real client/case-study names spotted on their site, e.g. ["Euphoria", "Bubblemaps", "Phantom Perps"], or [] if none),
  "signalStrategy": "funded_young_niche" | "hiring_intent" | "new_exec_growth",
  "targetCompanyKeywords": string[] (3-6 lowercase keywords for Loopster search_companies company descriptions, e.g. ["web3","crypto","defi","ai","fintech"]),
  "targetFoundedYearMin": number | null,
  "targetFundingMinUsd": number | null,
  "targetFundingMaxUsd": number | null,
  "targetFundingRoundsMax": number | null,
  "isB2B": boolean,
  "isCompetitor": boolean,
  "b2bScore": number (0-100),
  "companyName": string,
  "offerSummary": string (1-2 sharp sentences describing their exact B2B offer and niche found on the site),
  "pricingSignal": string (e.g. "Retainer / Strategic Agency" | "PLG-to-Enterprise" | "Sales-Led Demo" | "Self-Serve B2B SaaS"),
  "targetBuyerTitles": string[] (3-5 exact buyer job titles at their prospect companies, e.g. ["CMO","Head of Marketing","Head of Growth","Founder"] for marketing agencies),
  "targetIndustries": string[] (1-3 values chosen STRICTLY from: ${JSON.stringify(VALID_LOOPSTER_INDUSTRIES)}),
  "targetSizeBands": string[] (1-3 values chosen STRICTLY from: ${JSON.stringify(VALID_LOOPSTER_SIZE_BANDS)}),
  "hiringSignalTitles": string[] (2-4 relevant open job titles if strategy is hiring_intent, else ["Head of Growth","Marketing Manager"]),
  "signalThesis": string (1 crisp causal sentence explaining why the chosen signal proves those prospects need this company right now),
  "newsKeywords": string[] (2-3 keywords for growth/launch news matching, e.g. ["launch","funding","raises"]),
  "painPoint": string (concise lowercase noun phrase with NO trailing period, e.g. "breaking through crowded X feeds ahead of a token or product launch"),
  "outreachToFounderSubject": string (short lowercase subject under 60 chars, zero em dashes, e.g. "5 signal-backed buyers for {{company}}"),
  "outreachToFounderBody": string (short, zero-fluff email to their founder ALWAYS starting with "Hi {{founder_first_name}}, " — NEVER guess or hardcode a real person's name — referencing their agency niche/clients, explaining we compiled {{BUYER_COUNT}} signal-backed client buyers using Loopster with LinkedIn, X, and email, and linking {{MICROSITE_URL}} and {{LOOPSTER_TABLE_URL}}),
  "sampleBuyerEmailSubject": string (short cold email subject this company could send to one of those compiled buyers),
  "sampleBuyerEmailBody": string (short cold email body referencing {{signal_summary}}, {{first_name}}, and {{company}}, tailored specifically to THIS company's offer and niche)
}

Rules:
- NEVER use em dashes (—) or en dashes (–) anywhere in any field. Use commas or periods instead.
- ALWAYS start "outreachToFounderBody" with "Hi {{founder_first_name}}, " (NEVER guess or hardcode a founder's name like "Carson").
- Format "painPoint" as a concise lowercase noun phrase with NO trailing period.
- Format "companyName" in proper brand casing (e.g., "R3ACH", "Thrivea", "PostHog").
- Crawled pages (${site.fetchedPages.join(', ')}). Cues detected: ${site.pricingSignals.join(', ') || hintPricing || 'None'}.

Website Content:
${site.combinedText}`;

  // 1. Primary OpenAI reasoning models (gpt-6-luna -> gpt-5.6-luna -> gpt-4.1-mini)
  if (env.OPENAI_API_KEY) {
    const openAiModels = ['gpt-6-luna', 'gpt-5.6-luna', 'gpt-4.1-mini'] as const;
    for (const model of openAiModels) {
      try {
        const parsed = await callOpenAIModel(env.OPENAI_API_KEY, model, prompt);
        if (parsed) {
          parsed.aiModelUsed = model;
          return normalizeGtmSpec(parsed, site, inputName, hintPricing);
        }
      } catch (err) {
        console.warn(`OpenAI model ${model} fallback triggered:`, err);
      }
    }
  }

  // 2. Fallback Workers AI models
  const workersModels = [
    '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    '@cf/meta/llama-3.1-8b-instruct',
  ] as const;

  for (const model of workersModels) {
    try {
      const aiRes = await (env.AI as unknown as {
        run: (model: string, input: unknown) => Promise<unknown>;
      }).run(model, {
        messages: [
          {
            role: 'system',
            content:
              'Output strictly valid JSON matching the requested schema. Escape newlines as \\n and never use em dashes or en dashes.',
          },
          { role: 'user', content: prompt },
        ],
        max_tokens: 1400,
        temperature: 0.2,
      });

      const parsed = extractParsedGtmSpec(aiRes);
      if (parsed) {
        parsed.aiModelUsed = model;
        return normalizeGtmSpec(parsed, site, inputName, hintPricing);
      }
    } catch (err) {
      console.warn(`Workers AI model ${model} fallback triggered:`, err);
    }
  }

  return buildHeuristicGtmSpec(site, inputName, hintPricing);
}

function normalizeGtmSpec(
  raw: Partial<GtmSpec>,
  site: CrawledSite,
  inputName?: string,
  hintPricing?: string
): GtmSpec {
  const validIndustriesSet = new Set<string>(VALID_LOOPSTER_INDUSTRIES);
  const validSizesSet = new Set<string>(VALID_LOOPSTER_SIZE_BANDS);
  const validSegments = new Set<LoopsterSegment>([
    'agency',
    'b2b_saas',
    'recruiting',
    'low_fit',
    'competitor',
  ]);
  const validStrategies = new Set<SignalStrategy>([
    'funded_young_niche',
    'hiring_intent',
    'new_exec_growth',
  ]);

  const industries = (Array.isArray(raw.targetIndustries) ? raw.targetIndustries : [])
    .filter((x) => typeof x === 'string' && validIndustriesSet.has(x))
    .slice(0, 3);
  if (industries.length === 0) industries.push('Information Technology', 'Professional and Business Services');

  const sizeBands = (Array.isArray(raw.targetSizeBands) ? raw.targetSizeBands : [])
    .filter((x) => typeof x === 'string' && validSizesSet.has(x))
    .slice(0, 3);
  if (sizeBands.length === 0) sizeBands.push('11-20', '21-50', '51-200');

  const titles = (Array.isArray(raw.targetBuyerTitles) ? raw.targetBuyerTitles : [])
    .filter((x) => typeof x === 'string' && x.trim().length > 1)
    .map((x) => sanitizeCopy(x))
    .slice(0, 5);
  if (titles.length === 0) titles.push('CMO', 'VP of Marketing', 'Head of Marketing', 'Head of Growth', 'Founder');

  const hiringSignalTitles = (Array.isArray(raw.hiringSignalTitles) ? raw.hiringSignalTitles : [])
    .filter((x) => typeof x === 'string' && x.trim().length > 1)
    .map((x) => sanitizeCopy(x))
    .slice(0, 4);
  if (hiringSignalTitles.length === 0) {
    hiringSignalTitles.push('Head of Growth', 'Marketing Manager');
  }

  const targetCompanyKeywords = (Array.isArray(raw.targetCompanyKeywords) ? raw.targetCompanyKeywords : [])
    .filter((x) => typeof x === 'string' && x.trim().length > 1)
    .map((x) => x.trim().toLowerCase())
    .slice(0, 6);

  const detectedClients = (Array.isArray(raw.detectedClients) ? raw.detectedClients : [])
    .filter((x) => typeof x === 'string' && x.trim().length > 1)
    .map((x) => sanitizeCopy(x))
    .slice(0, 6);

  const newsKeywords = (Array.isArray(raw.newsKeywords) ? raw.newsKeywords : [])
    .filter((x) => typeof x === 'string' && x.trim().length > 1)
    .map((x) => sanitizeCopy(x))
    .slice(0, 3);
  if (newsKeywords.length === 0) newsKeywords.push('funding', 'launch', 'expansion');

  const companyName = toDisplayCompanyName(raw.companyName || inputName, site.domain);
  const isCompetitor = Boolean(raw.isCompetitor) || COMPETITOR_KEYWORDS.test(site.combinedText.slice(0, 1500));
  const loopsterSegment: LoopsterSegment = isCompetitor
    ? 'competitor'
    : validSegments.has(raw.loopsterSegment as LoopsterSegment)
    ? (raw.loopsterSegment as LoopsterSegment)
    : 'b2b_saas';
  const isB2B =
    loopsterSegment === 'low_fit'
      ? false
      : typeof raw.isB2B === 'boolean'
      ? raw.isB2B
      : true;
  const b2bScore =
    typeof raw.b2bScore === 'number'
      ? Math.max(0, Math.min(100, Math.round(raw.b2bScore)))
      : loopsterSegment === 'low_fit'
      ? 25
      : 88;

  const signalStrategy: SignalStrategy = validStrategies.has(raw.signalStrategy as SignalStrategy)
    ? (raw.signalStrategy as SignalStrategy)
    : loopsterSegment === 'agency' || targetCompanyKeywords.length >= 2
    ? 'funded_young_niche'
    : 'hiring_intent';

  const painPoint =
    cleanPhraseForSentence(raw.painPoint || '') ||
    'scaling customer acquisition ahead of their next growth milestone';

  const offerSummary = clampSummary(
    sanitizeCopy(
      raw.offerSummary ||
        site.description ||
        `${companyName} helps modern B2B teams accelerate growth and pipeline velocity.`
    ),
    210
  );

  const signalThesis = sanitizeCopy(
    raw.signalThesis ||
      (signalStrategy === 'funded_young_niche'
        ? `Young funded startups in this niche have fresh capital and imminent launches, creating immediate demand for ${companyName}.`
        : `Companies hiring ${hiringSignalTitles.slice(0, 2).join(' or ')} roles face immediate operational pressure around ${painPoint}.`)
  );

  const outreachToFounderSubject = sanitizeCopy(
    raw.outreachToFounderSubject || `compiled {{BUYER_COUNT}} live buyers for ${companyName}`
  );

  let rawOutreachBody =
    raw.outreachToFounderBody ||
    `Hi {{founder_first_name}}, I read ${site.domain} and mapped out ${companyName}'s ideal client profile.\n\nInstead of pitching a data tool, I pulled {{BUYER_COUNT}} live client buyers matching your exact niche on Loopster with verifiable signals, LinkedIn, X, and work email:\n\nLive pipeline: {{MICROSITE_URL}}\nOpen directly in Loopster: {{LOOPSTER_TABLE_URL}}\n\nBuilt on Loopster ($179/mo base, ~$209/mo at 10k leads/mo vs ~$600-$815/mo illustrative credit-metered tools). Worth a quick look?`;
  if (!rawOutreachBody.includes('{{founder_first_name}}')) {
    rawOutreachBody = rawOutreachBody.replace(
      /^(Hi|Hey|Hello)\s+[A-Za-z][A-Za-z'-]{1,25},/i,
      '$1 {{founder_first_name}},'
    );
  }
  const outreachToFounderBody = sanitizeCopy(rawOutreachBody);

  const sampleBuyerEmailSubject = sanitizeCopy(
    raw.sampleBuyerEmailSubject || `quick idea for {{company}} ahead of your next launch`
  );

  const sampleBuyerEmailBody = sanitizeCopy(
    raw.sampleBuyerEmailBody ||
      `Hi {{first_name}}, saw {{company}}'s {{signal_summary}}. Teams at this stage usually run into ${painPoint}. At ${companyName}, we help turn that momentum into pipeline. Worth a quick look?`
  );

  return {
    isB2B,
    isCompetitor,
    b2bScore,
    loopsterSegment,
    wouldBuyLoopsterReason: sanitizeCopy(
      raw.wouldBuyLoopsterReason ||
        (loopsterSegment === 'agency'
          ? `${companyName} is a specialized agency that needs an ongoing flow of funded client accounts without paying per-seat or per-credit fees.`
          : `${companyName} sells a B2B solution and benefits directly from flat-rate signal-led prospect lists on Loopster.`)
    ),
    detectedClients,
    signalStrategy,
    targetCompanyKeywords,
    targetFoundedYearMin: typeof raw.targetFoundedYearMin === 'number' ? raw.targetFoundedYearMin : 2022,
    targetFundingMinUsd: typeof raw.targetFundingMinUsd === 'number' ? raw.targetFundingMinUsd : 500000,
    targetFundingMaxUsd: typeof raw.targetFundingMaxUsd === 'number' ? raw.targetFundingMaxUsd : 35000000,
    targetFundingRoundsMax: typeof raw.targetFundingRoundsMax === 'number' ? raw.targetFundingRoundsMax : 3,
    aiModelUsed: raw.aiModelUsed || 'heuristic',
    companyName,
    offerSummary,
    pricingSignal: sanitizeCopy(
      raw.pricingSignal ||
        (site.pricingSignals.length > 0 ? site.pricingSignals.slice(0, 2).join(' + ') : hintPricing || 'B2B Offer')
    ),
    targetBuyerTitles: titles,
    targetIndustries: industries,
    targetSizeBands: sizeBands,
    hiringSignalTitles,
    signalThesis,
    newsKeywords,
    painPoint,
    outreachToFounderSubject,
    outreachToFounderBody,
    sampleBuyerEmailSubject,
    sampleBuyerEmailBody,
  };
}

function buildHeuristicGtmSpec(
  site: CrawledSite,
  inputName?: string,
  hintPricing?: string
): GtmSpec {
  const companyName = toDisplayCompanyName(inputName, site.domain);
  const textLower = site.combinedText.toLowerCase();
  const isCompetitor = COMPETITOR_KEYWORDS.test(textLower);
  const b2bCue = /(enterprise|teams|workflow|api|saas|b2b|revenue|security|devops|analytics|compliance|hris|payroll|agency|creators|companies|clients|campaigns)/i.test(textLower);

  let loopsterSegment: LoopsterSegment = 'b2b_saas';
  let signalStrategy: SignalStrategy = 'hiring_intent';
  let targetCompanyKeywords: string[] = [];
  let targetBuyerTitles = ['VP of Operations', 'Head of Growth', 'CTO', 'Head of Engineering'];
  let targetIndustries = ['Information Technology', 'Professional and Business Services'];
  let hiringSignalTitles = ['Software Engineer', 'DevOps', 'Head of Engineering'];
  let signalThesis = 'Companies actively hiring engineering and operations roles face immediate scaling bottlenecks.';
  let newsKeywords = ['funding', 'launch', 'expansion'];
  let painPoint = 'slow manual workflows and disconnected operational tooling';

  if (/\b(agency|creator|influencer|marketing|web3|crypto|brand partnerships|talent management|campaign|pr)\b/i.test(textLower)) {
    loopsterSegment = 'agency';
    signalStrategy = 'funded_young_niche';
    const kwCandidates = ['web3', 'crypto', 'blockchain', 'defi', 'ai', 'fintech'].filter((k) =>
      textLower.includes(k)
    );
    targetCompanyKeywords = kwCandidates.length >= 2 ? kwCandidates : ['ai', 'fintech', 'saas', 'web3'];
    targetBuyerTitles = ['CMO', 'Head of Marketing', 'Head of Growth', 'Founder', 'VP of Marketing'];
    targetIndustries = ['Information Technology', 'Finance and Banking', 'Marketing & Advertising'];
    hiringSignalTitles = ['Head of Growth', 'Marketing Manager'];
    signalThesis =
      'Young funded startups preparing launches need high-leverage distribution and creator mindshare to stand out.';
    newsKeywords = ['launch', 'raises', 'funding'];
    painPoint = 'breaking through noisy feeds ahead of major product or ecosystem launches';
  } else if (/\b(hris|human resources|employee data|payroll|onboarding|people ops|core hr|pto|benefits)\b/i.test(textLower)) {
    targetBuyerTitles = ['VP of People', 'Head of HR', 'Chief People Officer', 'People Operations Manager'];
    targetIndustries = ['Information Technology', 'Professional and Business Services', 'Health and Pharmaceuticals'];
    hiringSignalTitles = ['HR Manager', 'People Operations', 'Recruiter'];
    signalThesis = 'Companies hiring HR and People Operations roles are outgrowing spreadsheets and urgently need a unified HRIS.';
    newsKeywords = ['hiring', 'expansion', 'funding'];
    painPoint = 'managing employee data and HR workflows across disconnected spreadsheets';
  } else if (/\b(crm|pipeline|revops|sales team|quota|outbound|revenue operations)\b/i.test(textLower)) {
    targetBuyerTitles = ['VP of Sales', 'Head of Revenue Operations', 'CRO', 'Head of Growth'];
    targetIndustries = ['Information Technology', 'Professional and Business Services', 'Marketing & Advertising'];
    hiringSignalTitles = ['Account Executive', 'Revenue Operations', 'SDR Manager'];
    signalThesis = 'Companies expanding sales and RevOps headcount need cleaner pipeline tooling before quota targets slip.';
    newsKeywords = ['expansion', 'growth', 'funding'];
    painPoint = 'fragmented pipeline visibility and manual revenue workflows';
  } else if (/\b(soc ?2|compliance|security|grc|audit|iso 27001|iam)\b/i.test(textLower)) {
    targetBuyerTitles = ['CISO', 'VP of Security', 'Head of Compliance', 'VP of Engineering'];
    targetIndustries = ['Information Technology', 'Finance and Banking', 'Health and Pharmaceuticals'];
    hiringSignalTitles = ['Security Engineer', 'Compliance Manager', 'DevSecOps'];
    signalThesis = 'Companies hiring security and compliance roles face active audit deadlines and vendor review bottlenecks.';
    newsKeywords = ['compliance', 'security', 'enterprise'];
    painPoint = 'manual security questionnaires and slow audit preparation';
  } else if (/\b(accounting|bookkeeping|fp&a|invoicing|treasury|cfo|billing)\b/i.test(textLower)) {
    targetBuyerTitles = ['CFO', 'VP of Finance', 'Controller', 'Head of Finance'];
    targetIndustries = ['Finance and Banking', 'Information Technology', 'Professional and Business Services'];
    hiringSignalTitles = ['Controller', 'Finance Manager', 'FP&A'];
    signalThesis = 'Companies scaling finance teams hit close delays and reconciliation errors when relying on manual sheets.';
    newsKeywords = ['funding', 'series', 'expansion'];
    painPoint = 'slow month-end closes and error-prone manual financial reconciliation';
  }

  return normalizeGtmSpec(
    {
      isB2B: b2bCue || true,
      isCompetitor,
      b2bScore: b2bCue ? 85 : 65,
      loopsterSegment,
      signalStrategy,
      targetCompanyKeywords,
      aiModelUsed: 'heuristic',
      companyName,
      offerSummary: site.description || `${companyName} offers a B2B platform built for modern teams.`,
      pricingSignal: site.pricingSignals[0] || hintPricing || 'B2B Offer Detected',
      targetBuyerTitles,
      targetIndustries,
      targetSizeBands: ['11-20', '21-50', '51-200'],
      hiringSignalTitles,
      signalThesis,
      newsKeywords,
      painPoint,
    },
    site,
    inputName,
    hintPricing
  );
}
