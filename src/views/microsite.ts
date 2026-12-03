import type { BuyerRecord, GtmSpec, StartupRecord } from '../types';
import { escapeHtml, renderLayout } from './layout';
import { LOGOS } from './logos';
import {
  renderBuyerChannelCtas,
  renderCompanyLogo,
  renderLinkedInIconLink,
  renderPersonAvatar,
  renderProofPill,
} from './media';

export function renderPipelinePage(opts: {
  startup: StartupRecord;
  buyers: BuyerRecord[];
  masterShareUrl?: string;
}): string {
  const { startup, buyers } = opts;
  let spec: Partial<GtmSpec> = {};
  try {
    spec = startup.gtm_spec_json ? (JSON.parse(startup.gtm_spec_json) as GtmSpec) : {};
  } catch {
    spec = {};
  }

  const targetSummary = [
    ...(spec.targetBuyerTitles || []).slice(0, 3),
    ...(spec.targetSizeBands || []).slice(0, 2).map((s) => `${s} emp`),
  ]
    .filter(Boolean)
    .join(' • ');

  const signalBadge = (type: string) => {
    const styles: Record<string, string> = {
      hiring_jobs: 'bg-[#E8F7EE] text-[#14834C] border-[#BBE7CE]',
      funded_growth: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
      linkedin_post: 'bg-[#F1EFFF] text-[#5B4FE9] border-[#DCD7FE]',
      news_announcement: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
      new_in_role: 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]',
      icp_match: 'bg-[#F3F1EA] text-[#57544E] border-black/10',
    };
    const labels: Record<string, string> = {
      hiring_jobs: 'Hiring',
      funded_growth: 'Funded',
      linkedin_post: 'Post',
      news_announcement: 'News',
      new_in_role: 'New Role',
      icp_match: 'ICP',
    };
    return `<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${styles[type] || styles.icp_match}">${labels[type] || escapeHtml(type)}</span>`;
  };

  const buyerRowsHtml = buyers
    .map(
      (b, idx) => `
      <tr class="hover:bg-[#FAF9F5] transition-colors align-top">
        <td class="py-3.5 px-4 font-mono text-xs text-[#9A968E]">${idx + 1}</td>
        <td class="py-3.5 px-4">
          <div class="flex items-start gap-2.5">
            ${renderPersonAvatar({
              name: b.full_name,
              photoUrl: b.photo_url,
              email: b.email,
              linkedinUrl: b.linkedin_url,
              size: 'sm',
            })}
            <div class="min-w-0">
              <div class="font-semibold text-[13px] text-[#1C1B19]">${escapeHtml(b.full_name)}</div>
              <div class="text-xs text-[#57544E] mt-0.5">${escapeHtml(b.title)}</div>
              ${
                b.email
                  ? `<div class="text-[11px] font-mono text-[#14834C] mt-0.5 truncate">${escapeHtml(b.email)}</div>`
                  : ''
              }
            </div>
          </div>
        </td>
        <td class="py-3.5 px-4">
          <div class="flex items-start gap-2.5">
            ${renderCompanyLogo({
              name: b.company_name,
              domain: b.company_domain,
              logoUrl: b.company_logo_url,
              size: 'sm',
            })}
            <div class="min-w-0">
              <div class="text-[13px] font-semibold text-[#1C1B19]">${escapeHtml(b.company_name)}</div>
              <div class="text-[11px] font-mono text-[#7A766E]">${escapeHtml(b.company_domain)}</div>
              <div class="text-[11px] text-[#7A766E] mt-0.5">${escapeHtml(b.company_size)} • ${escapeHtml(b.company_industry)}</div>
            </div>
          </div>
        </td>
        <td class="py-3.5 px-4 space-y-1.5 max-w-xs">
          <div class="flex items-center gap-1.5 flex-wrap">
            ${signalBadge(b.signal_type || 'icp_match')}
            ${renderProofPill(b.signal_type || 'icp_match', b.signal_proof_url)}
          </div>
          <div class="text-xs text-[#1C1B19] font-medium leading-snug">${escapeHtml(b.signal_label || 'ICP Match')}</div>
        </td>
        <td class="py-3.5 px-4 text-xs text-[#57544E] max-w-sm space-y-2.5">
          <div class="flex flex-wrap items-center gap-1.5">
            ${renderBuyerChannelCtas({
              linkedinUrl: b.linkedin_url,
              twitterUrl: b.twitter_url,
              twitterHandle: b.twitter_handle,
              email: b.email,
            })}
          </div>
          <div class="leading-relaxed">${escapeHtml(b.why_now || b.fit_reason)}</div>
          ${
            b.personalized_opener
              ? `<details class="text-[11px]">
                  <summary class="text-[#E84516] cursor-pointer font-semibold select-none">✉ Opener</summary>
                  <div class="mt-1.5 p-2.5 rounded-lg bg-[#F3F1EA] border border-black/[0.07] text-[#1C1B19] leading-relaxed">${escapeHtml(b.personalized_opener)}</div>
                </details>`
              : ''
          }
        </td>
      </tr>`
    )
    .join('');

  const buyersJson = JSON.stringify(
    buyers.map((b) => ({
      name: b.full_name,
      title: b.title,
      seniority: b.seniority,
      company: b.company_name,
      domain: b.company_domain,
      industry: b.company_industry,
      size: b.company_size,
      linkedin: b.linkedin_url,
      twitter: b.twitter_url || '',
      email: b.email || '',
      buyingSignal: b.signal_label || 'ICP Match',
      signalProofUrl: b.signal_proof_url || '',
      whyTheyWantProduct: b.why_now || b.fit_reason,
      personalizedOpener: b.personalized_opener || '',
    }))
  ).replace(/</g, '\\u003c');

  const headlineText =
    buyers.length > 0
      ? `${buyers.length} Signal-Verified Buyers for ${escapeHtml(startup.name)}`
      : `ICP Strategy Ready for ${escapeHtml(startup.name)}`;

  const subheadlineText =
    buyers.length > 0
      ? 'Curated client decision-makers with LinkedIn, X, email, and live proof links, ready to open in Loopster.'
      : 'No live buyer matches met strict relevance thresholds on this run; clone or adjust target filters directly in Loopster.';

  const body = `
    <section class="space-y-6">
      <!-- Agency Pipeline Hero Banner -->
      <div class="window-elevated p-6 sm:p-8 space-y-5 reveal">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div class="flex items-start gap-4">
            ${renderCompanyLogo({
              name: startup.name,
              domain: startup.domain,
              logoUrl: startup.logo_url,
              size: 'lg',
            })}
            <div class="space-y-2 min-w-0">
              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8F7EE] border border-[#BBE7CE] text-[#14834C] font-semibold">
                  <img src="${LOGOS.loopster}" alt="Loopster" class="w-3.5 h-3.5 rounded-sm" />
                  <span>${escapeHtml(startup.name)} Pipeline</span>
                </span>
                <span class="font-mono text-[#7A766E]">${escapeHtml(startup.domain)}</span>
              </div>
              <h1 class="text-2xl sm:text-[34px] leading-[1.1] font-extrabold text-[#1C1B19]">
                ${headlineText}
              </h1>
              <p class="text-[14px] text-[#57544E] max-w-2xl leading-relaxed">
                ${subheadlineText}
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 shrink-0">
            ${
              startup.loopster_share_url
                ? `<a id="open-loopster-cta" href="${escapeHtml(startup.loopster_share_url)}" target="_blank" rel="noopener" class="btn-vermilion inline-flex items-center gap-2 px-4 py-2.5 font-semibold text-xs sm:text-sm">
                    <img src="${LOGOS.loopster}" alt="" class="w-4 h-4 rounded-sm" />
                    <span>Open in Loopster ↗</span>
                  </a>`
                : `<a href="https://app.loopster.ai" target="_blank" rel="noopener" class="btn-vermilion inline-flex items-center gap-2 px-4 py-2.5 font-semibold text-xs sm:text-sm">
                    <span>Sign up for Loopster ↗</span>
                  </a>`
            }
            <a href="/company/${escapeHtml(startup.slug)}" class="btn-paper px-3.5 py-2.5 font-semibold text-xs sm:text-sm text-[#1C1B19]">
              Company Profile
            </a>
            <button id="export-csv-btn" type="button" class="btn-paper px-3.5 py-2.5 font-semibold text-xs sm:text-sm cursor-pointer">
              CSV
            </button>
          </div>
        </div>
      </div>

      <!-- Concise Agency Offer + Buyer Thesis Row -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 reveal reveal-delay-1">
        <div class="lg:col-span-6 card-paper p-5 sm:p-6 space-y-4">
          <div class="text-xs font-bold uppercase tracking-wider text-[#E84516]">Agency Offer</div>
          <p class="text-[14px] text-[#1C1B19] leading-relaxed font-medium">${escapeHtml(startup.offer_summary || spec.offerSummary || '')}</p>
          <div class="tile-warm p-3 flex items-center gap-2.5 text-xs">
            ${renderPersonAvatar({
              name: startup.founder_name || startup.name,
              photoUrl: startup.founder_photo_url,
              email: startup.founder_email,
              linkedinUrl: startup.founder_linkedin,
              size: 'sm',
            })}
            <div class="min-w-0 flex-1">
              <div class="text-[#7A766E] font-medium">Primary Agency Contact</div>
              <div class="flex items-center gap-1.5 mt-0.5">
                <span class="font-semibold text-[#1C1B19] truncate">${escapeHtml(startup.founder_name || 'Agency Founder')}</span>
                ${renderLinkedInIconLink(startup.founder_linkedin)}
                ${
                  startup.founder_email
                    ? `<span class="font-mono text-[11px] text-[#14834C] truncate">${escapeHtml(startup.founder_email)}</span>`
                    : ''
                }
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 card-paper p-5 sm:p-6 space-y-3 text-xs">
          <div class="text-xs font-bold uppercase tracking-wider text-[#5B4FE9]">Client Buyer Thesis</div>
          ${
            targetSummary
              ? `<div class="font-semibold text-[13px] text-[#1C1B19]">Target Roles: ${escapeHtml(targetSummary)}</div>`
              : ''
          }
          <div class="p-3.5 rounded-xl bg-[#F1EFFF] border border-[#E2DFF3]">
            <p class="text-xs text-[#1C1B19] leading-relaxed">${escapeHtml(spec.signalThesis || '')}</p>
          </div>
        </div>
      </div>

      <!-- Loopster Client Pipeline Table -->
      <div class="window-elevated overflow-hidden reveal reveal-delay-2">
        <div class="bg-[#FAF9F6] border-b border-black/[0.07] px-5 py-3 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-[#FF5F57]"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-[#28C840]"></span>
            <span class="ml-2 text-[13px] font-bold text-[#1C1B19]">${escapeHtml(startup.name)} Client Pipeline (${buyers.length})</span>
          </div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8F7EE] border border-[#BBE7CE] text-[#14834C] text-[11px] font-semibold">
            <img src="${LOGOS.loopster}" alt="" class="w-3 h-3 rounded-[2px]" />
            <span>Synced</span>
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[880px] text-left border-collapse">
            <thead>
              <tr class="border-b border-black/[0.07] bg-[#F9F8F3] text-[11px] font-bold uppercase tracking-wider text-[#7A766E]">
                <th class="py-3 px-4">#</th>
                <th class="py-3 px-4">Buyer</th>
                <th class="py-3 px-4">Company</th>
                <th class="py-3 px-4">Signal &amp; Proof</th>
                <th class="py-3 px-4">Connect &amp; Why Now</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-black/[0.06]">
              ${buyerRowsHtml || '<tr><td colspan="5" class="py-8 px-4 text-center text-xs text-[#7A766E]">No live buyers matched yet for this agency. Adjust ICP filters or clone directly inside Loopster.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Outbound Template + Unified Cost Calculator -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 reveal reveal-delay-3">
        <div class="lg:col-span-6 card-paper p-5 sm:p-6 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-base font-bold text-[#1C1B19]">Buyer Outbound Template</h2>
            <button id="copy-outreach-btn" type="button" class="btn-paper px-3 py-1.5 text-xs font-semibold cursor-pointer">
              Copy
            </button>
          </div>
          <div class="p-4 rounded-xl bg-[#F9F8F3] border border-black/[0.08] space-y-2 text-xs">
            <div class="text-[#7A766E]">Subject: <span class="text-[#1C1B19] font-semibold">${escapeHtml(spec.sampleBuyerEmailSubject || '')}</span></div>
            <pre id="buyer-email-text" class="whitespace-pre-wrap font-sans text-[#57544E] leading-relaxed pt-2 border-t border-black/[0.07]">${escapeHtml(spec.sampleBuyerEmailBody || '')}</pre>
          </div>
        </div>

        <div class="lg:col-span-6 card-paper p-5 sm:p-6 space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-base font-bold text-[#1C1B19]">Loopster vs Credit-Metered Tools</h2>
            <img src="${LOGOS.loopster}" alt="Loopster" class="w-5 h-5 rounded" />
          </div>

          <div class="space-y-2 text-xs">
            <div class="flex justify-between">
              <label for="calc-leads" class="font-medium text-[#57544E]">Monthly Enriched Client Leads</label>
              <span id="calc-leads-lbl" class="font-mono font-bold text-[#E84516]">10,000 leads/mo</span>
            </div>
            <input id="calc-leads" type="range" min="1000" max="50000" step="1000" value="10000" class="w-full accent-[#E84516] cursor-pointer" />
          </div>

          <div class="grid grid-cols-3 gap-3 text-xs">
            <div class="tile-warm p-3.5">
              <div class="text-[#7A766E] font-medium">Loopster</div>
              <div id="calc-loopster" class="text-lg font-extrabold font-mono text-[#14834C] mt-0.5">$209/mo</div>
            </div>
            <div class="tile-warm p-3.5">
              <div class="text-[#7A766E] font-medium">Credit Tools (est.)</div>
              <div id="calc-clay" class="text-lg font-extrabold font-mono text-[#DC2626] mt-0.5">~$815/mo</div>
            </div>
            <div class="tile-warm p-3.5">
              <div class="text-[#7A766E] font-medium">Est. Saved/yr</div>
              <div id="calc-saved" class="text-lg font-extrabold font-mono text-[#5B4FE9] mt-0.5">~$7,272</div>
            </div>
          </div>

          <p class="text-[11px] text-[#7A766E] leading-relaxed">
            Illustrative comparison at 10k leads/mo: Loopster $179/mo base + ~$30/mo optional external email waterfall vs ~$600–$815/mo typical credit-metered tools (varies by plan and credit pack).
          </p>
        </div>
      </div>

      <!-- Bottom Loopster Sign-Up CTA -->
      <div class="card-paper p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <img src="${LOGOS.loopster}" alt="Loopster" class="w-8 h-8 rounded-lg" />
          <div>
            <div class="text-sm font-bold text-[#1C1B19]">Run this pipeline automatically across all ${escapeHtml(startup.name)} client retainers</div>
            <div class="text-xs text-[#57544E]">Unlimited 750M People DB, 75M Companies DB, and 136 MCP tools starting at $179/mo base.</div>
          </div>
        </div>
        <a href="https://app.loopster.ai" target="_blank" rel="noopener" class="btn-vermilion px-5 py-2.5 text-xs sm:text-sm font-semibold shrink-0">
          Sign up for Loopster ↗
        </a>
      </div>
    </section>

    <script>
      (function () {
        const slug = ${JSON.stringify(startup.slug)};
        const startupId = ${JSON.stringify(startup.id)};
        const buyers = ${buyersJson};

        function track(eventType, meta) {
          fetch('/api/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ startupId: startupId, slug: slug, eventType: eventType, meta: meta || {} }),
            keepalive: true,
          }).catch(function () {});
        }

        track('page_view', { path: location.pathname });

        const openCta = document.getElementById('open-loopster-cta');
        if (openCta) {
          openCta.addEventListener('click', function () {
            track('open_loopster_table', { shareUrl: openCta.href });
          });
        }

        const copyBtn = document.getElementById('copy-outreach-btn');
        if (copyBtn) {
          copyBtn.addEventListener('click', function () {
            const text = document.getElementById('buyer-email-text').textContent || '';
            navigator.clipboard.writeText(text).then(function () {
              copyBtn.textContent = 'Copied!';
              setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1800);
            });
            track('copy_outreach', {});
          });
        }

        const exportBtn = document.getElementById('export-csv-btn');
        if (exportBtn) {
          exportBtn.addEventListener('click', function () {
            const headers = ['Name', 'Title', 'Seniority', 'Company', 'Domain', 'Industry', 'Size', 'LinkedIn', 'X / Twitter', 'Email', 'Buying Signal', 'Signal Proof URL', 'Why They Want Your Product', 'Personalized Opener'];
            const esc = function (v) { return '"' + String(v || '').replace(/"/g, '""') + '"'; };
            const rows = [headers.join(',')].concat(
              buyers.map(function (b) {
                return [b.name, b.title, b.seniority, b.company, b.domain, b.industry, b.size, b.linkedin, b.twitter, b.email, b.buyingSignal, b.signalProofUrl, b.whyTheyWantProduct, b.personalizedOpener].map(esc).join(',');
              })
            );
            const blob = new Blob([rows.join('\\n')], { type: 'text/csv;charset=utf-8;' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = slug + '-loopster-buyers.csv';
            a.click();
            track('export_csv', { count: buyers.length });
          });
        }

        const slider = document.getElementById('calc-leads');
        function updateCalc() {
          if (!slider) return;
          const leads = Number(slider.value);
          document.getElementById('calc-leads-lbl').textContent = leads.toLocaleString() + ' leads/mo';
          const actions = leads * 8;
          const ext = Math.round(leads * 0.2);
          const loopster = Math.round((leads > 25000 ? 449 : 179) + ext * 0.015);
          let clayBase = 185, inclAct = 15000, inclData = 2500;
          if (actions > 40000 || ext > 4000) { clayBase = 495; inclAct = 40000; inclData = 6000; }
          const clay = Math.round(clayBase + Math.max(0, actions - inclAct) * 0.008 + Math.max(0, ext - inclData) * 0.05);
          document.getElementById('calc-loopster').textContent = '$' + loopster.toLocaleString() + '/mo';
          document.getElementById('calc-clay').textContent = '~$' + clay.toLocaleString() + '/mo';
          document.getElementById('calc-saved').textContent = '~$' + Math.max(0, (clay - loopster) * 12).toLocaleString();
        }
        if (slider) {
          slider.addEventListener('input', updateCalc);
          updateCalc();
        }
      })();
    </script>
  `;

  return renderLayout({
    title: `${startup.name} — Client Pipeline`,
    activeNav: 'microsite',
    masterShareUrl: opts.masterShareUrl,
    body,
  });
}

export const renderMicrositePage = renderPipelinePage;
