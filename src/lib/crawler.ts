import { decodeHtmlEntities } from './text';

export interface CrawledSite {
  normalizedUrl: string;
  domain: string;
  title: string;
  description: string;
  logoUrl: string;
  twitterUrl?: string;
  pricingSignals: string[];
  combinedText: string;
  fetchedPages: string[];
}

interface FetchedResource {
  url: string;
  path: string;
  isMarkdown: boolean;
  raw: string;
}

const PRICING_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'Enterprise Tier', regex: /\benterprise\b/i },
  { label: 'Book a Demo', regex: /\b(book a demo|request a demo|schedule a demo|get a demo|work with us|get in touch)\b/i },
  { label: 'Contact Sales', regex: /\b(contact sales|talk to sales|for companies)\b/i },
  { label: 'Self-Serve Free/Pro', regex: /\b(free tier|free plan|start free|pro plan)\b/i },
  { label: 'Per Seat / Team', regex: /\b(per seat|per user|team plan|workspaces?)\b/i },
  { label: 'SOC 2 / Security', regex: /\b(soc\s?2|sso|saml|hipaa|gdpr)\b/i },
  { label: 'Developer API / SDK', regex: /\b(rest api|graphql|sdk|webhooks?|mcp)\b/i },
  { label: 'Agency / Case Studies', regex: /\b(case studies|our results|clients|campaigns|partnerships|retainer)\b/i },
];

export function normalizeUrlAndDomain(raw: string): { url: string; domain: string } {
  const trimmed = raw.trim();
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withProto);
  const domain = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  return {
    url: `https://${domain}${parsed.pathname === '/' ? '' : parsed.pathname}`,
    domain,
  };
}

function stripHtml(html: string): { title: string; description: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, ' ').trim()) : '';

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
  const description = descMatch ? decodeHtmlEntities(descMatch[1].replace(/\s+/g, ' ').trim()) : '';

  const cleaned = decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );

  return { title, description, text: cleaned };
}

const SKIP_X_HANDLES = new Set([
  'intent',
  'share',
  'home',
  'search',
  'i',
  'explore',
  'hashtag',
  'login',
  'signup',
  'compose',
  'tos',
  'privacy',
  'widgets',
  'status',
]);

