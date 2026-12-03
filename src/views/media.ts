import { escapeHtml } from './layout';
import { LOGOS } from './logos';

const PALETTES = [
  'from-[#E84516] to-[#C8350B] text-white',
  'from-[#5B4FE9] to-[#4338CA] text-white',
  'from-[#14834C] to-[#0F653A] text-white',
  'from-[#0369A1] to-[#075985] text-white',
  'from-[#B45309] to-[#92400E] text-white',
  'from-[#312F2C] to-[#1C1B19] text-white',
];

function hashIndex(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h % PALETTES.length;
}

function getInitials(name: string): string {
  const words = (name || '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function renderCompanyLogo(opts: {
  name: string;
  domain?: string | null;
  logoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}): string {
  const size = opts.size || 'md';
  const dimClass =
    size === 'lg'
      ? 'w-14 h-14 rounded-2xl text-base'
      : size === 'sm'
      ? 'w-7 h-7 rounded-lg text-[10px]'
      : 'w-10 h-10 rounded-xl text-xs';
  const imgPad = size === 'lg' ? 'p-1.5' : size === 'sm' ? 'p-0.5' : 'p-1';

  const cleanDom = (opts.domain || '').trim();
  const primarySrc =
    (opts.logoUrl || '').trim() ||
    (cleanDom ? `https://unavatar.io/${encodeURIComponent(cleanDom)}?fallback=false` : '');
  const fallbackSrc = cleanDom
    ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(cleanDom)}&sz=128`
    : '';
  const initials = getInitials(opts.name || cleanDom || 'Co');
  const grad = PALETTES[hashIndex(opts.name || cleanDom || 'Co')];

  const onErrorJs = fallbackSrc
    ? `if(!this.dataset.fb){this.dataset.fb='1';this.src='${escapeHtml(fallbackSrc)}';}else{this.style.display='none';}`
    : `this.style.display='none';`;

  return `<span class="relative inline-flex items-center justify-center shrink-0 overflow-hidden bg-white border border-black/10 shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${dimClass}">
    <span class="absolute inset-0 bg-gradient-to-br ${grad} flex items-center justify-center font-bold tracking-tight select-none">${escapeHtml(initials)}</span>
    ${
      primarySrc
        ? `<img src="${escapeHtml(primarySrc)}" alt="${escapeHtml(opts.name)} logo" loading="lazy" referrerpolicy="no-referrer" class="relative z-10 w-full h-full object-contain bg-white ${imgPad}" onerror="${onErrorJs}" />`
        : ''
    }
  </span>`;
}

export function renderPersonAvatar(opts: {
  name: string;
  photoUrl?: string | null;
  email?: string | null;
  linkedinUrl?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}): string {
  const size = opts.size || 'md';
  const dimClass =
    size === 'lg'
      ? 'w-14 h-14 text-sm'
      : size === 'md'
      ? 'w-10 h-10 text-xs'
      : size === 'xs'
      ? 'w-6 h-6 text-[9px]'
      : 'w-8 h-8 text-[11px]';

  const initials = getInitials(opts.name || 'Contact');
  const grad = PALETTES[hashIndex(opts.name || 'Contact')];
  const imgSrc =
    (opts.photoUrl || '').trim() ||
    (opts.email ? `https://unavatar.io/${encodeURIComponent(opts.email.trim())}?fallback=false` : '');

  const showBadge = Boolean(opts.linkedinUrl) && (size === 'md' || size === 'lg');
  const badge = showBadge
    ? `<span title="LinkedIn" class="absolute -bottom-0.5 -right-0.5 z-20 w-4 h-4 rounded-full bg-[#0A66C2] text-white border-2 border-white flex items-center justify-center text-[8px] font-extrabold leading-none shadow-sm">in</span>`
    : '';

  return `<span class="relative inline-flex shrink-0 ${dimClass}">
    <span class="relative w-full h-full rounded-full overflow-hidden border border-black/10 shadow-[0_1px_3px_rgba(0,0,0,0.08)] flex items-center justify-center bg-gradient-to-br ${grad} font-bold select-none">
      <span>${escapeHtml(initials)}</span>
      ${
        imgSrc
          ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(opts.name)}" loading="lazy" referrerpolicy="no-referrer" class="absolute inset-0 z-10 w-full h-full object-cover bg-[#F3F1EA]" onerror="this.style.display='none'" />`
          : ''
      }
    </span>
    ${badge}
  </span>`;
}

export function renderSourceBadge(source: string, compact = false): string {
  const cfg: Record<string, { logo: string; label: string; title: string; cls: string }> = {
    product_hunt: {
      logo: LOGOS.producthunt,
      label: 'PH',
      title: 'Product Hunt',
      cls: 'bg-[#FFF1EC] text-[#D9380A] border-[#F8C9BA]',
    },
    yc: {
      logo: LOGOS.ycombinator,
      label: 'YC',
      title: 'Y Combinator',
      cls: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
    },
    loopster_db: {
      logo: LOGOS.loopster,
      label: 'Loopster',
      title: 'Loopster 75M Companies DB',
      cls: 'bg-[#F1EFFF] text-[#5B4FE9] border-[#DCD7FE]',
    },
    playground: {
      logo: LOGOS.workers,
      label: 'Live',
      title: 'Live URL Compiler',
      cls: 'bg-[#E8F7EE] text-[#14834C] border-[#BBE7CE]',
    },
  };

  const c = cfg[source] || cfg.playground;
  if (compact || source === 'product_hunt') {
    return `<span title="${escapeHtml(c.title)}" class="inline-flex items-center justify-center w-6 h-6 rounded-md border ${c.cls} shrink-0">
      <img src="${c.logo}" alt="${escapeHtml(c.title)}" class="${source === 'product_hunt' ? 'w-4 h-4' : 'w-3.5 h-3.5'} rounded-[2px]" />
    </span>`;
  }

  return `<span title="${escapeHtml(c.title)}" class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${c.cls}">
    <img src="${c.logo}" alt="${escapeHtml(c.title)}" class="w-3.5 h-3.5 rounded-[2px]" />
    <span>${escapeHtml(c.label)}</span>
  </span>`;
}

export function renderProofPill(signalType: string, url: string | null | undefined): string {
  if (!url) return '';
  let logo = '';
  let label = 'Site ↗';

  if (signalType === 'hiring_jobs') {
    const isDirectJob = /(jobs\/view|greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|boards\.|smartrecruiters|breezy)/i.test(
      url
    );
    logo = url.includes('linkedin.com') ? LOGOS.linkedin : '';
    label = isDirectJob ? 'Job Post ↗' : 'Careers ↗';
  } else if (signalType === 'funded_growth') {
    label = 'Company ↗';
  } else if (signalType === 'linkedin_post') {
    logo = LOGOS.linkedin;
    label = 'Post ↗';
  } else if (signalType === 'new_in_role') {
    logo = LOGOS.linkedin;
    label = 'Role ↗';
  } else if (signalType === 'news_announcement') {
    logo = LOGOS.googlenews;
    label = 'News ↗';
  }

  const iconHtml = logo
    ? `<img src="${logo}" alt="" class="w-3.5 h-3.5 rounded-[2px] shrink-0" />`
    : `<span class="w-1.5 h-1.5 rounded-full bg-[#5B4FE9] shrink-0"></span>`;

  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-[#F1EFFF] border border-[#5B4FE9]/20 text-[11px] font-semibold text-[#5B4FE9] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors">${iconHtml}<span>${label}</span></a>`;
}

