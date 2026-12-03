import type { StartupRecord } from '../types';
import { escapeHtml, renderLayout } from './layout';
import { LOGOS } from './logos';
import { renderCompanyLogo, renderPersonAvatar } from './media';

export function renderPlaygroundPage(opts: {
  startups: StartupRecord[];
  masterShareUrl?: string;
}): string {
  const cardsHtml = opts.startups
    .map((s, idx) => {
      const delayClass = idx < 3 ? 'reveal-delay-1' : idx < 6 ? 'reveal-delay-2' : 'reveal-delay-3';
      const contactChip = s.founder_name
        ? `<div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-black/[0.06] text-[11px] max-w-full">
            ${renderPersonAvatar({
              name: s.founder_name,
              photoUrl: s.founder_photo_url,
              email: s.founder_email,
              linkedinUrl: s.founder_linkedin,
              size: 'xs',
            })}
            <span class="font-semibold text-[#1C1B19] truncate">${escapeHtml(s.founder_name)}</span>
          </div>`
        : '';

      return `
      <article class="startup-card card-paper interactive-card reveal ${delayClass} p-5 flex flex-col justify-between gap-3.5">
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-3 min-w-0">
              ${renderCompanyLogo({
                name: s.name,
                domain: s.domain,
                logoUrl: s.logo_url,
                size: 'md',
              })}
              <div class="min-w-0">
                <h3 class="text-[17px] font-bold text-[#1C1B19] truncate">${escapeHtml(s.name)}</h3>
                <div class="text-xs font-mono text-[#7A766E] truncate">${escapeHtml(s.domain)}</div>
              </div>
            </div>
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8F7EE] text-[#14834C] border border-[#BBE7CE] shrink-0">
              <span class="w-1.5 h-1.5 rounded-full bg-[#14834C]"></span>
              <span>Tracked</span>
            </span>
          </div>
          <p class="text-[13px] text-[#57544E] leading-relaxed line-clamp-2">
            ${escapeHtml(s.offer_summary || s.tagline || 'Marketing and GTM agency on Loopster Watchlist.')}
          </p>
          <div class="flex items-center justify-between gap-2 pt-0.5">
            ${contactChip || '<span></span>'}
            <span class="text-[11px] font-mono text-[#7A766E] shrink-0">${s.buyer_count} ${s.buyer_count === 1 ? 'buyer' : 'buyers'}</span>
          </div>
        </div>

        <div class="flex items-center gap-1.5 pt-3 border-t border-black/[0.07]">
          <a href="/company/${escapeHtml(s.slug)}" class="btn-paper flex-1 text-center px-2.5 py-2 text-xs font-semibold text-[#1C1B19]">
            Company Profile
          </a>
          <a href="/pipeline/${escapeHtml(s.slug)}" class="btn-ink flex-1 text-center px-2.5 py-2 text-xs font-semibold">
            Pipeline →
          </a>
          ${
            s.loopster_share_url
              ? `<a href="${escapeHtml(s.loopster_share_url)}" target="_blank" rel="noopener" title="Open Live Loopster Table" class="btn-paper inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-[#5B4FE9]">
                  <img src="${LOGOS.loopster}" alt="Loopster" class="w-3.5 h-3.5 rounded-[2px]" />
                  <span>↗</span>
                </a>`
              : ''
          }
        </div>
      </article>`;
    })
    .join('');

  const quickChips = [
    { domain: 'r3ach.com' },
    { domain: 'refinelabs.com' },
    { domain: 'directiveconsulting.com' },
    { domain: 'kalungi.com' },
  ]
    .map(
      (q) =>
        `<button type="button" class="quick-url inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F3F1EA] border border-black/[0.07] hover:border-black/20 text-[#1C1B19] font-mono cursor-pointer transition-colors" data-url="https://${q.domain}">
          <img src="https://www.google.com/s2/favicons?domain=${q.domain}&sz=64" alt="" class="w-3.5 h-3.5 rounded-[2px]" />
          <span>${q.domain}</span>
        </button>`
    )
    .join('');

  const body = `
    <style>
      @keyframes pulseRing {
        0%, 100% { box-shadow: 0 0 0 0 rgba(232, 69, 22, 0.28), 0 8px 20px -10px rgba(232, 69, 22, 0.35); }
        50% { box-shadow: 0 0 0 5px rgba(232, 69, 22, 0.1), 0 12px 26px -10px rgba(232, 69, 22, 0.45); }
      }
      @keyframes spinSlow {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes barShimmer {
        0% { background-position: 0% 50%; }
        100% { background-position: 200% 50%; }
      }
      @keyframes dashFlow {
        to { stroke-dashoffset: -28; }
      }
      @keyframes popCheck {
        0% { transform: scale(0.7); opacity: 0.4; }
        65% { transform: scale(1.12); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
      .stage-card {
        transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .stage-idle {
        background: rgba(255, 255, 255, 0.72);
        border: 1px solid rgba(28, 25, 20, 0.08);
        opacity: 0.64;
      }
      .stage-active {
        background: #FFFFFF;
        border: 1.5px solid #E84516;
        opacity: 1;
        transform: translateY(-3px);
        animation: pulseRing 1.8s ease-in-out infinite;
      }
      .stage-done {
        background: #F4FBF7;
        border: 1px solid #A7DEC0;
        opacity: 1;
      }
      .stage-done-badge {
        animation: popCheck 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .spin-ring {
        animation: spinSlow 1.05s linear infinite;
      }
      .progress-shimmer {
        background: linear-gradient(90deg, #E84516 0%, #5B4FE9 50%, #14834C 100%);
        background-size: 200% 100%;
        animation: barShimmer 1.8s linear infinite;
      }
      .flow-line {
        stroke-dasharray: 6 8;
        animation: dashFlow 1.2s linear infinite;
      }
    </style>

    <section class="space-y-8">
      <!-- Editorial Hero + Live Compiler Window -->
      <div class="window-elevated overflow-hidden reveal">
        <div class="bg-[#FAF9F6] border-b border-black/[0.07] px-5 py-3 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#FF5F57]"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-[#28C840]"></span>
            <span class="ml-2 text-xs font-mono text-[#7A766E]">url-to-pipeline</span>
          </div>
          <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8F7EE] border border-[#BBE7CE] text-[#14834C] text-[11px] font-semibold">
            <img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5 rounded-[2px]" />
            <span>MCP Live</span>
          </div>
        </div>

        <div class="p-6 sm:p-8 space-y-5">
          <div class="max-w-2xl space-y-2">
            <h1 class="text-3xl sm:text-[40px] leading-[1.08] font-extrabold text-[#1C1B19]">
              Marketing Agency Watchlist. Live Client Pipelines.
            </h1>
            <p class="text-[15px] text-[#57544E] leading-relaxed">
              Add any marketing or GTM agency URL to track. We pull 5 signal-verified client buyers with LinkedIn, X, email, and a shareable Loopster table in ~15s.
            </p>
          </div>

          <form id="compile-form" class="space-y-3">
            <div class="flex flex-col sm:flex-row gap-2.5">
              <input
                id="url-input"
                type="text"
                required
                placeholder="https://r3ach.com"
                class="flex-1 h-12 px-4 rounded-lg bg-white border border-black/15 focus:border-[#E84516] focus:ring-2 focus:ring-[#E84516]/15 focus:outline-none text-sm text-[#1C1B19] placeholder:text-[#9A968E] font-mono shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]"
              />
              <button
                id="compile-btn"
                type="submit"
                class="btn-vermilion h-12 px-6 font-semibold text-sm cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                Track Agency →
              </button>
            </div>

            <div class="flex flex-wrap items-center gap-2 text-xs text-[#7A766E]">
              <span>Try:</span>
              ${quickChips}
            </div>
          </form>

          <!-- Kinetic Logo-Powered Live Pipeline Theater -->
          <div id="stepper-box" class="hidden rounded-2xl bg-[#F9F8F3] border border-black/[0.09] p-4 sm:p-5 space-y-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div class="flex items-center gap-3.5 min-w-0">
                <div class="relative w-11 h-11 flex items-center justify-center shrink-0">
                  <span id="radar-pulse-ring" class="absolute inset-0 rounded-xl border-2 border-[#E84516]/45 radar-ring"></span>
                  <span class="relative w-10 h-10 rounded-xl bg-white border border-black/10 shadow-sm flex items-center justify-center overflow-hidden">
                    <img id="radar-target-logo" src="${LOGOS.loopster}" alt="Target" class="w-6 h-6 object-contain" />
                  </span>
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span id="live-dot" class="w-2 h-2 rounded-full bg-[#E84516] animate-pulse shrink-0"></span>
                    <span id="radar-domain-label" class="text-xs font-bold uppercase tracking-wider text-[#1C1B19]">Compiling</span>
                  </div>
                  <div id="live-narration" class="text-xs font-mono font-medium text-[#57544E] truncate mt-0.5">
                    Initializing edge pipeline...
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2 text-xs font-mono shrink-0">
                <span class="px-2.5 py-1 rounded-lg bg-white border border-black/[0.08] text-[#1C1B19] font-bold shadow-sm" id="elapsed-clock">0.0s</span>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="w-full h-2 rounded-full bg-[#EDECE7] overflow-hidden">
                <div id="pipeline-progress" class="h-full progress-shimmer transition-all duration-500 rounded-full" style="width: 14%;"></div>
              </div>
              <div class="hidden lg:block px-10">
                <svg viewBox="0 0 800 18" class="w-full h-4 overflow-visible" aria-hidden="true">
                  <line x1="20" y1="9" x2="780" y2="9" stroke="#D8D4C9" stroke-width="2" stroke-linecap="round" />
                  <line id="signal-flow-line" x1="20" y1="9" x2="780" y2="9" stroke="#E84516" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round" class="flow-line" />
                  <circle cx="20" cy="9" r="3.5" fill="#E84516" />
                  <circle cx="210" cy="9" r="3.5" fill="#5B4FE9" />
                  <circle cx="400" cy="9" r="3.5" fill="#14834C" />
                  <circle cx="590" cy="9" r="3.5" fill="#5B4FE9" />
                  <circle cx="780" cy="9" r="3.5" fill="#14834C" />
                  <circle r="4.5" fill="#E84516">
                    <animateMotion dur="2.1s" repeatCount="indefinite" path="M20,9 L780,9" />
                  </circle>
                </svg>
              </div>
            </div>

            <!-- 5 Concise Logo Stage Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div id="step-1" class="stage-card stage-idle rounded-xl p-3 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.workers}" alt="" class="w-3.5 h-3.5" /></span>
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.hono}" alt="" class="w-3.5 h-3.5" /></span>
                  </div>
                  <span id="step-1-badge" class="text-[11px] font-mono text-[#7A766E]">1</span>
                </div>
                <div>
                  <div class="text-xs font-bold text-[#1C1B19]">Crawl</div>
                  <p class="text-[11px] text-[#57544E] mt-0.5">Logo &amp; /pricing</p>
                </div>
              </div>

              <div id="step-2" class="stage-card stage-idle rounded-xl p-3 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.meta}" alt="" class="w-3.5 h-3.5" /></span>
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.cloudflare}" alt="" class="w-3.5 h-3.5" /></span>
                  </div>
                  <span id="step-2-badge" class="text-[11px] font-mono text-[#7A766E]">2</span>
                </div>
                <div>
                  <div class="text-xs font-bold text-[#1C1B19]">Classify AI</div>
                  <p class="text-[11px] text-[#57544E] mt-0.5">B2B fit &amp; ICP</p>
                </div>
              </div>

              <div id="step-3" class="stage-card stage-idle rounded-xl p-3 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5" /></span>
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.linkedin}" alt="" class="w-3.5 h-3.5" /></span>
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.googlenews}" alt="" class="w-3.5 h-3.5" /></span>
                  </div>
                  <span id="step-3-badge" class="text-[11px] font-mono text-[#7A766E]">3</span>
                </div>
                <div>
                  <div class="text-xs font-bold text-[#1C1B19]">Signals</div>
                  <p class="text-[11px] text-[#57544E] mt-0.5">Contacts, jobs &amp; news</p>
                </div>
              </div>

              <div id="step-4" class="stage-card stage-idle rounded-xl p-3 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5" /></span>
                    <span class="w-6 h-6 rounded-md bg-[#1C1B19] flex items-center justify-center"><img src="${LOGOS.mcp}" alt="" class="w-3.5 h-3.5" /></span>
                  </div>
                  <span id="step-4-badge" class="text-[11px] font-mono text-[#7A766E]">4</span>
                </div>
                <div>
                  <div class="text-xs font-bold text-[#1C1B19]">Loopster Table</div>
                  <p class="text-[11px] text-[#57544E] mt-0.5">MCP share link</p>
                </div>
              </div>

              <div id="step-5" class="stage-card stage-idle rounded-xl p-3 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5">
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.sqlite}" alt="" class="w-3.5 h-3.5" /></span>
                    <span class="w-6 h-6 rounded-md bg-[#F3F1EA] flex items-center justify-center"><img src="${LOGOS.workers}" alt="" class="w-3.5 h-3.5" /></span>
                  </div>
                  <span id="step-5-badge" class="text-[11px] font-mono text-[#7A766E]">5</span>
                </div>
                <div>
                  <div class="text-xs font-bold text-[#1C1B19]">Publish</div>
                  <p class="text-[11px] text-[#57544E] mt-0.5">Profile &amp; pipeline</p>
                </div>
              </div>
            </div>

            <div id="edge-console" class="rounded-xl bg-[#161514] border border-black/15 px-3.5 py-2 font-mono text-[11px] text-emerald-300 max-h-20 overflow-y-auto space-y-0.5">
              <div class="text-[#9A968E]">[edge] Ready...</div>
            </div>

            <div id="compile-result" class="hidden p-4 rounded-xl bg-[#E8F7EE] border border-[#A7DEC0] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div class="space-y-0.5 text-xs">
                <div id="res-title" class="text-sm font-bold text-[#14834C]"></div>
                <div id="res-meta" class="text-[#57544E] font-mono"></div>
              </div>
              <div class="flex flex-wrap gap-2">
                <a id="res-company-link" href="#" class="btn-paper px-4 py-2 text-xs font-semibold text-[#1C1B19]">Company Profile →</a>
                <a id="res-microsite-link" href="#" class="btn-vermilion px-4 py-2 text-xs font-semibold">Pipeline →</a>
                <a id="res-loopster-link" href="#" target="_blank" rel="noopener" class="btn-paper inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#5B4FE9]">
                  <img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5 rounded-[2px]" />
                  <span>Table ↗</span>
                </a>
              </div>
            </div>

            <div id="compile-error" class="hidden p-3.5 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-xs text-[#B91C1C]"></div>
          </div>
        </div>
      </div>

      <!-- Agency Watchlist Gallery -->
      <div class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 class="text-2xl font-bold text-[#1C1B19]">Agency Watchlist (${opts.startups.length} tracked)</h2>
          <a href="https://app.loopster.ai" target="_blank" rel="noopener" class="btn-vermilion inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold self-start sm:self-auto">
            <span>Sign up for Loopster ↗</span>
          </a>
        </div>

        ${
          opts.startups.length > 0
            ? `<div id="gallery-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">${cardsHtml}</div>`
            : `<div class="card-paper p-8 text-center text-sm text-[#57544E]">No agencies tracked yet. Paste an agency URL above to begin.</div>`
        }
      </div>
    </section>

    <script>
      (function () {
        const form = document.getElementById('compile-form');
        const input = document.getElementById('url-input');
        const btn = document.getElementById('compile-btn');
        const stepper = document.getElementById('stepper-box');
        const resBox = document.getElementById('compile-result');
        const errBox = document.getElementById('compile-error');
        const liveDot = document.getElementById('live-dot');
        const liveNarration = document.getElementById('live-narration');
        const elapsedClock = document.getElementById('elapsed-clock');
        const progressBar = document.getElementById('pipeline-progress');
        const radarLogo = document.getElementById('radar-target-logo');
        const radarRing = document.getElementById('radar-pulse-ring');
        const radarDomainLabel = document.getElementById('radar-domain-label');
        const edgeConsole = document.getElementById('edge-console');

        function appendLog(msg) {
          if (!edgeConsole) return;
          const line = document.createElement('div');
          const sec = elapsedClock ? elapsedClock.textContent : '0.0s';
          line.textContent = '[' + sec + '] ' + msg;
          edgeConsole.appendChild(line);
          edgeConsole.scrollTop = edgeConsole.scrollHeight;
        }

        document.querySelectorAll('.quick-url').forEach(function (chip) {
          chip.addEventListener('click', function () {
            input.value = chip.getAttribute('data-url') || '';
            input.focus();
          });
        });

        document.querySelectorAll('.filter-btn').forEach(function (fbtn) {
          fbtn.addEventListener('click', function () {
            const target = fbtn.getAttribute('data-filter');
            document.querySelectorAll('.filter-btn').forEach(function (b) {
              const active = b === fbtn;
              b.className = active
                ? 'filter-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-[#1C1B19] text-white border border-[#1C1B19] cursor-pointer'
                : 'filter-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium bg-white text-[#57544E] border border-black/10 hover:text-[#1C1B19] cursor-pointer';
            });
            document.querySelectorAll('.startup-card').forEach(function (card) {
              const src = card.getAttribute('data-source');
              card.style.display = target === 'all' || src === target ? '' : 'none';
            });
          });
        });

        const SPINNER_SVG = '<svg class="w-3.5 h-3.5 spin-ring text-[#E84516]" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.25" stroke-width="3"/><path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

        function markStep(n, state, labelText) {
          const el = document.getElementById('step-' + n);
          const badge = document.getElementById('step-' + n + '-badge');
          if (!el || !badge) return;
          el.classList.remove('stage-idle', 'stage-active', 'stage-done');
          if (state === 'active') {
            el.classList.add('stage-active');
            badge.innerHTML = SPINNER_SVG;
          } else if (state === 'done') {
            el.classList.add('stage-done');
            badge.innerHTML = '<span class="stage-done-badge inline-block px-1.5 py-0.5 rounded bg-[#E8F7EE] text-[#14834C] font-semibold">✓ ' + (labelText || 'Done') + '</span>';
          } else {
            el.classList.add('stage-idle');
            badge.textContent = String(n);
          }
        }

        if (form) {
          form.addEventListener('submit', async function (e) {
            e.preventDefault();
            const url = input.value.trim();
            if (!url) return;

            let hostLabel = url.replace(/^https?:\\/\\//i, '').replace(/^www\\./i, '').split('/')[0].split('?')[0];
            btn.disabled = true;
            btn.textContent = 'Compiling...';
            stepper.classList.remove('hidden');
            resBox.classList.add('hidden');
            errBox.classList.add('hidden');
            liveDot.className = 'w-2 h-2 rounded-full bg-[#E84516] animate-pulse shrink-0';
            progressBar.style.width = '14%';

            if (radarLogo) {
              radarLogo.src = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(hostLabel) + '&sz=128';
            }
            if (radarRing) radarRing.classList.remove('hidden');
            if (radarDomainLabel) radarDomainLabel.textContent = hostLabel;
            if (edgeConsole) edgeConsole.innerHTML = '';

            [1, 2, 3, 4, 5].forEach(function (i) { markStep(i, 'idle'); });
            markStep(1, 'active');
            liveNarration.textContent = 'Crawling ' + hostLabel + ' (/ & /pricing + logo)...';
            appendLog('GET https://' + hostLabel + ' (+ /pricing)');

            const t0 = Date.now();
            const clockTimer = setInterval(function () {
              elapsedClock.textContent = ((Date.now() - t0) / 1000).toFixed(1) + 's';
            }, 100);

            const timers = [
              setTimeout(function () {
                markStep(1, 'done', 'Crawled');
                markStep(2, 'active');
                progressBar.style.width = '34%';
                liveNarration.textContent = 'Workers AI classifying offer, Loopster fit & ICP...';
                appendLog('Workers AI classifying B2B offer');
              }, 1300),
              setTimeout(function () {
                markStep(2, 'done', 'AI OK');
                markStep(3, 'active');
                progressBar.style.width = '62%';
                liveNarration.textContent = 'Loopster MCP fetching contacts, jobs & news proofs...';
                appendLog('Loopster MCP search_people + search_jobs');
              }, 3400),
              setTimeout(function () {
                markStep(3, 'done', 'Signals');
                markStep(4, 'active');
                progressBar.style.width = '84%';
                liveNarration.textContent = 'Loopster MCP minting Buyer Table + Share Link...';
                appendLog('Loopster MCP create_table + create_share_link');
              }, 7200),
              setTimeout(function () {
                liveNarration.textContent = 'Publishing /company/' + hostLabel.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + ' + /pipeline/...';
                appendLog('Syncing D1 profile + pipeline');
              }, 10500),
            ];

            try {
              const resp = await fetch('/api/compile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: url, source: 'playground', lookupFounderEmail: true }),
              });
              const data = await resp.json();
              timers.forEach(clearTimeout);
              clearInterval(clockTimer);

              if (!resp.ok || data.error) {
                throw new Error(data.error || ('HTTP ' + resp.status));
              }

              const s = data.startup;
              const t = data.timings || {};
              markStep(1, 'done', ((t.crawlMs || 0) / 1000).toFixed(1) + 's');
              markStep(2, 'done', ((t.classifyMs || 0) / 1000).toFixed(1) + 's');
              markStep(3, 'done', ((t.loopsterSearchMs || 0) / 1000).toFixed(1) + 's');
              markStep(4, 'done', ((t.loopsterTableMs || 0) / 1000).toFixed(1) + 's');
              markStep(5, 'done', 'Live');

              if (radarLogo && s.logo_url) radarLogo.src = s.logo_url;
              if (radarRing) radarRing.classList.add('hidden');

              progressBar.style.width = '100%';
              elapsedClock.textContent = ((t.totalMs || (Date.now() - t0)) / 1000).toFixed(1) + 's';
              liveDot.className = 'w-2 h-2 rounded-full bg-[#14834C] shrink-0';
              liveNarration.textContent =
                s.buyer_count > 0
                  ? s.name + ' added to Watchlist: ' + s.buyer_count + ' buyers ready.'
                  : s.name + ' added to Watchlist (0 live buyers matched yet).';
              appendLog('DONE: /pipeline/' + s.slug);

              document.getElementById('res-title').textContent = s.name + ' (' + s.buyer_count + ' buyers)';
              document.getElementById('res-meta').textContent =
                'Crawl ' + (t.crawlMs || 0) + 'ms • AI ' + (t.classifyMs || 0) + 'ms • Signals ' + (t.loopsterSearchMs || 0) + 'ms • Table ' + (t.loopsterTableMs || 0) + 'ms';

              document.getElementById('res-company-link').href = '/company/' + s.slug;
              document.getElementById('res-microsite-link').href = '/pipeline/' + s.slug;

              const lsLink = document.getElementById('res-loopster-link');
              if (s.loopster_share_url) {
                lsLink.href = s.loopster_share_url;
                lsLink.classList.remove('hidden');
              } else {
                lsLink.classList.add('hidden');
              }

              resBox.classList.remove('hidden');
            } catch (err) {
              timers.forEach(clearTimeout);
              clearInterval(clockTimer);
              if (radarRing) radarRing.classList.add('hidden');
              liveDot.className = 'w-2 h-2 rounded-full bg-[#DC2626] shrink-0';
              liveNarration.textContent = 'Halted.';
              appendLog('ERROR: ' + (err && err.message ? err.message : String(err)));
              errBox.textContent = 'Compile error: ' + (err && err.message ? err.message : String(err));
              errBox.classList.remove('hidden');
            } finally {
              btn.disabled = false;
              btn.textContent = 'Track Agency →';
            }
          });
        }
      })();
    </script>
  `;

  return renderLayout({
    title: 'Loopster Autopilot — Agency Watchlist',
    activeNav: 'playground',
    masterShareUrl: opts.masterShareUrl,
    body,
  });
}
