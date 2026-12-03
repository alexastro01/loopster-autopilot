const PRESERVED_UPPER_RE = /^[A-Z0-9]{2,}[a-zA-Z0-9-]*$/;
const MIXED_BRAND_RE = /^(iOS|macOS|DevOps|SaaS|B2B|B2C|LinkedIn|HubSpot|Salesforce|YouTube|GitHub|JavaScript|TypeScript)$/;

export function decodeHtmlEntities(text: string): string {
  if (!text) return '';
  return text
    .replace(/&#x([0-9a-fA-F]+);/gi, (_, hex) => {
      const cp = Number.parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const cp = Number.parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : _;
    })
    .replace(/&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&');
}

export function toDisplayCompanyName(rawName: string | undefined, domain: string): string {
  const base = decodeHtmlEntities((rawName || '').trim()) || (domain ? domain.split('.')[0] : 'Startup');
  if (!base) return 'Startup';

  const isAllLower = base === base.toLowerCase();
  if (!isAllLower) {
    return base.replace(/[—–]/g, '-').trim();
  }

  return base
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function sanitizeCopy(text: string): string {
  if (!text) return '';

  return decodeHtmlEntities(text)
    .replace(/^(Hi|Hey|Hello)\s+([^,\n—–]{1,40}?)\s*[—–]\s*/gim, '$1 $2, ')
    .replace(/\s+[—–]\s+/g, ', ')
    .replace(/[—–]+/g, ', ')
    .replace(/\.\s*;/g, '. ')
    .replace(/;\s*\./g, '.')
    .replace(/,\s*\./g, '.')
    .replace(/(?<!\.)\.\.(?!\.)/g, '.')
    .replace(/;;+/g, ';')
    .replace(/,,+/g, ',')
    .replace(/([!?])\./g, '$1')
    .replace(/[ \t]+([,.;!?])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ *\n */g, '\n')
    .trim();
}

export function clampSummary(text: string, maxChars = 220): string {
  const clean = sanitizeCopy(text).replace(/\s+/g, ' ').trim();
  if (!clean || clean.length <= maxChars) return clean;
  const slice = clean.slice(0, maxChars);
  const lastStop = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (lastStop > maxChars * 0.45) {
    return slice.slice(0, lastStop + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > 40 ? slice.slice(0, lastSpace) : slice).replace(/[,:;-\s]+$/, '').trim()}...`;
}

export function cleanPhraseForSentence(text: string): string {
  const cleaned = sanitizeCopy(text)
    .replace(/^[.,;:!?\s]+|[.,;:!?\s]+$/g, '')
    .trim();
  if (!cleaned) return '';

  const firstToken = cleaned.split(/[\s,/]+/)[0] || '';
  if (PRESERVED_UPPER_RE.test(firstToken) || MIXED_BRAND_RE.test(firstToken)) {
    return cleaned;
  }

  return cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
}

export function cleanJobTitle(title: string): string {
  const cleaned = decodeHtmlEntities(title || '')
    .replace(/[—–]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'Open Role';
  if (cleaned.length <= 55) return cleaned;

  const withoutParens = cleaned.replace(/\s*\([^)]{6,}\)\s*$/g, '').trim();
  if (withoutParens.length <= 55 && withoutParens.length >= 10) return withoutParens;

  const sliced = cleaned.slice(0, 55);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 20 ? sliced.slice(0, lastSpace) : sliced).replace(/[-,/\s]+$/, '').trim();
}