export function extractTwitterFromHtml(html: string): { handle: string; url: string } | null {
  if (!html) return null;

  const metaMatch =
    html.match(/<meta[^>]+name=["']twitter:(?:site|creator)["'][^>]+content=["']@?([a-zA-Z0-9_]{2,15})["']/i) ||
    html.match(/<meta[^>]+content=["']@?([a-zA-Z0-9_]{2,15})["'][^>]+name=["']twitter:(?:site|creator)["']/i);
  if (metaMatch) {
    const h = metaMatch[1].trim();
    if (!SKIP_X_HANDLES.has(h.toLowerCase())) {
      return { handle: `@${h}`, url: `https://x.com/${h}` };
    }
  }

  const linkMatches = html.matchAll(/https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([a-zA-Z0-9_]{2,15})(?:[/"'?#\s]|$)/gi);
  for (const m of linkMatches) {
    const h = (m[1] || '').trim();
    if (!h || SKIP_X_HANDLES.has(h.toLowerCase())) continue;
    return { handle: `@${h}`, url: `https://x.com/${h}` };
  }

  return null;
}

export async function discoverCompanyTwitterHandle(
  domain: string
): Promise<{ handle: string; url: string } | null> {
  const cleanDom = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0].trim();
  if (!cleanDom || cleanDom.includes('linkedin.com')) return null;

  try {
    const res = await fetch(`https://${cleanDom}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LoopsterAutopilot/2.0; +https://loopster.ai)',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(2600),
    });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('text/html') && !ct.includes('application/xhtml')) return null;
    const html = (await res.text()).slice(0, 120_000);
    return extractTwitterFromHtml(html);
  } catch {
    return null;
  }
}

function cleanMarkdown(md: string): string {
  return md
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractLogoUrl(html: string, domain: string): string {
  const fallback = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
  if (!html) return fallback;

  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  let bestHref = '';
  let bestScore = 0;

  for (const tag of linkTags) {
    const relMatch = tag.match(/\brel=["']([^"']+)["']/i);
    const hrefMatch = tag.match(/\bhref=["']([^"']+)["']/i);
    if (!relMatch || !hrefMatch) continue;
    const rel = relMatch[1].toLowerCase();
    const href = hrefMatch[1].trim();
    if (!href || href.startsWith('data:')) continue;

    let score = 0;
    if (rel.includes('apple-touch-icon')) score = 3;
    else if (/\bicon\b/.test(rel) && !href.endsWith('.ico')) score = 2;
    else if (rel.includes('icon')) score = 1;

    if (score > bestScore) {
      bestScore = score;
      bestHref = href;
    }
  }

  if (!bestHref) return fallback;

  try {
    return new URL(bestHref, `https://${domain}`).toString();
  } catch {
    return fallback;
  }
}

function discoverInternalUrls(html: string, domain: string): {
  markdownAltUrl: string | null;
  candidateUrls: string[];
} {
  let markdownAltUrl: string | null = null;
  const candidateUrls: string[] = [];
  const seen = new Set<string>();
  const baseOrigin = `https://${domain}`;

  if (!html) return { markdownAltUrl, candidateUrls };

  // 1. Check <link rel="alternate" type="text/markdown" href="...">
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    if (!/\brel=["'][^"']*alternate[^"']*["']/i.test(tag)) continue;
    if (!/\btype=["']text\/markdown["']/i.test(tag)) continue;
    const hrefMatch = tag.match(/\bhref=["']([^"']+)["']/i);
    if (hrefMatch) {
      try {
        markdownAltUrl = new URL(hrefMatch[1].trim(), baseOrigin).toString();
        break;
      } catch {}
    }
  }

  // 2. Discover internal portfolio / case-study / client / service / pricing / about links
  const anchorMatches = html.matchAll(/<a\b[^>]+href=["']([^"'#]+)["'][^>]*>/gi);
  for (const m of anchorMatches) {
    const rawHref = (m[1] || '').trim();
    if (!rawHref || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) {
      continue;
    }
    try {
      const resolved = new URL(rawHref, baseOrigin);
      const host = resolved.hostname.replace(/^www\./i, '').toLowerCase();
      if (host !== domain) continue;
      const pathname = resolved.pathname;
      if (
        pathname === '/' ||
        /\/_next\/|\.(png|jpg|jpeg|gif|webp|svg|pdf|css|js|ico|woff2?)$/i.test(pathname)
      ) {
        continue;
      }
      if (!/(case-stud|work|client|customer|portfolio|about|service|solution|pricing)/i.test(pathname)) {
        continue;
      }
      const cleanUrl = `${baseOrigin}${pathname}`;
      if (seen.has(cleanUrl)) continue;
      seen.add(cleanUrl);
      candidateUrls.push(cleanUrl);
      if (candidateUrls.length >= 4) break;
    } catch {}
  }

  return { markdownAltUrl, candidateUrls };
}

async function fetchResource(url: string): Promise<FetchedResource | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LoopsterAutopilot/2.0; +https://loopster.ai)',
        Accept: 'text/markdown,text/html,application/xhtml+xml,text/plain',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(5500),
    });
    if (!res.ok) return null;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isMarkdown =
      contentType.includes('text/markdown') ||
      contentType.includes('text/plain') ||
      url.endsWith('.md') ||
      url.endsWith('.txt');
    if (!isMarkdown && !contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return null;
    }
    const raw = (await res.text()).slice(0, 180_000);
    const parsedUrl = new URL(url);
    return {
      url,
      path: parsedUrl.pathname || '/',
      isMarkdown,
      raw,
    };
  } catch {
    return null;
  }
}

export async function crawlStartupSite(rawUrl: string, hintSummary?: string): Promise<CrawledSite> {
  const { url, domain } = normalizeUrlAndDomain(rawUrl);
  const baseOrigin = `https://${domain}`;

  const homeRes = await fetchResource(url);
  const homeHtml = homeRes && !homeRes.isMarkdown ? homeRes.raw : '';
  const homeParsed = homeRes
    ? homeRes.isMarkdown
      ? { title: domain, description: '', text: cleanMarkdown(homeRes.raw) }
      : stripHtml(homeRes.raw)
    : { title: '', description: '', text: '' };

  const { markdownAltUrl, candidateUrls } = discoverInternalUrls(homeHtml, domain);

  const secondaryQueue: string[] = [];
  const queuedSet = new Set<string>([url]);
  const enqueue = (u: string | null | undefined) => {
    if (!u || queuedSet.has(u)) return;
    queuedSet.add(u);
    secondaryQueue.push(u);
  };

  enqueue(markdownAltUrl);
  enqueue(`${baseOrigin}/llms.txt`);
  enqueue(`${baseOrigin}/pricing`);
  for (const cu of candidateUrls) enqueue(cu);

  // Fallback /about if homepage had little text and no about link was discovered
  if (homeParsed.text.length < 400) {
    enqueue(`${baseOrigin}/about`);
  }

  const secondaryResults = await Promise.all(
    secondaryQueue.slice(0, 6).map((u) => fetchResource(u))
  );

  const fetchedPages: string[] = [];
  if (homeRes) fetchedPages.push(homeRes.path || '/');

  const mdSections: string[] = [];
  const caseStudySections: string[] = [];
  const pricingSections: string[] = [];
  const otherSections: string[] = [];

  for (const res of secondaryResults) {
    if (!res) continue;
    fetchedPages.push(res.path);
    const contentText = res.isMarkdown
      ? cleanMarkdown(res.raw)
      : stripHtml(res.raw).text;
    if (!contentText || contentText.length < 40) continue;

    if (res.isMarkdown || res.path.endsWith('.md') || res.path === '/llms.txt') {
      mdSections.push(`Markdown Overview (${res.path}):\n${contentText.slice(0, 4200)}`);
    } else if (/case-stud|work|client|customer|portfolio/i.test(res.path)) {
      caseStudySections.push(`Portfolio / Clients (${res.path}):\n${contentText.slice(0, 2200)}`);
    } else if (/pricing/i.test(res.path)) {
      pricingSections.push(`Pricing Page (${res.path}):\n${contentText.slice(0, 2000)}`);
    } else {
      otherSections.push(`Page (${res.path}):\n${contentText.slice(0, 1400)}`);
    }
  }

  const combinedRaw = [
    homeParsed.title ? `Title: ${homeParsed.title}` : '',
    homeParsed.description ? `Meta Description: ${homeParsed.description}` : '',
    hintSummary ? `Directory Summary: ${hintSummary}` : '',
    ...mdSections,
    homeParsed.text ? `Homepage: ${homeParsed.text.slice(0, 3200)}` : '',
    ...caseStudySections,
    ...pricingSections,
    ...otherSections,
  ]
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 11000);

  const pricingSignals = PRICING_PATTERNS.filter((p) => p.regex.test(combinedRaw)).map((p) => p.label);

  const tw = extractTwitterFromHtml(homeHtml);

  return {
    normalizedUrl: url,
    domain,
    title: homeParsed.title || domain,
    description: homeParsed.description || hintSummary || '',
    logoUrl: extractLogoUrl(homeHtml, domain),
    twitterUrl: tw?.url,
    pricingSignals,
    combinedText: combinedRaw || `Domain: ${domain}. ${hintSummary || ''}`,
    fetchedPages: Array.from(new Set(fetchedPages)),
  };
}
