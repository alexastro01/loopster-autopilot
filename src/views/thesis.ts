import type { BuyerRecord, StartupRecord } from '../types';
import { escapeHtml, renderLayout } from './layout';
import { LOGOS } from './logos';
import { renderCompanyLogo } from './media';

export function renderThesisPage(opts: {
  startups: StartupRecord[];
  totalBuyers: number;
  demoAgency?: StartupRecord | null;
  demoBuyers?: BuyerRecord[];
  masterShareUrl?: string;
}): string {
  const trackedCount = opts.startups.length;
  const demoAgency = opts.demoAgency || opts.startups.find((s) => s.slug === 'r3ach-com') || opts.startups[0] || null;
  const demoBuyers = (opts.demoBuyers || []).slice(0, 5);
  const demoName = demoAgency?.name || 'R3ACH';
  const demoDomain = demoAgency?.domain || 'r3ach.com';
  const demoSlug = demoAgency?.slug || 'r3ach-com';
  const demoFounder = demoAgency?.founder_name || 'Thomas Glasgow';
  const demoLogo = demoAgency?.logo_url || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(demoDomain)}&sz=128`;
  const demoTableUrl = demoAgency?.loopster_share_url || opts.masterShareUrl || 'https://app.loopster.ai';

  const demoBuyersJson = JSON.stringify(
    demoBuyers.map((b) => ({
      name: b.full_name,
      title: b.title,
      company: b.company_name,
      domain: b.company_domain,
      logo: b.company_logo_url || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(b.company_domain || 'example.com')}&sz=128`,
      signalType: b.signal_type,
      signalLabel: b.signal_label || 'Funded Seed/Series A',
      proofLabel: b.signal_proof_label || 'Proof ↗',
      proofUrl: b.signal_proof_url || '',
      linkedin: b.linkedin_url,
      twitter: b.twitter_handle || '',
      twitterUrl: b.twitter_url || '',
      email: b.email || '',
    }))
  ).replace(/</g, '\\u003c');

  const agencyLogoPills = opts.startups
    .slice(0, 8)
    .map(
      (s) => `
      <a href="/pipeline/${escapeHtml(s.slug)}" title="${escapeHtml(s.name)} (${s.buyer_count} buyers)" class="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white hover:bg-[#FAF9F5] border border-black/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-0.5">
        ${renderCompanyLogo({
          name: s.name,
          domain: s.domain,
          logoUrl: s.logo_url,
          size: 'sm',
        })}
        <span class="text-xs font-semibold text-[#1C1B19] truncate max-w-[100px]">${escapeHtml(s.name)}</span>
      </a>`
    )
    .join('');

  const body = `
    <style>
      @keyframes thesisDash {
        to { stroke-dashoffset: -28; }
      }
      @keyframes stagePopIn {
        from { opacity: 0; transform: translateY(8px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes cellShimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
      @keyframes fillFlash {
        0% { background-color: #D1FAE5; transform: scale(0.96); }
        100% { background-color: transparent; transform: scale(1); }
      }
      @keyframes radarPing {
        0% { transform: scale(0.8); opacity: 0.8; }
        100% { transform: scale(1.9); opacity: 0; }
      }
      .thesis-flow {
        stroke-dasharray: 7 7;
        animation: thesisDash 1.2s linear infinite;
      }
      .thesis-node {
        cursor: pointer;
        transition: opacity 0.25s ease, filter 0.25s ease;
      }
      .node-dimmed {
        opacity: 0.42;
      }
      .node-spotlight {
        opacity: 1 !important;
        filter: drop-shadow(0 0 10px rgba(232, 69, 22, 0.4));
      }
      .anim-item {
        opacity: 0;
        transform: translateY(8px) scale(0.985);
      }
      .anim-item.is-shown {
        animation: stagePopIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .cell-skeleton {
        display: inline-block;
        width: 78px;
        height: 18px;
        border-radius: 6px;
        background: linear-gradient(90deg, #EDECE7 25%, #FAF9F6 50%, #EDECE7 75%);
        background-size: 200% 100%;
        animation: cellShimmer 1.1s linear infinite;
      }
      .cell-filled {
        animation: fillFlash 0.45s ease-out both;
      }
      .radar-dot::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: 9999px;
        background: #E84516;
        animation: radarPing 1.4s cubic-bezier(0, 0, 0.2, 1) infinite;
      }
    </style>

    <section class="space-y-5">
      <!-- Compact Visual Header Bar -->
      <div class="window-elevated p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 reveal">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#FFF1EC] border border-[#F8C9BA] text-[#D9380A] text-[11px] font-bold">
            <img src="${LOGOS.loopster}" alt="Loopster" class="w-3.5 h-3.5 rounded-sm" />
            <span>CAMPAIGN THESIS</span>
          </div>
          <h1 class="text-2xl sm:text-[32px] leading-[1.1] font-extrabold text-[#1C1B19]">
            Agency Campaign Thesis
          </h1>
          <p class="text-xs sm:text-sm font-medium text-[#57544E]">
            Click any stage or watch the live walkthrough: Signal → Crawl 5 Buyers → Enrich Table → Reach Agency.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <a href="/use-cases" class="btn-paper px-3.5 py-2 text-xs font-semibold text-[#1C1B19]">
            Outreach Examples
          </a>
          <a href="https://app.loopster.ai" target="_blank" rel="noopener" class="btn-vermilion inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold">
            <span>Sign up for Loopster ↗</span>
          </a>
        </div>
      </div>

      <!-- High-Level Visual Signal-to-Outreach Loop Diagram + Interactive Theater -->
      <div class="window-elevated overflow-hidden reveal reveal-delay-1">
        <div class="bg-[#FAF9F6] border-b border-black/[0.07] px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#FF5F57]"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-[#28C840]"></span>
            <span class="ml-2 text-xs font-mono text-[#7A766E]">signal-to-pipeline-loop.svg</span>
          </div>
          <div class="flex items-center gap-2 text-xs">
            <button id="theater-toggle-btn" type="button" class="px-3 py-1 rounded-lg bg-[#1C1B19] text-white font-semibold cursor-pointer">
              Pause ❚❚
            </button>
            <button id="theater-replay-btn" type="button" class="btn-paper px-3 py-1 font-semibold text-[#E84516] cursor-pointer">
              Replay ↺
            </button>
          </div>
        </div>

        <!-- SVG Loop Map (Synced Spotlight with Theater Stage) -->
        <div class="p-3 sm:p-4 bg-[#FAF9F5] border-b border-black/[0.07] overflow-x-auto">
          <svg id="thesis-flow-svg" viewBox="0 0 1120 250" class="w-full min-w-[820px] h-auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Loopster Agency Signal Loop">
            <defs>
              <pattern id="thesis-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="0.85" fill="rgba(28, 25, 20, 0.08)" />
              </pattern>
              <filter id="node-sh" x="-6%" y="-6%" width="112%" height="118%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#3C321E" flood-opacity="0.08" />
              </filter>
              <marker id="arr-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#E84516" />
              </marker>
              <marker id="arr-indigo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#5B4FE9" />
              </marker>
              <marker id="arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#14834C" />
              </marker>
            </defs>

            <rect x="0" y="0" width="1120" height="250" rx="14" fill="url(#thesis-grid)" />

            <path class="thesis-flow" d="M 262 96 L 296 96" fill="none" stroke="#E84516" stroke-width="2.2" marker-end="url(#arr-orange)" />
            <path class="thesis-flow" d="M 544 96 L 578 96" fill="none" stroke="#5B4FE9" stroke-width="2.2" marker-end="url(#arr-indigo)" />
            <path class="thesis-flow" d="M 826 96 L 860 96" fill="none" stroke="#14834C" stroke-width="2.2" marker-end="url(#arr-green)" />

            <circle r="4.5" fill="#E84516">
              <animateMotion dur="3.4s" repeatCount="indefinite" path="M 240 96 L 880 96" />
            </circle>

            <!-- Continuous Return Loop -->
            <path class="thesis-flow" d="M 988 176 L 988 206 Q 988 220 972 220 L 154 220 Q 138 220 138 206 L 138 180" fill="none" stroke="#14834C" stroke-width="2" marker-end="url(#arr-green)" />
            <circle r="4" fill="#14834C">
              <animateMotion dur="4.2s" repeatCount="indefinite" path="M 988 176 L 988 206 Q 988 220 972 220 L 154 220 Q 138 220 138 206 L 138 180" />
            </circle>
            <rect x="330" y="207" width="460" height="24" rx="12" fill="#E8F7EE" stroke="#BBE7CE" />
            <text x="560" y="223" font-size="11.5" font-weight="700" fill="#14834C" text-anchor="middle">
              Agency clicks /pipeline/:slug → Telemetry logs open → Watchlist tracks next signal
            </text>

            <!-- 01 SIGNAL FIRES -->
            <g class="thesis-node node-spotlight" data-stage="0" filter="url(#node-sh)">
              <rect x="16" y="16" width="246" height="160" rx="14" fill="#FFFFFF" stroke="#E84516" stroke-width="1.8" />
              <text x="32" y="38" font-size="11" font-weight="800" fill="#E84516">01 SIGNAL FIRES</text>
              <rect x="32" y="48" width="30" height="30" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
              <image href="${LOGOS.linkedin}" x="37" y="53" width="20" height="20" />
              <rect x="68" y="48" width="30" height="30" rx="8" fill="#1C1B19" />
              <svg x="74" y="54" width="18" height="18" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              <rect x="104" y="48" width="30" height="30" rx="8" fill="#EFF6FF" stroke="#BFDBFE" />
              <image href="${LOGOS.googlenews}" x="109" y="53" width="20" height="20" />
              <text x="32" y="102" font-size="14" font-weight="800" fill="#1C1B19">Client / Agency Trigger</text>
              <rect x="32" y="114" width="66" height="22" rx="6" fill="#FFF1EC" />
              <text x="65" y="129" font-size="11" font-weight="700" fill="#D9380A" text-anchor="middle">Funding</text>
              <rect x="104" y="114" width="84" height="22" rx="6" fill="#F1EFFF" />
              <text x="146" y="129" font-size="11" font-weight="700" fill="#5B4FE9" text-anchor="middle">Launch Post</text>
              <text x="32" y="158" font-size="11" font-weight="600" fill="#57544E">Live example below ↓</text>
            </g>

            <!-- 02 CRAWL AGENCY -> 5 BUYERS -->
            <g class="thesis-node" data-stage="1" filter="url(#node-sh)">
              <rect x="298" y="16" width="246" height="160" rx="14" fill="#FFFFFF" stroke="#CFC9FA" stroke-width="1.6" />
              <text x="314" y="38" font-size="11" font-weight="800" fill="#5B4FE9">02 CRAWL AGENCY</text>
              <rect x="314" y="48" width="30" height="30" rx="8" fill="#F1EFFF" stroke="#DCD7FE" />
              <image href="${LOGOS.loopster}" x="319" y="53" width="20" height="20" />
              <rect x="350" y="48" width="30" height="30" rx="8" fill="#1C1B19" />
              <image href="${LOGOS.mcp}" x="355" y="53" width="20" height="20" />
              <rect x="386" y="48" width="30" height="30" rx="8" fill="#FFF1EC" stroke="#F8C9BA" />
              <image href="${LOGOS.workers}" x="391" y="53" width="20" height="20" />
              <text x="314" y="102" font-size="14" font-weight="800" fill="#1C1B19">5 Potential Buyers</text>
              <rect x="314" y="114" width="100" height="22" rx="6" fill="#F1EFFF" />
              <text x="364" y="129" font-size="11" font-weight="700" fill="#5B4FE9" text-anchor="middle">750M People</text>
              <rect x="420" y="114" width="96" height="22" rx="6" fill="#F3F1EA" />
              <text x="468" y="129" font-size="11" font-weight="700" fill="#1C1B19" text-anchor="middle">75M Co.</text>
              <text x="314" y="158" font-size="11" font-weight="600" fill="#57544E">Strict dedup • 5 unique firms</text>
            </g>

            <!-- 03 ENRICH & PACKAGE -->
            <g class="thesis-node" data-stage="2" filter="url(#node-sh)">
              <rect x="580" y="16" width="246" height="160" rx="14" fill="#FFFFFF" stroke="#BBE7CE" stroke-width="1.6" />
              <text x="596" y="38" font-size="11" font-weight="800" fill="#14834C">03 ENRICH &amp; PACKAGE</text>
              <rect x="596" y="48" width="30" height="30" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
              <image href="${LOGOS.linkedin}" x="601" y="53" width="20" height="20" />
              <rect x="632" y="48" width="30" height="30" rx="8" fill="#1C1B19" />
              <svg x="638" y="54" width="18" height="18" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              <rect x="668" y="48" width="30" height="30" rx="8" fill="#1C1B19" />
              <image href="${LOGOS.resend}" x="673" y="53" width="20" height="20" />
              <rect x="704" y="48" width="30" height="30" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
              <image href="${LOGOS.sqlite}" x="709" y="53" width="20" height="20" />
              <text x="596" y="102" font-size="14" font-weight="800" fill="#1C1B19">Fill Table Fields</text>
              <rect x="596" y="114" width="94" height="22" rx="6" fill="#E8F7EE" />
              <text x="643" y="129" font-size="11" font-weight="700" fill="#14834C" text-anchor="middle">Share Table</text>
              <rect x="696" y="114" width="110" height="22" rx="6" fill="#F3F1EA" />
              <text x="751" y="129" font-size="11" font-weight="700" fill="#1C1B19" text-anchor="middle">/pipeline/:slug</text>
              <text x="596" y="158" font-size="11" font-weight="600" fill="#57544E">LI + X + Work Email + Proof</text>
            </g>

            <!-- 04 REACH AGENCY -->
            <g class="thesis-node" data-stage="3" filter="url(#node-sh)">
              <rect x="862" y="16" width="242" height="160" rx="14" fill="#FFFFFF" stroke="#1C1B19" stroke-width="1.6" />
              <text x="878" y="38" font-size="11" font-weight="800" fill="#0369A1">04 REACH AGENCY</text>
              <rect x="878" y="48" width="30" height="30" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
              <image href="${LOGOS.linkedin}" x="883" y="53" width="20" height="20" />
              <rect x="914" y="48" width="30" height="30" rx="8" fill="#1C1B19" />
              <svg x="920" y="54" width="18" height="18" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              <rect x="950" y="48" width="30" height="30" rx="8" fill="#1C1B19" />
              <image href="${LOGOS.resend}" x="955" y="53" width="20" height="20" />
              <text x="878" y="102" font-size="14" font-weight="800" fill="#1C1B19">Multi-Channel Reach</text>
              <rect x="878" y="114" width="114" height="22" rx="6" fill="#EFF6FF" />
              <text x="935" y="129" font-size="11" font-weight="700" fill="#0A66C2" text-anchor="middle">LI Comment / DM</text>
              <rect x="998" y="114" width="66" height="22" rx="6" fill="#1C1B19" />
              <text x="1031" y="129" font-size="11" font-weight="700" fill="#FFFFFF" text-anchor="middle">X Reply</text>
              <text x="878" y="158" font-size="11" font-weight="600" fill="#57544E">Email staged + 5 buyers ready</text>
            </g>
          </svg>
        </div>

        <!-- Animated Stage Switcher Bar -->
        <div class="px-5 py-3 bg-[#FAF9F6] border-b border-black/[0.07] flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            <button type="button" data-stage-tab="0" class="stage-tab px-3 py-1.5 rounded-lg bg-[#E84516] text-white cursor-pointer">01 Signal Fires</button>
            <button type="button" data-stage-tab="1" class="stage-tab px-3 py-1.5 rounded-lg bg-white text-[#57544E] border border-black/10 cursor-pointer">02 Crawl → 5 Buyers</button>
            <button type="button" data-stage-tab="2" class="stage-tab px-3 py-1.5 rounded-lg bg-white text-[#57544E] border border-black/10 cursor-pointer">03 Enrich Fields</button>
            <button type="button" data-stage-tab="3" class="stage-tab px-3 py-1.5 rounded-lg bg-white text-[#57544E] border border-black/10 cursor-pointer">04 Reach Out</button>
          </div>
          <div class="flex items-center gap-2 text-[11px] font-mono text-[#7A766E]">
            <span>Example:</span>
            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white border border-black/10 text-[#1C1B19] font-semibold">
              <img src="${escapeHtml(demoLogo)}" alt="" class="w-3.5 h-3.5 rounded-[2px]" />
              <span>${escapeHtml(demoName)}</span>
            </span>
          </div>
        </div>

        <!-- Stage Viewport -->
        <div class="p-5 sm:p-6 bg-white min-h-[290px]">
          <!-- STAGE 0: Example Signal Fires -->
          <div id="stage-panel-0" class="stage-panel space-y-4">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 text-xs font-bold text-[#E84516]">
                <span class="relative w-3 h-3 rounded-full bg-[#E84516] radar-dot"></span>
                <span class="font-mono uppercase tracking-wider">LIVE SIGNAL DETECTED</span>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#0A66C2] text-xs font-semibold inline-flex items-center gap-1.5">
                <img src="${LOGOS.linkedin}" alt="LinkedIn" class="w-3.5 h-3.5 rounded-[2px]" />
                <span>LinkedIn / X Post Match</span>
              </span>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div class="lg:col-span-8 p-4 rounded-2xl bg-[#FAF9F5] border border-black/[0.08] space-y-3">
                <div class="flex items-center gap-3">
                  <img src="${escapeHtml(demoLogo)}" alt="${escapeHtml(demoName)}" class="w-10 h-10 rounded-xl bg-white border border-black/10 p-1 object-contain" />
                  <div>
                    <div class="text-sm font-bold text-[#1C1B19]">${escapeHtml(demoFounder)} • Founder at ${escapeHtml(demoName)}</div>
                    <div class="text-xs font-mono text-[#7A766E]">${escapeHtml(demoDomain)} • 18m ago</div>
                  </div>
                </div>
                <p class="text-sm text-[#1C1B19] leading-relaxed font-medium">
                  "Coming off creator campaigns for Bubblemaps &amp; Phantom Perps. Opening 2 Q1 retainer slots for Seed/Series A Crypto &amp; AI teams gearing up for launch. Drop a comment or DM."
                </p>
              </div>

              <div class="lg:col-span-4 space-y-2.5">
                <div class="anim-item p-3.5 rounded-xl bg-[#FFF1EC] border border-[#F8C9BA] space-y-1" data-delay="220">
                  <div class="text-[11px] font-mono font-bold text-[#D9380A]">INTENT PARSED</div>
                  <div class="text-xs font-bold text-[#1C1B19]">Agency capacity + Funded Web3/AI niche</div>
                </div>
                <div class="anim-item p-3.5 rounded-xl bg-[#E8F7EE] border border-[#BBE7CE] space-y-1" data-delay="560">
                  <div class="text-[11px] font-mono font-bold text-[#14834C]">NEXT ACTION</div>
                  <div class="text-xs font-bold text-[#1C1B19]">Auto-dispatching Loopster MCP for ${escapeHtml(demoName)} →</div>
                </div>
              </div>
            </div>
          </div>

          <!-- STAGE 1: Crawl Agency + 5 Potential Buyers Pop In -->
          <div id="stage-panel-1" class="stage-panel hidden space-y-4">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div class="lg:col-span-4 p-4 rounded-2xl bg-[#1C1B19] text-white space-y-3">
                <div class="flex items-center justify-between">
                  <span class="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-300">
                    <img src="${LOGOS.workers}" alt="" class="w-3.5 h-3.5" />
                    <span>CRAWLING ${escapeHtml(demoDomain)}</span>
                  </span>
                </div>
                <div class="space-y-1.5 text-xs font-mono">
                  <div class="anim-item text-white/85" data-delay="120">✓ GET / &amp; /case-studies</div>
                  <div class="anim-item text-white/85" data-delay="360">✓ Clients: Web3, AI, Crypto</div>
                  <div class="anim-item text-white/85" data-delay="600">✓ Loopster 75M Co. + 750M People</div>
                  <div class="anim-item text-emerald-300 font-bold" data-delay="860">✓ 5 Unique Client Buyers Found</div>
                </div>
              </div>

              <div class="lg:col-span-8 space-y-2">
                <div class="text-xs font-bold uppercase tracking-wider text-[#5B4FE9]">5 Potential Buyers Appearing for ${escapeHtml(demoName)}</div>
                <div id="crawl-buyers-list" class="grid grid-cols-1 gap-2"></div>
              </div>
            </div>
          </div>

          <!-- STAGE 2: Enrich & Package (Field-by-Field Animation) -->
          <div id="stage-panel-2" class="stage-panel hidden space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 text-xs font-bold text-[#14834C]">
                <img src="${LOGOS.loopster}" alt="Loopster" class="w-4 h-4 rounded-sm" />
                <span>Filling Buyer Fields via Loopster MCP</span>
              </div>
              <span id="enrich-status-pill" class="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] font-mono text-[11px] font-semibold">
                Enriching rows...
              </span>
            </div>

            <div class="overflow-x-auto rounded-xl border border-black/[0.08]">
              <table class="w-full min-w-[680px] text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-[#FAF9F6] border-b border-black/[0.07] text-[11px] font-bold uppercase tracking-wider text-[#7A766E]">
                    <th class="py-2 px-3">Buyer</th>
                    <th class="py-2 px-3">Company</th>
                    <th class="py-2 px-3">LinkedIn</th>
                    <th class="py-2 px-3">X / Twitter</th>
                    <th class="py-2 px-3">Work Email</th>
                    <th class="py-2 px-3">Proof</th>
                  </tr>
                </thead>
                <tbody id="enrich-table-body" class="divide-y divide-black/[0.06]"></tbody>
              </table>
            </div>
          </div>

          <!-- STAGE 3: Reach Agency (Multi-Channel Delivery Animation) -->
          <div id="stage-panel-3" class="stage-panel hidden space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold uppercase tracking-wider text-[#0369A1]">Proof-Led Multi-Channel Outreach Firing</span>
              <a href="/pipeline/${escapeHtml(demoSlug)}" class="text-xs font-semibold text-[#E84516] hover:underline">Open Live ${escapeHtml(demoName)} Pipeline →</a>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div class="anim-item p-4 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-2.5" data-delay="120">
                <div class="flex items-center justify-between">
                  <span class="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A66C2]">
                    <img src="${LOGOS.linkedin}" alt="LinkedIn" class="w-4 h-4 rounded-[2px]" />
                    <span>LinkedIn Comment / DM</span>
                  </span>
                  <span class="px-2 py-0.5 rounded bg-white text-[#14834C] text-[10px] font-bold">Sent</span>
                </div>
                <p class="text-xs text-[#1C1B19] leading-relaxed">
                  "Hey ${escapeHtml(demoFounder.split(' ')[0])}, compiled 5 funded Web3/AI buyers with LinkedIn, X &amp; emails on Loopster."
                </p>
                <a href="/use-cases" class="inline-block text-[11px] font-semibold text-[#0A66C2] hover:underline">Preview in Use Cases →</a>
              </div>

              <div class="anim-item p-4 rounded-2xl bg-[#FAF9F5] border border-black/15 space-y-2.5" data-delay="420">
                <div class="flex items-center justify-between">
                  <span class="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C1B19]">
                    <span class="w-4 h-4 rounded bg-[#1C1B19] text-white flex items-center justify-center text-[10px] font-bold">𝕏</span>
                    <span>X Public Reply / DM</span>
                  </span>
                  <span class="px-2 py-0.5 rounded bg-[#E8F7EE] text-[#14834C] text-[10px] font-bold">Sent</span>
                </div>
                <p class="text-xs text-[#1C1B19] leading-relaxed">
                  "@${escapeHtml(demoSlug.split('-')[0])} here is your 5-buyer table + /pipeline/${escapeHtml(demoSlug)} ready to clone."
                </p>
                <a href="/pipeline/${escapeHtml(demoSlug)}" class="inline-block text-[11px] font-semibold text-[#1C1B19] hover:underline">View Pipeline →</a>
              </div>

              <div class="anim-item p-4 rounded-2xl bg-[#E8F7EE] border border-[#BBE7CE] space-y-2.5" data-delay="720">
                <div class="flex items-center justify-between">
                  <span class="inline-flex items-center gap-1.5 text-xs font-bold text-[#14834C]">
                    <img src="${LOGOS.resend}" alt="Email" class="w-4 h-4 rounded bg-[#1C1B19] p-0.5" />
                    <span>Founder Brief Email</span>
                  </span>
                  <span class="px-2 py-0.5 rounded bg-white text-[#B45309] text-[10px] font-bold">Ready</span>
                </div>
                <p class="text-xs text-[#1C1B19] leading-relaxed">
                  Links ${escapeHtml(demoName)} Pipeline + live Loopster Share Table directly to founder inbox.
                </p>
                <a href="${escapeHtml(demoTableUrl)}" target="_blank" rel="noopener" class="inline-block text-[11px] font-semibold text-[#14834C] hover:underline">Open Loopster Table ↗</a>
              </div>
            </div>

            <div class="anim-item p-3 rounded-xl bg-[#F1EFFF] border border-[#DCD7FE] flex flex-wrap items-center justify-between gap-2 text-xs" data-delay="1020">
              <span class="font-semibold text-[#5B4FE9]">Loop Continues: Agency opens /pipeline/${escapeHtml(demoSlug)} → Telemetry fires → Watchlist queues next signal.</span>
              <a href="/control" class="font-mono font-bold text-[#1C1B19] hover:underline">Control Telemetry →</a>
            </div>
          </div>
        </div>
      </div>

      <!-- 4 Compact Visual Cards (2x2 Grid) -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 reveal reveal-delay-2">
        <div class="card-paper p-5 space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-[#E84516]">Segment</span>
            <span class="px-2.5 py-0.5 rounded-full bg-[#F3F1EA] font-mono text-[11px] font-semibold text-[#1C1B19]">5 to 100 emp</span>
          </div>
          <div class="text-base font-extrabold text-[#1C1B19]">B2B Marketing, Creator &amp; GTM Agencies</div>
          <div class="flex flex-wrap gap-2">
            ${agencyLogoPills || '<span class="text-xs text-[#7A766E]">No agencies tracked yet</span>'}
          </div>
        </div>

        <div class="card-paper p-5 space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-[#5B4FE9]">Persona &amp; Pain</span>
            <img src="${LOGOS.linkedin}" alt="LinkedIn" class="w-4 h-4 rounded-[3px]" />
          </div>
          <div class="flex flex-wrap gap-2 text-xs font-semibold">
            <span class="px-3 py-1.5 rounded-lg bg-[#F1EFFF] border border-[#DCD7FE] text-[#5B4FE9]">Agency Founder</span>
            <span class="px-3 py-1.5 rounded-lg bg-[#F3F1EA] border border-black/[0.08] text-[#1C1B19]">Managing Partner</span>
            <span class="px-3 py-1.5 rounded-lg bg-[#E8F7EE] border border-[#BBE7CE] text-[#14834C]">Head of Growth</span>
          </div>
          <div class="tile-warm p-3 text-xs font-medium text-[#57544E]">
            Credit-metered tools squeeze margins across client retainers.
          </div>
        </div>

        <div class="card-paper p-5 space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-[#14834C]">Economics (10k leads/mo)</span>
            <img src="${LOGOS.loopster}" alt="Loopster" class="w-4 h-4 rounded-sm" />
          </div>
          <div class="space-y-3 text-xs">
            <div class="space-y-1">
              <div class="flex justify-between font-bold">
                <span class="text-[#14834C]">Loopster ($179 base + ~$30 waterfall)</span>
                <span class="font-mono text-[#14834C]">$209/mo</span>
              </div>
              <div class="w-full h-3 rounded-full bg-[#EDECE7] overflow-hidden">
                <div class="h-full rounded-full bg-[#14834C]" style="width: 26%;"></div>
              </div>
            </div>
            <div class="space-y-1">
              <div class="flex justify-between font-bold">
                <span class="text-[#DC2626]">Credit Tools (illustrative est.)</span>
                <span class="font-mono text-[#DC2626]">~$815/mo</span>
              </div>
              <div class="w-full h-3 rounded-full bg-[#EDECE7] overflow-hidden">
                <div class="h-full rounded-full bg-[#DC2626]/80" style="width: 100%;"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="card-paper p-5 space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-[#0369A1]">Live Proof</span>
            <span class="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#14834C]">
              <span class="w-2 h-2 rounded-full bg-[#14834C] animate-pulse"></span>
              <span>Synced D1</span>
            </span>
          </div>
          <div class="grid grid-cols-3 gap-2.5 text-center">
            <div class="tile-warm p-3">
              <div class="text-xl font-extrabold font-mono text-[#1C1B19]">${trackedCount}</div>
              <div class="text-[11px] font-medium text-[#7A766E]">Agencies</div>
            </div>
            <div class="tile-warm p-3">
              <div class="text-xl font-extrabold font-mono text-[#5B4FE9]">${opts.totalBuyers}</div>
              <div class="text-[11px] font-medium text-[#7A766E]">Buyers</div>
            </div>
            <div class="tile-warm p-3">
              <div class="text-xl font-extrabold font-mono text-[#E84516]">5</div>
              <div class="text-[11px] font-medium text-[#7A766E]">Per Agency</div>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 pt-0.5 text-xs">
            <a href="/pipeline/${escapeHtml(demoSlug)}" class="btn-ink px-3 py-1.5 font-semibold">Live Pipeline →</a>
            <a href="/use-cases" class="btn-paper px-3 py-1.5 font-semibold text-[#1C1B19]">Use Cases</a>
            <a href="/architecture" class="btn-paper px-3 py-1.5 font-semibold text-[#5B4FE9]">Architecture</a>
          </div>
        </div>
      </div>
    </section>

    <script>
      (function () {
        const BUYERS = ${demoBuyersJson};
        const TOTAL_STAGES = 4;
        let currentStage = 0;
        let playing = true;
        let autoTimer = null;
        let pendingTimers = [];

        function esc(s) {
          return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
        }

        function clearStageTimers() {
          pendingTimers.forEach(clearTimeout);
          pendingTimers = [];
        }

        function buildCrawlList() {
          const host = document.getElementById('crawl-buyers-list');
          if (!host) return;
          host.innerHTML = BUYERS.map(function (b, idx) {
            return '<div class="anim-item flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-black/[0.07]" data-delay="' + (180 + idx * 220) + '">' +
              '<div class="flex items-center gap-2.5 min-w-0">' +
                '<img src="' + esc(b.logo) + '" alt="" class="w-6 h-6 rounded-md bg-white border border-black/10 p-0.5 object-contain shrink-0" />' +
                '<div class="min-w-0">' +
                  '<div class="text-xs font-bold text-[#1C1B19] truncate">' + esc(b.name) + ' · <span class="font-medium text-[#57544E]">' + esc(b.company) + '</span></div>' +
                  '<div class="text-[11px] text-[#7A766E] truncate">' + esc(b.title) + '</div>' +
                '</div>' +
              '</div>' +
              '<span class="px-2 py-0.5 rounded bg-[#E8F7EE] text-[#14834C] font-mono text-[10px] font-bold shrink-0">' + esc(b.signalType || 'signal') + '</span>' +
            '</div>';
          }).join('');
        }

        function animateEnrichTable() {
          const tbody = document.getElementById('enrich-table-body');
          const statusPill = document.getElementById('enrich-status-pill');
          if (!tbody) return;
          if (statusPill) {
            statusPill.textContent = 'Enriching rows...';
            statusPill.className = 'px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] font-mono text-[11px] font-semibold';
          }

          tbody.innerHTML = BUYERS.map(function (b, rIdx) {
            return '<tr class="align-middle">' +
              '<td class="py-2 px-3 font-semibold text-[#1C1B19] whitespace-nowrap">' + esc(b.name) + '</td>' +
              '<td class="py-2 px-3 text-[#57544E] whitespace-nowrap">' + esc(b.company) + '</td>' +
              '<td class="py-2 px-3" id="ec-' + rIdx + '-0"><span class="cell-skeleton"></span></td>' +
              '<td class="py-2 px-3" id="ec-' + rIdx + '-1"><span class="cell-skeleton"></span></td>' +
              '<td class="py-2 px-3" id="ec-' + rIdx + '-2"><span class="cell-skeleton"></span></td>' +
              '<td class="py-2 px-3" id="ec-' + rIdx + '-3"><span class="cell-skeleton"></span></td>' +
            '</tr>';
          }).join('');

          BUYERS.forEach(function (b, rIdx) {
            const cells = [
              '<span class="cell-filled inline-block px-2 py-0.5 rounded bg-[#EFF6FF] text-[#0A66C2] font-semibold">LinkedIn ✓</span>',
              b.twitter
                ? '<span class="cell-filled inline-block px-2 py-0.5 rounded bg-[#1C1B19] text-white font-semibold">' + esc(b.twitter) + '</span>'
                : '<span class="cell-filled text-[#9A968E] font-mono">site checked</span>',
              b.email
                ? '<span class="cell-filled inline-block px-2 py-0.5 rounded bg-[#E8F7EE] text-[#14834C] font-mono font-semibold">' + esc(b.email) + '</span>'
                : '<span class="cell-filled text-[#9A968E] font-mono">enriched</span>',
              '<span class="cell-filled inline-block px-2 py-0.5 rounded bg-[#F1EFFF] text-[#5B4FE9] font-semibold">' + esc(b.proofLabel || 'Verified ↗') + '</span>',
            ];

            cells.forEach(function (html, cIdx) {
              const delay = 180 + rIdx * 280 + cIdx * 90;
              pendingTimers.push(setTimeout(function () {
                const td = document.getElementById('ec-' + rIdx + '-' + cIdx);
                if (td) td.innerHTML = html;
              }, delay));
            });
          });

          pendingTimers.push(setTimeout(function () {
            if (statusPill) {
              statusPill.textContent = 'Table Synced ✓';
              statusPill.className = 'px-2.5 py-0.5 rounded-full bg-[#E8F7EE] text-[#14834C] font-mono text-[11px] font-bold';
            }
          }, 180 + BUYERS.length * 280 + 360));
        }

        function runStage(stageIdx) {
          clearStageTimers();
          currentStage = ((stageIdx % TOTAL_STAGES) + TOTAL_STAGES) % TOTAL_STAGES;

          document.querySelectorAll('.stage-panel').forEach(function (p, i) {
            p.classList.toggle('hidden', i !== currentStage);
          });

          document.querySelectorAll('.stage-tab').forEach(function (tab, i) {
            tab.className = i === currentStage
              ? 'stage-tab px-3 py-1.5 rounded-lg bg-[#E84516] text-white cursor-pointer'
              : 'stage-tab px-3 py-1.5 rounded-lg bg-white text-[#57544E] border border-black/10 hover:text-[#1C1B19] cursor-pointer';
          });

          document.querySelectorAll('.thesis-node').forEach(function (node) {
            const st = Number(node.getAttribute('data-stage'));
            node.classList.toggle('node-spotlight', st === currentStage);
            node.classList.toggle('node-dimmed', st !== currentStage);
          });

          if (currentStage === 1) buildCrawlList();
          if (currentStage === 2) animateEnrichTable();

          const activePanel = document.getElementById('stage-panel-' + currentStage);
          if (activePanel) {
            activePanel.querySelectorAll('.anim-item').forEach(function (el) {
              el.classList.remove('is-shown');
              const delay = Number(el.getAttribute('data-delay') || 150);
              pendingTimers.push(setTimeout(function () {
                el.classList.add('is-shown');
              }, delay));
            });
          }
        }

        function startAutoPlay() {
          if (autoTimer) clearInterval(autoTimer);
          playing = true;
          const btn = document.getElementById('theater-toggle-btn');
          if (btn) btn.textContent = 'Pause ❚❚';
          autoTimer = setInterval(function () {
            runStage(currentStage + 1);
          }, 4800);
        }

        function pauseAutoPlay() {
          if (autoTimer) {
            clearInterval(autoTimer);
            autoTimer = null;
          }
          playing = false;
          const btn = document.getElementById('theater-toggle-btn');
          if (btn) btn.textContent = 'Play ▶';
        }

        document.querySelectorAll('.stage-tab, .thesis-node').forEach(function (el) {
          el.addEventListener('click', function () {
            const attr = el.getAttribute('data-stage-tab') ?? el.getAttribute('data-stage');
            const st = Number(attr || 0);
            runStage(st);
            if (playing) startAutoPlay();
          });
        });

        const toggleBtn = document.getElementById('theater-toggle-btn');
        if (toggleBtn) {
          toggleBtn.addEventListener('click', function () {
            if (playing) pauseAutoPlay();
            else startAutoPlay();
          });
        }

        const replayBtn = document.getElementById('theater-replay-btn');
        if (replayBtn) {
          replayBtn.addEventListener('click', function () {
            runStage(currentStage);
            if (playing) startAutoPlay();
          });
        }

        runStage(0);
        startAutoPlay();
      })();
    </script>
  `;

  return renderLayout({
    title: 'Agency Campaign Thesis | Loopster Autopilot',
    activeNav: 'thesis',
    masterShareUrl: opts.masterShareUrl,
    body,
  });
}