export function renderBuyerChannelCtas(opts: {
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
  twitterHandle?: string | null;
  email?: string | null;
}): string {
  const buttons: string[] = [];

  if (opts.linkedinUrl) {
    buttons.push(
      `<a href="${escapeHtml(opts.linkedinUrl)}" target="_blank" rel="noopener" title="Connect on LinkedIn" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[11px] font-semibold text-[#0A66C2] transition-colors">
        <img src="${LOGOS.linkedin}" alt="LinkedIn" class="w-3 h-3 rounded-[2px]" />
        <span>LinkedIn ↗</span>
      </a>`
    );
  }

  if (opts.twitterUrl) {
    const label = opts.twitterHandle ? `Follow ${opts.twitterHandle}` : 'Follow on X';
    buttons.push(
      `<a href="${escapeHtml(opts.twitterUrl)}" target="_blank" rel="noopener" title="${escapeHtml(label)}" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1C1B19] hover:bg-[#312F2C] text-white text-[11px] font-semibold transition-colors">
        <svg class="w-3 h-3 fill-current shrink-0" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
        <span>${escapeHtml(opts.twitterHandle || 'X')} ↗</span>
      </a>`
    );
  }

  if (opts.email) {
    buttons.push(
      `<a href="mailto:${escapeHtml(opts.email)}" title="${escapeHtml(opts.email)}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F7EE] hover:bg-[#D4EFE0] border border-[#BBE7CE] text-[11px] font-semibold text-[#14834C] transition-colors">
        <span>✉ Email</span>
      </a>`
    );
  }

  return buttons.join('');
}

export function renderLinkedInIconLink(url: string | null | undefined): string {
  if (!url) return '';
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" title="LinkedIn Profile" class="inline-flex items-center justify-center w-[18px] h-[18px] rounded-[4px] overflow-hidden opacity-85 hover:opacity-100 hover:scale-110 transition-all shrink-0">
    <img src="${LOGOS.linkedin}" alt="LinkedIn" class="w-full h-full" />
  </a>`;
}
