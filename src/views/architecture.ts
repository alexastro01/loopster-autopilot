import { renderLayout } from './layout';
import { LOGOS } from './logos';

export function renderArchitecturePage(opts: { masterShareUrl?: string }): string {
  const body = `
    <style>
      @keyframes flowDash {
        to { stroke-dashoffset: -28; }
      }
      .arch-node { cursor: pointer; transition: opacity 0.25s ease, transform 0.2s ease, filter 0.2s ease; }
      .arch-node:hover { filter: drop-shadow(0 8px 16px rgba(60, 50, 30, 0.16)); }
      .arch-edge { transition: opacity 0.25s ease; }
      .flow-animated {
        stroke-dasharray: 8 6;
        animation: flowDash 1.15s linear infinite;
      }
      .dimmed { opacity: 0.16 !important; }
      .node-spotlight {
        filter: drop-shadow(0 0 12px rgba(232, 69, 22, 0.48)) !important;
      }
    </style>

    <section class="space-y-6">
      <!-- High-Level 4-Stage Agency Flow Diagram -->
      <div class="window-elevated p-5 sm:p-6 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div class="text-xs font-bold uppercase tracking-wider text-[#E84516]">Core GTM Workflow</div>
            <h2 class="text-lg sm:text-xl font-extrabold text-[#1C1B19]">Marketing Agency Watchlist → Signals → Multi-Channel Outreach</h2>
          </div>
          <a href="/thesis" class="text-xs font-semibold text-[#5B4FE9] hover:underline shrink-0">View Persona &amp; Thesis →</a>
        </div>

        <svg viewBox="0 0 1120 124" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Marketing Agency GTM Flow">
          <defs>
            <marker id="flow-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#E84516" />
            </marker>
          </defs>
          <!-- Box 1: Agency Watchlist -->
          <rect x="6" y="10" width="246" height="104" rx="14" fill="#FFF9F6" stroke="#F8C9BA" stroke-width="1.5" />
          <text x="24" y="34" font-size="11" font-weight="700" fill="#E84516">01 AGENCY WATCHLIST</text>
          <text x="24" y="56" font-size="14" font-weight="800" fill="#1C1B19">Marketing &amp; GTM Agencies</text>
          <text x="24" y="78" font-size="11.5" fill="#57544E">URLs added to Watchlist + crawled</text>
          <text x="24" y="96" font-size="11.5" fill="#57544E">Case studies &amp; client ICP extracted</text>

          <path d="M 256 62 L 290 62" stroke="#E84516" stroke-width="2" marker-end="url(#flow-arr)" />

          <!-- Box 2: Buyer Signals -->
          <rect x="294" y="10" width="246" height="104" rx="14" fill="#F6F5FF" stroke="#CFC9FA" stroke-width="1.5" />
          <text x="312" y="34" font-size="11" font-weight="700" fill="#5B4FE9">02 BUYER SIGNALS</text>
          <text x="312" y="56" font-size="14" font-weight="800" fill="#1C1B19">Launch / Funding / Hiring</text>
          <text x="312" y="78" font-size="11.5" fill="#57544E">Funded Seed/A niche companies</text>
          <text x="312" y="96" font-size="11.5" fill="#57544E">Open Marketing/Growth roles &amp; news</text>

          <path d="M 544 62 L 578 62" stroke="#E84516" stroke-width="2" marker-end="url(#flow-arr)" />

          <!-- Box 3: 5 Verified Buyers -->
          <rect x="582" y="10" width="246" height="104" rx="14" fill="#F2FBF6" stroke="#BBE7CE" stroke-width="1.5" />
          <text x="600" y="34" font-size="11" font-weight="700" fill="#14834C">03 LOOPSTER MCP OUTPUT</text>
          <text x="600" y="56" font-size="14" font-weight="800" fill="#1C1B19">5 Verified Client Buyers</text>
          <text x="600" y="78" font-size="11.5" fill="#57544E">LinkedIn + X/Twitter + Work Email</text>
          <text x="600" y="96" font-size="11.5" fill="#57544E">Shareable Table + /pipeline/:slug</text>

          <path d="M 832 62 L 866 62" stroke="#E84516" stroke-width="2" marker-end="url(#flow-arr)" />

          <!-- Box 4: Multi-Channel Outreach -->
          <rect x="870" y="10" width="244" height="104" rx="14" fill="#FAF9F6" stroke="#1C1B19" stroke-width="1.5" />
          <text x="888" y="34" font-size="11" font-weight="700" fill="#0369A1">04 MULTI-CHANNEL OUTREACH</text>
          <text x="888" y="56" font-size="14" font-weight="800" fill="#1C1B19">LinkedIn, X &amp; Email</text>
          <text x="888" y="78" font-size="11.5" fill="#57544E">Post comments, DMs &amp; founder brief</text>
          <text x="888" y="96" font-size="11.5" fill="#57544E">Opens with live client proof</text>
        </svg>
      </div>

      <!-- Header & Presenter Walkthrough Controls -->
      <div class="window-elevated p-5 sm:p-6 space-y-4">
        <div class="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div class="space-y-1.5">
            <div class="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#E8F7EE] border border-[#BBE7CE] text-[#14834C] text-xs font-semibold">
              <span class="w-1.5 h-1.5 rounded-full bg-[#14834C] animate-pulse"></span>
              System Blueprint • Click Any Node or Press Play Walkthrough ▶
            </div>
            <h1 class="text-2xl sm:text-[30px] font-extrabold text-[#1C1B19]">Loopster Autopilot — Technical Architecture</h1>
            <p class="text-xs sm:text-[13px] text-[#57544E]">Press <strong>Play Walkthrough ▶</strong> to step through every runtime stage live, isolate flows, or click any component to inspect endpoints and cost.</p>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs">
            <button id="walkthrough-btn" type="button" class="btn-vermilion px-3.5 py-1.5 font-semibold cursor-pointer">
              Play Walkthrough ▶
            </button>
            <button type="button" data-flow="all" class="flow-btn px-3 py-1.5 rounded-lg font-semibold border border-[#1C1B19] bg-[#1C1B19] text-white cursor-pointer">All Flows</button>
            <button type="button" data-flow="compile" class="flow-btn px-3 py-1.5 rounded-lg font-medium border border-black/10 bg-white text-[#57544E] hover:text-[#1C1B19] cursor-pointer">Compile (~15s)</button>
            <button type="button" data-flow="signals" class="flow-btn px-3 py-1.5 rounded-lg font-medium border border-black/10 bg-white text-[#57544E] hover:text-[#1C1B19] cursor-pointer">Signal Proofs</button>
            <button type="button" data-flow="telemetry" class="flow-btn px-3 py-1.5 rounded-lg font-medium border border-black/10 bg-white text-[#57544E] hover:text-[#1C1B19] cursor-pointer">Telemetry Loop</button>
            <button id="export-svg-btn" type="button" class="btn-paper px-3 py-1.5 font-semibold text-[#5B4FE9] cursor-pointer">Export SVG ↓</button>
          </div>
        </div>

        <!-- Visible Top Walkthrough Narration Bar -->
        <div id="walkthrough-banner" class="hidden rounded-xl bg-[#1C1B19] text-white px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div class="space-y-0.5 min-w-0">
            <div class="flex items-center gap-2 text-[11px] font-mono">
              <span id="walk-step-pill" class="px-2 py-0.5 rounded bg-[#E84516] text-white font-bold">STEP 1/4</span>
              <span id="walk-step-title" class="font-bold text-white truncate">Agency Watchlist Crawl &amp; Classification</span>
            </div>
            <p id="walk-step-desc" class="text-xs text-white/80 leading-relaxed"></p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0 text-xs">
            <button id="walk-prev-btn" type="button" class="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer">← Prev</button>
            <button id="walk-next-btn" type="button" class="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer">Next →</button>
          </div>
        </div>
      </div>

      <!-- Diagram Window -->
      <div class="window-elevated overflow-hidden">
        <div class="bg-[#FAF9F6] border-b border-black/[0.07] px-5 py-3 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#FF5F57]"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-[#28C840]"></span>
            <span class="ml-2 text-xs font-mono text-[#7A766E]">architecture-diagram.svg • interactive vector canvas</span>
          </div>
          <span id="walkthrough-status" class="text-[11px] font-mono text-[#5B4FE9] font-semibold">Click any node to inspect</span>
        </div>

        <div class="p-3 sm:p-4 overflow-x-auto bg-[#FAF9F5]">
          <svg id="arch-svg" viewBox="0 0 1360 755" class="w-full min-w-[1040px] h-auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Loopster Autopilot High-Level Technical Architecture">
            <defs>
              <pattern id="dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="0.9" fill="rgba(28, 25, 20, 0.08)" />
              </pattern>
              <filter id="card-shadow" x="-8%" y="-8%" width="116%" height="122%">
                <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#3C321E" flood-opacity="0.09" />
              </filter>
              <filter id="hub-glow" x="-12%" y="-12%" width="124%" height="128%">
                <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#5B4FE9" flood-opacity="0.18" />
              </filter>
              <marker id="arr-indigo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#5B4FE9" />
              </marker>
              <marker id="arr-forest" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#14834C" />
              </marker>
              <marker id="arr-vermilion" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#E84516" />
              </marker>
              <marker id="arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
              </marker>
            </defs>

            <!-- Subtle Dot Paper Background -->
            <rect x="0" y="0" width="1360" height="755" rx="14" fill="url(#dot-grid)" />

            <!-- ==================== ZONES ==================== -->
            <rect x="16" y="16" width="220" height="590" rx="14" fill="#FFFFFF" fill-opacity="0.65" stroke="#E2DFD7" stroke-width="1.5" />
            <text x="126" y="42" font-size="12" font-weight="700" fill="#57544E" text-anchor="middle">1. STARTUP SOURCES</text>

            <rect x="292" y="16" width="216" height="590" rx="14" fill="#FFFFFF" fill-opacity="0.65" stroke="#F4C7B8" stroke-width="1.5" />
            <text x="400" y="42" font-size="12" font-weight="700" fill="#D9380A" text-anchor="middle">2. EDGE COMPUTE &amp; AI</text>

            <rect x="564" y="16" width="278" height="590" rx="14" fill="#FFFFFF" fill-opacity="0.65" stroke="#CFC9FA" stroke-width="1.5" />
            <text x="703" y="42" font-size="12" font-weight="700" fill="#5B4FE9" text-anchor="middle">3. LOOPSTER MCP &amp; SIGNALS</text>

            <rect x="898" y="16" width="208" height="590" rx="14" fill="#FFFFFF" fill-opacity="0.65" stroke="#BAE6FD" stroke-width="1.5" />
            <text x="1002" y="42" font-size="12" font-weight="700" fill="#0369A1" text-anchor="middle">4. STORAGE &amp; OUTBOUND</text>

            <rect x="1148" y="16" width="196" height="590" rx="14" fill="#FFFFFF" fill-opacity="0.65" stroke="#BBE7CE" stroke-width="1.5" />
            <text x="1246" y="42" font-size="12" font-weight="700" fill="#14834C" text-anchor="middle">5. DAY-0 SURFACES</text>

            <rect x="16" y="632" width="1328" height="104" rx="14" fill="#E8F7EE" fill-opacity="0.8" stroke="#14834C" stroke-width="1.5" stroke-dasharray="6,4" />

            <!-- ==================== SMOOTH BEZIER CONNECTIONS ==================== -->
            <!-- Gutter 1: Sources (x=222) -> Crawler (x=306, y=145..225) -->
            <path id="edge-ph" class="arch-edge flow-animated" data-flows="compile,signals" d="M 222 108 C 264 108, 264 150, 304 150" fill="none" stroke="#E84516" stroke-width="2" marker-end="url(#arr-vermilion)" />
            <path class="arch-edge flow-animated" data-flows="compile" d="M 222 224 C 264 224, 264 176, 304 176" fill="none" stroke="#E84516" stroke-width="2" marker-end="url(#arr-vermilion)" />
            <path class="arch-edge flow-animated" data-flows="compile,signals" d="M 222 340 C 264 340, 264 202, 304 202" fill="none" stroke="#5B4FE9" stroke-width="2" marker-end="url(#arr-indigo)" />
            <path id="edge-play" class="arch-edge flow-animated" data-flows="compile" d="M 222 456 C 268 456, 264 228, 304 228" fill="none" stroke="#14834C" stroke-width="2.2" marker-end="url(#arr-forest)" />

            <!-- Animated moving data packet on Playground -> Crawler -->
            <circle r="4" fill="#14834C" class="arch-edge" data-flows="compile">
              <animateMotion dur="2.4s" repeatCount="indefinite" path="M 222 456 C 268 456, 264 228, 304 228" />
            </circle>

            <!-- Crawler -> Workers AI -->
            <path class="arch-edge flow-animated" data-flows="compile,signals" d="M 400 280 L 400 334" fill="none" stroke="#E84516" stroke-width="2.2" marker-end="url(#arr-vermilion)" />
            <rect x="348" y="295" width="104" height="22" rx="11" fill="#FFFFFF" stroke="#F4C7B8" class="arch-edge" data-flows="compile,signals" />
            <text x="400" y="310" font-size="12" font-weight="600" fill="#D9380A" text-anchor="middle" class="arch-edge" data-flows="compile,signals">HTML + /pricing</text>

            <!-- Gutter 2: Workers AI (x=494, y=440) -> Loopster Hub (x=580) -->
            <path id="edge-ai-jobs" class="arch-edge flow-animated" data-flows="compile,signals" d="M 494 410 C 536 410, 534 194, 578 194" fill="none" stroke="#5B4FE9" stroke-width="2.2" marker-end="url(#arr-indigo)" />
            <path class="arch-edge flow-animated" data-flows="compile,signals" d="M 494 430 C 536 430, 536 308, 578 308" fill="none" stroke="#5B4FE9" stroke-width="2" marker-end="url(#arr-indigo)" />
            <path class="arch-edge flow-animated" data-flows="signals" d="M 494 450 C 536 450, 536 422, 578 422" fill="none" stroke="#0284C7" stroke-width="2" marker-end="url(#arr-sky)" />
            <path class="arch-edge flow-animated" data-flows="compile" d="M 494 470 C 536 470, 536 536, 578 536" fill="none" stroke="#5B4FE9" stroke-width="2" marker-end="url(#arr-indigo)" />

            <circle r="4" fill="#5B4FE9" class="arch-edge" data-flows="compile,signals">
              <animateMotion dur="2.2s" repeatCount="indefinite" path="M 494 410 C 536 410, 534 194, 578 194" />
            </circle>

            <!-- Connector Pill in Gutter 2 -->
            <rect x="498" y="294" width="76" height="22" rx="11" fill="#F1EFFF" stroke="#CFC9FA" class="arch-edge" data-flows="compile,signals" />
            <text x="536" y="309" font-size="12" font-weight="600" fill="#5B4FE9" text-anchor="middle" class="arch-edge" data-flows="compile,signals">MCP RPC</text>

            <!-- Gutter 3: Loopster Hub (x=826) -> Storage & Email (x=912) -->
            <path class="arch-edge flow-animated" data-flows="compile,signals" d="M 826 194 C 868 194, 868 175, 910 175" fill="none" stroke="#0284C7" stroke-width="2" marker-end="url(#arr-sky)" />
            <path class="arch-edge flow-animated" data-flows="compile,signals,telemetry" d="M 826 308 C 868 308, 868 215, 910 215" fill="none" stroke="#0284C7" stroke-width="2" marker-end="url(#arr-sky)" />
            <path class="arch-edge flow-animated" data-flows="signals" d="M 826 422 C 868 422, 868 255, 910 255" fill="none" stroke="#0284C7" stroke-width="2" marker-end="url(#arr-sky)" />
            <path class="arch-edge flow-animated" data-flows="compile" d="M 826 536 C 868 536, 868 455, 910 455" fill="none" stroke="#E84516" stroke-width="2" marker-end="url(#arr-vermilion)" />

            <!-- Gutter 4: D1 (x=1092) & Tables -> Surfaces (x=1162) -->
            <path class="arch-edge flow-animated" data-flows="compile,signals,telemetry" d="M 1092 185 C 1126 185, 1126 146, 1160 146" fill="none" stroke="#14834C" stroke-width="2.2" marker-end="url(#arr-forest)" />
            <path class="arch-edge flow-animated" data-flows="compile" d="M 826 558 C 940 595, 1122 575, 1126 320 C 1128 320, 1144 320, 1160 320" fill="none" stroke="#5B4FE9" stroke-width="2.2" marker-end="url(#arr-indigo)" />
            <path class="arch-edge flow-animated" data-flows="telemetry" d="M 1092 255 C 1126 255, 1126 491, 1160 491" fill="none" stroke="#14834C" stroke-width="2" marker-end="url(#arr-forest)" />

            <!-- Telemetry Return Loop along outer right lane (x=1332) -->
            <path class="arch-edge flow-animated" data-flows="telemetry" d="M 1320 146 C 1336 146, 1336 240, 1336 420 C 1336 590, 1336 632, 1246 632" fill="none" stroke="#14834C" stroke-width="2.2" marker-end="url(#arr-forest)" />
            <path class="arch-edge flow-animated" data-flows="telemetry" d="M 1002 632 L 1002 324" fill="none" stroke="#14834C" stroke-width="2.2" marker-end="url(#arr-forest)" />
            <path class="arch-edge flow-animated" data-flows="telemetry" d="M 1246 632 L 1246 574" fill="none" stroke="#14834C" stroke-width="2.2" marker-end="url(#arr-forest)" />

            <circle r="4" fill="#14834C" class="arch-edge" data-flows="telemetry">
              <animateMotion dur="3.2s" repeatCount="indefinite" path="M 1320 146 C 1336 146, 1336 240, 1336 420 C 1336 590, 1336 632, 1246 632" />
            </circle>

            <!-- ==================== ZONE 1 NODES ==================== -->
            <g class="arch-node" data-node="ph" data-flows="compile,signals" filter="url(#card-shadow)">
              <rect x="30" y="60" width="192" height="96" rx="12" fill="#FFFFFF" stroke="#E2DFD7" stroke-width="1.5" />
              <rect x="42" y="72" width="34" height="34" rx="8" fill="#FFF1EC" stroke="#F8C9BA" />
              <image href="${LOGOS.producthunt}" x="48" y="78" width="22" height="22" />
              <rect x="82" y="72" width="34" height="34" rx="8" fill="#1C1B19" />
              <image href="${LOGOS.treg}" x="88" y="78" width="22" height="22" />
              <text x="124" y="93" font-size="13" font-weight="700" fill="#1C1B19">Product Hunt</text>
              <text x="42" y="136" font-size="12" fill="#57544E">treg CLI • $0.00015/call</text>
            </g>

            <g class="arch-node" data-node="yc" data-flows="compile" filter="url(#card-shadow)">
              <rect x="30" y="176" width="192" height="96" rx="12" fill="#FFFFFF" stroke="#E2DFD7" stroke-width="1.5" />
              <rect x="42" y="188" width="34" height="34" rx="8" fill="#FEF3C7" stroke="#FDE68A" />
              <image href="${LOGOS.ycombinator}" x="48" y="194" width="22" height="22" />
              <text x="86" y="210" font-size="13" font-weight="700" fill="#1C1B19">Y Combinator</text>
              <text x="42" y="252" font-size="12" fill="#57544E">2024–2026 Active B2B</text>
            </g>

            <g class="arch-node" data-node="loopster-co" data-flows="compile,signals" filter="url(#card-shadow)">
              <rect x="30" y="292" width="192" height="96" rx="12" fill="#FFFFFF" stroke="#E2DFD7" stroke-width="1.5" />
              <rect x="42" y="304" width="34" height="34" rx="8" fill="#F1EFFF" stroke="#DCD7FE" />
              <image href="${LOGOS.loopster}" x="48" y="310" width="22" height="22" />
              <text x="86" y="326" font-size="13" font-weight="700" fill="#1C1B19">75M Companies DB</text>
              <text x="42" y="368" font-size="12" fill="#57544E">search_companies (flat)</text>
            </g>

            <g class="arch-node" data-node="playground" data-flows="compile" filter="url(#card-shadow)">
              <rect x="30" y="408" width="192" height="96" rx="12" fill="#FFFFFF" stroke="#14834C" stroke-width="1.5" />
              <rect x="42" y="420" width="34" height="34" rx="8" fill="#E8F7EE" stroke="#BBE7CE" />
              <image href="${LOGOS.cloudflare}" x="48" y="426" width="22" height="22" />
              <text x="86" y="442" font-size="13" font-weight="700" fill="#1C1B19">Live URL Input</text>
              <text x="42" y="484" font-size="12" font-weight="600" fill="#14834C">POST /api/compile</text>
            </g>

            <!-- ==================== ZONE 2 NODES ==================== -->
            <g class="arch-node" data-node="crawler" data-flows="compile,signals" filter="url(#card-shadow)">
              <rect x="306" y="90" width="188" height="190" rx="12" fill="#FFFFFF" stroke="#E84516" stroke-width="1.5" />
              <rect x="318" y="104" width="34" height="34" rx="8" fill="#FFF1EC" stroke="#F8C9BA" />
              <image href="${LOGOS.workers}" x="324" y="110" width="22" height="22" />
              <rect x="358" y="104" width="34" height="34" rx="8" fill="#FFF1EC" stroke="#F8C9BA" />
              <image href="${LOGOS.hono}" x="364" y="110" width="22" height="22" />
              <rect x="398" y="104" width="34" height="34" rx="8" fill="#EFF6FF" stroke="#BFDBFE" />
              <image href="${LOGOS.typescript}" x="404" y="110" width="22" height="22" />
              <text x="318" y="164" font-size="13" font-weight="700" fill="#1C1B19">Hono Edge Router</text>
              <text x="318" y="186" font-size="12" fill="#57544E">+ Autonomous Crawler</text>
              <text x="318" y="214" font-size="12" fill="#57544E">• Fetches / &amp; /pricing</text>
              <text x="318" y="236" font-size="12" fill="#57544E">• Enterprise tier signals</text>
              <text x="318" y="264" font-size="12" font-weight="700" fill="#E84516">4ms edge • crawler.ts</text>
            </g>

            <g class="arch-node" data-node="classifier" data-flows="compile,signals" filter="url(#card-shadow)">
              <rect x="306" y="340" width="188" height="200" rx="12" fill="#FFFFFF" stroke="#E84516" stroke-width="1.5" />
              <rect x="318" y="354" width="34" height="34" rx="8" fill="#EFF6FF" stroke="#BFDBFE" />
              <image href="${LOGOS.meta}" x="324" y="360" width="22" height="22" />
              <rect x="358" y="354" width="34" height="34" rx="8" fill="#FFF1EC" stroke="#F8C9BA" />
              <image href="${LOGOS.cloudflare}" x="364" y="360" width="22" height="22" />
              <text x="402" y="376" font-size="13" font-weight="700" fill="#1C1B19">AI Router</text>
              <text x="318" y="412" font-size="12" font-weight="700" fill="#1C1B19">gpt-6-luna + Workers AI</text>
              <text x="318" y="438" font-size="12" fill="#57544E">• Scores B2B vs B2C/SDR</text>
              <text x="318" y="460" font-size="12" fill="#57544E">• Extracts Buyer ICP</text>
              <text x="318" y="482" font-size="12" fill="#57544E">• Compiles Hiring Thesis</text>
              <text x="318" y="518" font-size="12" font-weight="700" fill="#E84516">Strict JSON • classifier.ts</text>
            </g>

            <!-- ==================== ZONE 3 NODES ==================== -->
            <g class="arch-node" data-node="mcp-hub" data-flows="compile,signals" filter="url(#hub-glow)">
              <rect x="580" y="56" width="246" height="70" rx="12" fill="#1C1B19" stroke="#5B4FE9" stroke-width="1.5" />
              <rect x="592" y="72" width="36" height="36" rx="8" fill="#2A2826" stroke="#3F3C38" />
              <image href="${LOGOS.mcp}" x="599" y="79" width="22" height="22" />
              <rect x="634" y="72" width="36" height="36" rx="8" fill="#FFFFFF" />
              <image href="${LOGOS.loopster}" x="641" y="79" width="22" height="22" />
              <text x="680" y="88" font-size="13" font-weight="700" fill="#FFFFFF">Loopster MCP Hub</text>
              <text x="680" y="108" font-size="12" font-weight="600" fill="#A5B4FC">app.loopster.ai/api/mcp</text>
            </g>

            <g class="arch-node" data-node="jobs" data-flows="compile,signals" filter="url(#card-shadow)">
              <rect x="580" y="146" width="246" height="96" rx="12" fill="#FFFFFF" stroke="#E2DFD7" stroke-width="1.5" />
              <rect x="592" y="160" width="34" height="34" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
              <image href="${LOGOS.linkedin}" x="598" y="166" width="22" height="22" />
              <text x="636" y="176" font-size="13" font-weight="700" fill="#1C1B19">Live Hiring Jobs API</text>
              <text x="636" y="196" font-size="12" font-weight="600" fill="#14834C">LinkedIn Job Post URLs</text>
              <text x="592" y="224" font-size="12" fill="#57544E">search_companies_hiring + jobs</text>
            </g>

            <g class="arch-node" data-node="people" data-flows="compile,signals" filter="url(#card-shadow)">
              <rect x="580" y="260" width="246" height="96" rx="12" fill="#FFFFFF" stroke="#E2DFD7" stroke-width="1.5" />
              <rect x="592" y="274" width="34" height="34" rx="8" fill="#F1EFFF" stroke="#DCD7FE" />
              <image href="${LOGOS.loopster}" x="598" y="280" width="22" height="22" />
              <text x="636" y="290" font-size="13" font-weight="700" fill="#1C1B19">750M People DB</text>
              <text x="636" y="310" font-size="12" fill="#57544E">search_people + Icypeas</text>
              <text x="592" y="338" font-size="12" fill="#57544E">Buyers &amp; verified founder emails</text>
            </g>

            <g class="arch-node" data-node="proofs" data-flows="signals" filter="url(#card-shadow)">
              <rect x="580" y="374" width="246" height="96" rx="12" fill="#FFFFFF" stroke="#5B4FE9" stroke-width="1.5" />
              <rect x="592" y="388" width="32" height="32" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
              <image href="${LOGOS.linkedin}" x="597" y="393" width="22" height="22" />
              <rect x="630" y="388" width="32" height="32" rx="8" fill="#1C1B19" />
              <image href="${LOGOS.treg}" x="635" y="393" width="22" height="22" />
              <rect x="668" y="388" width="32" height="32" rx="8" fill="#EFF6FF" stroke="#BFDBFE" />
              <image href="${LOGOS.googlenews}" x="673" y="393" width="22" height="22" />
              <text x="708" y="408" font-size="12" font-weight="700" fill="#1C1B19">Proof Enrichers</text>
              <text x="592" y="450" font-size="12" fill="#57544E">LI Posts (treg) • News RSS • Role</text>
            </g>

            <g class="arch-node" data-node="tables" data-flows="compile" filter="url(#card-shadow)">
              <rect x="580" y="488" width="246" height="96" rx="12" fill="#FFFFFF" stroke="#5B4FE9" stroke-width="1.5" />
              <rect x="592" y="502" width="34" height="34" rx="8" fill="#F1EFFF" stroke="#DCD7FE" />
              <image href="${LOGOS.loopster}" x="598" y="508" width="22" height="22" />
              <text x="636" y="518" font-size="13" font-weight="700" fill="#1C1B19">Auto-Table Factory</text>
              <text x="636" y="538" font-size="12" font-weight="600" fill="#5B4FE9">create_table + share_link</text>
              <text x="592" y="566" font-size="12" fill="#57544E">Workbook + Master + Buyer Tables</text>
            </g>

            <!-- ==================== ZONE 4 NODES ==================== -->
            <g class="arch-node" data-node="d1" data-flows="compile,signals,telemetry" filter="url(#card-shadow)">
              <rect x="912" y="108" width="180" height="210" rx="12" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.5" />
              <rect x="924" y="122" width="34" height="34" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
              <image href="${LOGOS.sqlite}" x="930" y="128" width="22" height="22" />
              <rect x="964" y="122" width="34" height="34" rx="8" fill="#FFF1EC" stroke="#F8C9BA" />
              <image href="${LOGOS.cloudflare}" x="970" y="128" width="22" height="22" />
              <text x="924" y="182" font-size="13" font-weight="700" fill="#1C1B19">Cloudflare D1</text>
              <text x="924" y="210" font-size="12" fill="#57544E">• startups &amp; buyers</text>
              <text x="924" y="232" font-size="12" fill="#57544E">• signal_proof_url</text>
              <text x="924" y="254" font-size="12" fill="#57544E">• telemetry_events</text>
              <text x="924" y="294" font-size="12" font-weight="700" fill="#0369A1">EEUR SQLite Edge</text>
            </g>

            <g class="arch-node" data-node="email" data-flows="compile" filter="url(#card-shadow)">
              <rect x="912" y="370" width="180" height="170" rx="12" fill="#FFFFFF" stroke="#E2DFD7" stroke-width="1.5" />
              <rect x="924" y="384" width="34" height="34" rx="8" fill="#1C1B19" />
              <image href="${LOGOS.resend}" x="930" y="390" width="22" height="22" />
              <text x="968" y="406" font-size="13" font-weight="700" fill="#1C1B19">Email Adapter</text>
              <text x="924" y="444" font-size="12" font-weight="700" fill="#B45309">EMAIL_MODE="staged"</text>
              <text x="924" y="470" font-size="12" fill="#57544E">• Resend API ready</text>
              <text x="924" y="492" font-size="12" fill="#57544E">• Smartlead / Webhook</text>
              <text x="924" y="520" font-size="12" font-weight="600" fill="#7A766E">email.ts (safe mode)</text>
            </g>

            <!-- ==================== ZONE 5 NODES ==================== -->
            <g class="arch-node" data-node="microsite" data-flows="compile,signals,telemetry" filter="url(#card-shadow)">
              <rect x="1162" y="66" width="158" height="160" rx="12" fill="#FFFFFF" stroke="#14834C" stroke-width="1.5" />
              <rect x="1174" y="80" width="32" height="32" rx="8" fill="#FFF1EC" stroke="#F8C9BA" />
              <image href="${LOGOS.workers}" x="1179" y="85" width="22" height="22" />
              <rect x="1212" y="80" width="32" height="32" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
              <image href="${LOGOS.linkedin}" x="1217" y="85" width="22" height="22" />
              <text x="1174" y="136" font-size="13" font-weight="700" fill="#1C1B19">/pipeline/:slug</text>
              <text x="1174" y="160" font-size="12" fill="#57544E">• 5 Buyers (LI+X+Email)</text>
              <text x="1174" y="182" font-size="12" fill="#57544E">• Cost Calculator</text>
              <text x="1174" y="206" font-size="12" font-weight="700" fill="#14834C">CSV + Opener Copy</text>
            </g>

            <g class="arch-node" data-node="share-table" data-flows="compile" filter="url(#card-shadow)">
              <rect x="1162" y="248" width="158" height="144" rx="12" fill="#FFFFFF" stroke="#5B4FE9" stroke-width="1.5" />
              <rect x="1174" y="262" width="32" height="32" rx="8" fill="#F1EFFF" stroke="#DCD7FE" />
              <image href="${LOGOS.loopster}" x="1179" y="267" width="22" height="22" />
              <text x="1174" y="318" font-size="13" font-weight="700" fill="#1C1B19">Loopster Share</text>
              <text x="1174" y="340" font-size="12" font-weight="600" fill="#5B4FE9">No-Login Tables</text>
              <text x="1174" y="366" font-size="12" fill="#57544E">Master + 10+ Buyers</text>
            </g>

            <g class="arch-node" data-node="control" data-flows="telemetry" filter="url(#card-shadow)">
              <rect x="1162" y="414" width="158" height="154" rx="12" fill="#FFFFFF" stroke="#14834C" stroke-width="1.5" />
              <rect x="1174" y="428" width="32" height="32" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
              <image href="${LOGOS.sqlite}" x="1179" y="433" width="22" height="22" />
              <rect x="1212" y="428" width="32" height="32" rx="8" fill="#FFF1EC" stroke="#F8C9BA" />
              <image href="${LOGOS.workers}" x="1217" y="433" width="22" height="22" />
              <text x="1174" y="484" font-size="13" font-weight="700" fill="#1C1B19">/control UI</text>
              <text x="1174" y="508" font-size="12" fill="#57544E">• Staged Emails</text>
              <text x="1174" y="530" font-size="12" fill="#57544E">• Live Wallet + 4s Poll</text>
              <text x="1174" y="552" font-size="12" font-weight="700" fill="#14834C">1-Click Ingest</text>
            </g>

            <!-- ==================== ZONE 6: TELEMETRY BUS ==================== -->
            <g class="arch-node" data-node="telemetry" data-flows="telemetry">
              <text x="680" y="670" font-size="13" font-weight="700" fill="#14834C" text-anchor="middle">
                6. REAL-TIME DAY-0 TELEMETRY BUS (Prospect Activity Feedback Loop)
              </text>
              <text x="680" y="700" font-size="12" fill="#1C1B19" text-anchor="middle">
                Agency opens /pipeline/:slug or clicks Proof URL / Loopster Table → POST /api/track → Cloudflare D1 telemetry_events → Live stream in /control
              </text>
            </g>
          </svg>
        </div>
      </div>

      <!-- Inspector Panel -->
      <div class="card-paper p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div class="lg:col-span-8 space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span id="insp-badge" class="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#E8F7EE] border border-[#BBE7CE] text-[#14834C]">Component Inspector</span>
            <span id="insp-file" class="font-mono text-xs text-[#7A766E]">src/lib/compiler.ts</span>
          </div>
          <h2 id="insp-title" class="text-base font-bold text-[#1C1B19]">Click any component node or press Play Walkthrough ▶</h2>
          <p id="insp-desc" class="text-xs leading-relaxed text-[#57544E]">
            Powered by Product Hunt via treg ($0.00015), Y Combinator B2B directory, Loopster MCP (search_companies, search_companies_hiring, search_jobs, search_people, create_table, create_share_link), Cloudflare Workers + D1 + Workers AI (Llama 3.3 70B), and Google News RSS.
          </p>
        </div>
        <div class="lg:col-span-4 tile-warm p-3.5 space-y-1.5 text-xs">
          <div class="text-[#7A766E] font-medium">Endpoints / Unit Cost</div>
          <div id="insp-meta" class="font-mono text-[#1C1B19] leading-relaxed whitespace-pre-line">Total compile time: ~12–18s
Loopster wallet spend: $0.00 (native DB + tables)</div>
        </div>
      </div>
    </section>

    <script>
      (function () {
        const NODE_INFO = {
          ph: { badge: 'Source • Product Hunt + treg', file: 'scripts/seed-day0.mjs', title: 'Product Hunt Today Launches via treg CLI', desc: 'Fetches today\\'s live Product Hunt launches via treg, filters to B2B SaaS/API/team offers, and pushes them into POST /api/compile.', meta: 'Tool: crawl4ai.producthunt.launches.today_detailed\\nCost: $0.00015 / call' },
          yc: { badge: 'Source • Y Combinator', file: 'src/lib/sources.ts', title: 'Y Combinator 2024–2026 Active B2B Batches', desc: 'Streams YC directory JSON, filters to active Winter/Summer/Fall 2024–2026 B2B companies, and excludes Loopster competitors.', meta: 'Endpoint: POST /api/ingest/yc\\nCost: Free public JSON' },
          'loopster-co': { badge: 'Source • Loopster 75M Companies DB', file: 'src/lib/sources.ts + src/lib/loopster.ts', title: 'Loopster 75M Companies DB Discovery', desc: 'Queries Loopster search_companies for Marketing & GTM Agencies (5-120 employees) to add to the Watchlist.', meta: 'MCP Tool: search_companies\\nCost: $0.00 (native DB)' },
          playground: { badge: 'Source • Agency Watchlist', file: 'src/views/playground.ts', title: 'Public Agency Watchlist & Live Compiler (/)', desc: 'Paste any marketing or GTM agency URL and watch Loopster compile 5 verified client buyers in ~15 seconds.', meta: 'Endpoint: POST /api/compile\\nLatency: ~12-18s end-to-end' },
          crawler: { badge: 'Edge Compute • Cloudflare Workers + Hono', file: 'src/lib/crawler.ts + src/index.ts', title: 'Hono TypeScript Router & Autonomous Site Crawler', desc: 'Fetches each agency homepage, case studies, /pricing, and official X handle at the Cloudflare edge.', meta: 'Runtime: Cloudflare Workers (4ms startup)\\nFramework: Hono + TypeScript' },
          classifier: { badge: 'AI Inference • gpt-6-luna + Workers AI', file: 'src/lib/classifier.ts', title: 'Agency Offer Classifier & Signal Thesis Compiler', desc: 'Runs OpenAI gpt-6-luna (Workers AI Llama 3.3 fallback) to detect client case studies, niche keywords, and buying signal strategy.', meta: 'Models: gpt-6-luna / Llama 3.3 70B\\nOutput: Strict GtmSpec JSON' },
          'mcp-hub': { badge: 'Integration Core • Loopster MCP', file: 'src/lib/loopster.ts', title: 'Loopster MCP JSON-RPC Client (136 Tools)', desc: 'Connects over HTTP/SSE to app.loopster.ai/api/mcp with Bearer auth, orchestrating searches, capability runs, tables, and share links.', meta: 'Protocol: MCP 2025-03-26\\nAuth: Bearer loopster_sk_...' },
          jobs: { badge: 'Intent Signal • Loopster Jobs API', file: 'src/lib/signals.ts', title: 'Live Hiring Signals + LinkedIn Job Post Proofs', desc: 'Queries search_companies_hiring and search_jobs for verified Marketing/Growth hiring activity and direct job posting URLs.', meta: 'MCP Tools: search_companies_hiring, search_jobs\\nProof: Job Post or Careers URL' },
          people: { badge: 'Contact Core • Loopster 750M People DB', file: 'src/lib/compiler.ts', title: '5 Signal-Matched Buyers (LinkedIn + X + Email)', desc: 'Matches 5 deduplicated CMO/Growth/Founder buyers via search_people and enriches work emails via Loopster Data / Icypeas.', meta: 'MCP Tools: search_people, run_capability\\nOutput: LinkedIn + X + Work Email' },
          proofs: { badge: 'Proof Enrichers • LI Posts + News + X', file: 'src/lib/signals.ts + src/lib/crawler.ts', title: 'Multi-Source Buying Signal & Social Enrichers', desc: 'Combines funded Seed/A company signals, Google News RSS headlines, LinkedIn job proofs, and X/Twitter account discovery.', meta: 'News RSS & Website X: $0.00\\ntreg LI Posts/Photos: optional' },
          tables: { badge: 'Workspace Sync • Loopster Auto-Tables', file: 'src/lib/loopster.ts', title: 'Automated Workbook, Watchlist & Buyer Tables', desc: 'Creates per-agency 5-buyer Loopster Tables with LinkedIn, X, Email, Signal & Proof URL columns plus share links.', meta: 'MCP Tools: create_workbook, create_table, insert_rows, create_share_link\\nCost: $0.00' },
          d1: { badge: 'Edge Database • Cloudflare D1 (SQLite)', file: 'migrations/0001..0004.sql', title: 'Cloudflare D1 Edge Persistence', desc: 'Stores tracked agencies, 5 verified buyers per agency with LinkedIn/X/email/proofs, and live telemetry_events.', meta: 'DB: loopster-autopilot-db\\n4 tables, indexed queries' },
          email: { badge: 'Outbound • Staged Email Adapter', file: 'src/lib/email.ts', title: 'Safe Staged Outbound (Resend / Webhook Ready)', desc: 'Generates concise agency founder outreach linking to /pipeline/:slug and Loopster share link, staged safely in D1.', meta: 'Mode: EMAIL_MODE="staged"\\nSwitchable via wrangler secret put' },
          microsite: { badge: 'Day-0 Asset • Client Pipeline Page', file: 'src/views/microsite.ts', title: 'Dynamic Agency Pipeline Page (/pipeline/:slug)', desc: 'Displays the agency offer, client thesis, 5 verified buyers with LinkedIn/X/Email CTAs, CSV export, and illustrative cost calculator.', meta: 'Route: GET /pipeline/:slug\\nTracks views, table opens, CSV exports' },
          'share-table': { badge: 'Day-0 Asset • Loopster Live Table', file: 'app.loopster.ai/share/...', title: 'No-Login Shareable Loopster Buyer Tables', desc: 'Hands every agency founder a real working Loopster table pre-loaded with 5 signal-verified client buyers.', meta: 'Synced in Ignite S2 workbook\\n1-click open from /pipeline/:slug' },
          control: { badge: 'Operations • Mission Control UI', file: 'src/views/control.ts', title: 'Mission Control & Live Telemetry (/control)', desc: 'Shows live Loopster wallet balance, staged agency founder drafts, watchlist ingest triggers, and 4s telemetry stream.', meta: 'Route: GET /control\\nPolls GET /api/telemetry & /api/wallet' },
          telemetry: { badge: 'Feedback Loop • Real-Time Events', file: 'src/index.ts (POST /api/track)', title: 'Day-0 Agency Engagement Telemetry Bus', desc: 'Captures page_view, open_loopster_table, copy_outreach, and export_csv from /pipeline/:slug into D1.', meta: 'Endpoint: POST /api/track\\nSub-50ms edge D1 write' }
        };

        const FLOW_NARRATION = {
          all: { badge: 'All Flows Active', file: 'Full System', title: 'Complete End-to-End Agency Watchlist Pipeline', desc: 'Tracks B2B marketing & GTM agencies on the Watchlist → extracts client ICP & signal thesis with gpt-6-luna → compiles 5 buyers with LinkedIn, X, email & proofs via Loopster MCP → publishes /pipeline/:slug + shareable Loopster tables.', meta: 'Compile time: ~12-18s\\nCore DB + Table cost: $0.00' },
          compile: { badge: 'Compile Path', file: 'crawler.ts → classifier.ts → loopster.ts', title: 'URL-to-Pipeline Compilation (~15s)', desc: 'Agency URL is added to Watchlist → Cloudflare Worker crawls homepage, case studies & /pricing → gpt-6-luna compiles ICP → Loopster MCP creates 5-buyer table + Share Link.', meta: 'Route: POST /api/compile\\nOutput: /pipeline/:slug + Share URL' },
          signals: { badge: 'Signal & Proof Stack', file: 'signals.ts + crawler.ts', title: 'Verifiable Signals + LinkedIn, X & Email', desc: 'Pulls 75M Companies DB funded niche targets or LinkedIn Hiring Jobs, deduplicates to 5 relevant Marketing/Growth buyers, and enriches LinkedIn, X handles & work emails.', meta: 'Zero duplicate companies\\nOnly direct posting links say Job Post' },
          telemetry: { badge: 'Day-0 Telemetry Loop', file: 'microsite.ts → D1 → control.ts', title: 'Live Agency Engagement Telemetry', desc: 'When an agency founder opens /pipeline/:slug or clicks Open Loopster Table, POST /api/track writes to D1 and updates Mission Control (/control) every 4 seconds.', meta: 'Events: page_view, open_loopster_table, copy_outreach, export_csv' }
        };

        const WALKTHROUGH_STEPS = [
          {
            pill: 'STEP 1/4',
            title: 'Agency Watchlist Crawl & Client ICP',
            desc: 'Drop any marketing or GTM agency URL onto the Watchlist. Our edge crawler fetches their homepage, case studies & /pricing, and gpt-6-luna extracts who their ideal clients are.',
            nodes: ['playground', 'loopster-co', 'crawler', 'classifier'],
            flows: ['compile'],
            inspect: 'classifier',
          },
          {
            pill: 'STEP 2/4',
            title: 'Signal Discovery & 5-Buyer Enrichment (LI + X + Email)',
            desc: 'Loopster MCP queries 75M Companies DB funded niche targets + Live Hiring Jobs, selects 5 non-duplicate CMO/Growth buyers, and enriches LinkedIn, X/Twitter, and work emails.',
            nodes: ['mcp-hub', 'jobs', 'people', 'proofs'],
            flows: ['signals'],
            inspect: 'people',
          },
          {
            pill: 'STEP 3/4',
            title: 'Loopster Auto-Table, Share Link & D1 Sync',
            desc: 'Creates a dedicated 5-buyer Loopster Buyer Table with Share Link, persists the company profile and social/email CTAs into Cloudflare D1, and stages founder outreach.',
            nodes: ['tables', 'd1', 'email'],
            flows: ['compile'],
            inspect: 'tables',
          },
          {
            pill: 'STEP 4/4',
            title: 'Live Client Pipeline Page & Telemetry Loop',
            desc: 'Publishes /pipeline/:slug with clickable LinkedIn, X, and Email outreach CTAs + illustrative cost calculator. Every click streams live into Mission Control (/control).',
            nodes: ['microsite', 'share-table', 'control', 'telemetry'],
            flows: ['telemetry'],
            inspect: 'microsite',
          },
        ];

        function setInspector(info) {
          document.getElementById('insp-badge').textContent = info.badge;
          document.getElementById('insp-file').textContent = info.file;
          document.getElementById('insp-title').textContent = info.title;
          document.getElementById('insp-desc').textContent = info.desc;
          document.getElementById('insp-meta').textContent = info.meta;
        }

        function clearHighlights() {
          document.querySelectorAll('.arch-node, .arch-edge').forEach(function (el) {
            el.classList.remove('dimmed', 'node-spotlight');
          });
        }

        function applyFlow(flow) {
          const banner = document.getElementById('walkthrough-banner');
          if (banner) banner.classList.add('hidden');
          document.querySelectorAll('.flow-btn').forEach(function (b) {
            const active = b.getAttribute('data-flow') === flow;
            b.className = active
              ? 'flow-btn px-3 py-1.5 rounded-lg font-semibold border border-[#1C1B19] bg-[#1C1B19] text-white cursor-pointer'
              : 'flow-btn px-3 py-1.5 rounded-lg font-medium border border-black/10 bg-white text-[#57544E] hover:text-[#1C1B19] cursor-pointer';
          });
          clearHighlights();
          if (flow !== 'all') {
            document.querySelectorAll('.arch-node, .arch-edge').forEach(function (el) {
              const flows = (el.getAttribute('data-flows') || '').split(',');
              const hit = flows.indexOf(flow) !== -1;
              el.classList.toggle('dimmed', !hit);
              if (hit && el.classList.contains('arch-node')) el.classList.add('node-spotlight');
            });
          }
          if (FLOW_NARRATION[flow]) {
            setInspector(FLOW_NARRATION[flow]);
            document.getElementById('walkthrough-status').textContent = FLOW_NARRATION[flow].badge;
          }
        }

        function renderWalkthroughStep(idx) {
          const step = WALKTHROUGH_STEPS[idx] || WALKTHROUGH_STEPS[0];
          const banner = document.getElementById('walkthrough-banner');
          if (banner) banner.classList.remove('hidden');
          document.getElementById('walk-step-pill').textContent = step.pill;
          document.getElementById('walk-step-title').textContent = step.title;
          document.getElementById('walk-step-desc').textContent = step.desc;
          document.getElementById('walkthrough-status').textContent = step.pill + ' • ' + step.title;

          clearHighlights();
          document.querySelectorAll('.arch-node').forEach(function (el) {
            const nodeId = el.getAttribute('data-node') || '';
            const active = step.nodes.indexOf(nodeId) !== -1;
            el.classList.toggle('dimmed', !active);
            el.classList.toggle('node-spotlight', active);
          });
          document.querySelectorAll('.arch-edge').forEach(function (el) {
            const flows = (el.getAttribute('data-flows') || '').split(',');
            const active = step.flows.some(function (f) { return flows.indexOf(f) !== -1; });
            el.classList.toggle('dimmed', !active);
          });
          if (NODE_INFO[step.inspect]) {
            setInspector(NODE_INFO[step.inspect]);
          }
        }

        let walkthroughTimer = null;
        let walkthroughIdx = 0;
        const walkBtn = document.getElementById('walkthrough-btn');

        function stopWalkthrough() {
          if (walkthroughTimer) {
            clearInterval(walkthroughTimer);
            walkthroughTimer = null;
          }
          if (walkBtn) walkBtn.textContent = 'Play Walkthrough ▶';
        }

        if (walkBtn) {
          walkBtn.addEventListener('click', function () {
            if (walkthroughTimer) {
              stopWalkthrough();
              applyFlow('all');
              return;
            }
            walkthroughIdx = 0;
            walkBtn.textContent = 'Stop Walkthrough ■';
            renderWalkthroughStep(walkthroughIdx);
            walkthroughTimer = setInterval(function () {
              walkthroughIdx = (walkthroughIdx + 1) % WALKTHROUGH_STEPS.length;
              renderWalkthroughStep(walkthroughIdx);
            }, 3500);
          });
        }

        const prevBtn = document.getElementById('walk-prev-btn');
        const nextBtn = document.getElementById('walk-next-btn');
        if (prevBtn) {
          prevBtn.addEventListener('click', function () {
            stopWalkthrough();
            walkthroughIdx = (walkthroughIdx - 1 + WALKTHROUGH_STEPS.length) % WALKTHROUGH_STEPS.length;
            renderWalkthroughStep(walkthroughIdx);
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener('click', function () {
            stopWalkthrough();
            walkthroughIdx = (walkthroughIdx + 1) % WALKTHROUGH_STEPS.length;
            renderWalkthroughStep(walkthroughIdx);
          });
        }

        document.querySelectorAll('.flow-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            stopWalkthrough();
            applyFlow(btn.getAttribute('data-flow'));
          });
        });

        document.querySelectorAll('.arch-node').forEach(function (node) {
          node.addEventListener('click', function () {
            stopWalkthrough();
            clearHighlights();
            node.classList.add('node-spotlight');
            const info = NODE_INFO[node.getAttribute('data-node')];
            if (info) setInspector(info);
          });
        });

        const exportBtn = document.getElementById('export-svg-btn');
        if (exportBtn) {
          exportBtn.addEventListener('click', function () {
            const svgEl = document.getElementById('arch-svg');
            if (!svgEl) return;
            const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'loopster-autopilot-architecture.svg';
            a.click();
          });
        }
      })();
    </script>
  `;

  return renderLayout({
    title: 'Technical Architecture — Loopster Autopilot',
    activeNav: 'architecture',
    masterShareUrl: opts.masterShareUrl,
    body,
  });
}
