import type {
  BuyerRecord,
  GtmSpec,
  LoopsterAccountProfile,
  StartupContact,
  StartupRecord,
  TelemetryEvent,
} from '../types';
import { escapeHtml, renderLayout } from './layout';
import { LOGOS } from './logos';
import {
  renderBuyerChannelCtas,
  renderCompanyLogo,
  renderLinkedInIconLink,
  renderPersonAvatar,
  renderProofPill,
} from './media';

export function renderCompanyProfilePage(opts: {
  startup: StartupRecord;
  buyers: BuyerRecord[];
  events: TelemetryEvent[];
  masterShareUrl?: string;
}): string {
  const { startup, buyers, events } = opts;

  let spec: Partial<GtmSpec> = {};
  try {
    spec = startup.gtm_spec_json ? (JSON.parse(startup.gtm_spec_json) as GtmSpec) : {};
  } catch {
    spec = {};
  }

  let contacts: StartupContact[] = [];
  try {
    contacts = startup.contacts_json ? (JSON.parse(startup.contacts_json) as StartupContact[]) : [];
  } catch {
    contacts = [];
  }
  if (contacts.length === 0 && startup.founder_name) {
    contacts = [
      {
        name: startup.founder_name,
        firstName: startup.founder_name.split(' ')[0] || 'Founder',
        title: startup.founder_title || 'Founder',
        seniority: 'Founder',
        linkedinUrl: startup.founder_linkedin || '',
        email: startup.founder_email,
        emailStatus: startup.founder_email_status || 'not_checked',
        photoUrl: startup.founder_photo_url || null,
        whyContact: 'Primary economic buyer who approves GTM spend and feels outbound ROI directly.',
      },
    ];
  } else if (contacts.length > 0 && startup.founder_photo_url && !contacts[0].photoUrl) {
    contacts[0].photoUrl = startup.founder_photo_url;
  }

  let loopsterProfile: LoopsterAccountProfile | null = null;
  try {
    loopsterProfile = startup.loopster_signals_json
      ? (JSON.parse(startup.loopster_signals_json) as LoopsterAccountProfile)
      : null;
  } catch {
    loopsterProfile = null;
  }

  const score = Math.max(0, Math.min(100, Number(startup.b2b_score || 85)));
  const circ = 213.6;
  const targetOffset = Number((circ * (1 - score / 100)).toFixed(1));
  const isCompetitor = startup.b2b_verdict === 'rejected_competitor';

  const engagementEvents = events.filter((e) =>
    ['page_view', 'open_loopster_table', 'copy_outreach', 'export_csv'].includes(e.event_type)
  );
  const isHotLead = engagementEvents.length > 0;

  const signalCardStyle = (type: string) => {
    switch (type) {
      case 'launch_trigger':
        return { pill: 'bg-[#FFF1EC] text-[#D9380A] border-[#F8C9BA]', tag: 'Timing' };
      case 'b2b_offer':
        return { pill: 'bg-[#F1EFFF] text-[#5B4FE9] border-[#DCD7FE]', tag: 'B2B Offer' };
      case 'clay_savings':
        return { pill: 'bg-[#E8F7EE] text-[#14834C] border-[#BBE7CE]', tag: 'ROI' };
      default:
        return { pill: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]', tag: 'ICP Fit' };
    }
  };

  const loopsterSignalCardsHtml = (loopsterProfile?.signals || [])
    .map((sig) => {
      const st = signalCardStyle(sig.type);
      const renderedTitle = escapeHtml(sig.label).replace(
        /Product Hunt\s*/gi,
        `<img src="${LOGOS.producthunt}" alt="Product Hunt" title="Product Hunt" class="inline-block w-4 h-4 align-text-bottom mr-1.5 rounded-[2px]" />`
      );
      return `
      <div class="tile-warm p-4 flex flex-col justify-between gap-2.5 interactive-card bg-white">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${st.pill}">${escapeHtml(st.tag)}</span>
            <a href="${escapeHtml(sig.proofUrl)}" target="_blank" rel="noopener" class="text-[11px] font-mono font-semibold text-[#5B4FE9] hover:underline">
              ${escapeHtml(sig.proofLabel)}
            </a>
          </div>
          <div class="text-[13px] font-bold text-[#1C1B19]">${renderedTitle}</div>
          <p class="text-xs text-[#57544E] leading-relaxed">${escapeHtml(sig.detail)}</p>
        </div>
      </div>`;
    })
    .join('');

  const contactsGridHtml =
    contacts.length > 0
      ? contacts
          .map((c, idx) => {
            const emailPill = c.email
              ? `<span class="px-2 py-0.5 rounded-md bg-[#E8F7EE] border border-[#BBE7CE] text-[#14834C] font-mono text-[11px] font-semibold">${escapeHtml(c.email)}</span>`
              : `<span class="px-2 py-0.5 rounded-md bg-[#F3F1EA] border border-black/[0.08] text-[#7A766E] font-mono text-[11px]">${escapeHtml(c.seniority || 'Leadership')}</span>`;

            return `
            <div class="card-paper interactive-card p-5 flex flex-col justify-between gap-3.5">
              <div class="flex items-start gap-3.5">
                ${renderPersonAvatar({
                  name: c.name,
                  photoUrl: c.photoUrl,
                  email: c.email,
                  linkedinUrl: c.linkedinUrl,
                  size: 'lg',
                })}
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <h3 class="text-[15px] font-bold text-[#1C1B19] truncate">${escapeHtml(c.name)}</h3>
                      ${
                        idx === 0
                          ? '<span class="px-1.5 py-0.5 rounded bg-[#FFF1EC] border border-[#F8C9BA] text-[#D9380A] text-[10px] font-bold uppercase shrink-0">Lead</span>'
                          : ''
                      }
                    </div>
                    ${renderLinkedInIconLink(c.linkedinUrl)}
                  </div>
                  <div class="text-xs font-medium text-[#57544E] mt-0.5 truncate">${escapeHtml(c.title)}</div>
                  <div class="mt-2">${emailPill}</div>
                </div>
              </div>
              <p class="text-xs text-[#57544E] leading-relaxed pt-2 border-t border-black/[0.06]">${escapeHtml(c.whyContact)}</p>
            </div>`;
          })
          .join('')
      : `<div class="card-paper p-5 text-xs text-[#57544E] col-span-full">No direct contact listed for ${escapeHtml(startup.domain)}; pitch staged for founder@${escapeHtml(startup.domain)}.</div>`;

  const segmentLabel =
    spec.loopsterSegment === 'agency'
      ? 'Marketing / GTM Agency'
      : spec.loopsterSegment === 'recruiting'
      ? 'Recruiting'
      : 'B2B Agency / Team';
  const detectedClientsHtml =
    Array.isArray(spec.detectedClients) && spec.detectedClients.length > 0
      ? `<div class="flex flex-wrap items-center gap-1.5 pt-1">
          <span class="text-[11px] font-medium text-[#7A766E]">Clients:</span>
          ${spec.detectedClients
            .slice(0, 5)
            .map(
              (c) =>
                `<span class="px-2 py-0.5 rounded-md bg-[#F3F1EA] border border-black/[0.07] text-[11px] font-medium text-[#1C1B19]">${escapeHtml(c)}</span>`
            )
            .join('')}
        </div>`
      : '';

  const buyerRowsHtml = buyers
    .slice(0, 5)
    .map(
      (b, idx) => `
      <tr class="hover:bg-[#FAF9F5] transition-colors align-middle">
        <td class="py-3 px-4 font-mono text-xs text-[#9A968E]">${idx + 1}</td>
        <td class="py-3 px-4">
          <div class="flex items-center gap-2.5">
            ${renderPersonAvatar({
              name: b.full_name,
              photoUrl: b.photo_url,
              email: b.email,
              linkedinUrl: b.linkedin_url,
              size: 'sm',
            })}
            <div class="min-w-0">
              <div class="font-semibold text-[13px] text-[#1C1B19] truncate">${escapeHtml(b.full_name)}</div>
              <div class="text-xs text-[#57544E] truncate">${escapeHtml(b.title)}</div>
              ${
                b.email
                  ? `<div class="text-[11px] font-mono text-[#14834C] truncate">${escapeHtml(b.email)}</div>`
                  : ''
              }
            </div>
          </div>
        </td>
        <td class="py-3 px-4">
          <div class="flex items-center gap-2.5">
            ${renderCompanyLogo({
              name: b.company_name,
              domain: b.company_domain,
              logoUrl: b.company_logo_url,
              size: 'sm',
            })}
            <div class="min-w-0">
              <div class="text-[13px] font-semibold text-[#1C1B19] truncate">${escapeHtml(b.company_name)}</div>
              <div class="text-[11px] font-mono text-[#7A766E] truncate">${escapeHtml(b.company_domain)} • ${escapeHtml(b.company_size)}</div>
            </div>
          </div>
        </td>
        <td class="py-3 px-4 space-y-1 max-w-xs">
          <div class="text-xs font-medium text-[#1C1B19] leading-snug">${escapeHtml(b.signal_label || 'ICP Match')}</div>
          <div>${renderProofPill(b.signal_type || 'icp_match', b.signal_proof_url)}</div>
        </td>
        <td class="py-3 px-4 text-xs text-[#57544E] max-w-sm space-y-1.5 leading-relaxed">
          <div class="flex flex-wrap gap-1.5">
            ${renderBuyerChannelCtas({
              linkedinUrl: b.linkedin_url,
              twitterUrl: b.twitter_url,
              twitterHandle: b.twitter_handle,
              email: b.email,
            })}
          </div>
          <div>${escapeHtml(b.why_now || b.fit_reason)}</div>
        </td>
      </tr>`
    )
    .join('');

  const eventsHtml =
    events.length > 0
      ? events
          .slice(0, 10)
          .map(
            (ev) => `
          <div class="flex items-center justify-between gap-2 py-2 border-b border-black/[0.06] text-xs">
            <span class="px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
              ev.event_type === 'compile_completed'
                ? 'bg-[#F1EFFF] text-[#5B4FE9] border border-[#DCD7FE]'
                : 'bg-[#E8F7EE] text-[#14834C] border border-[#BBE7CE]'
            }">${escapeHtml(ev.event_type)}</span>
            <span class="font-mono text-[11px] text-[#7A766E]">${escapeHtml(ev.created_at.slice(0, 19).replace('T', ' '))}</span>
          </div>`
          )
          .join('')
      : `<div class="text-xs text-[#7A766E] py-4">No microsite opens tracked yet.</div>`;

  const body = `
    <section class="space-y-6">
      <!-- Minimal Perspective Switcher -->
      <div class="reveal flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white border border-black/[0.08] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div class="inline-flex items-center gap-1.5 text-xs">
          <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-[#1C1B19] text-white">
            <img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5 rounded-[2px]" />
            <span>Company Profile</span>
          </span>
          <a href="/pipeline/${escapeHtml(startup.slug)}" class="px-3 py-1.5 rounded-lg font-semibold bg-[#F3F1EA] hover:bg-[#EDECE7] text-[#1C1B19] transition-colors">Pipeline →</a>
          ${
            startup.loopster_share_url
              ? `<a href="${escapeHtml(startup.loopster_share_url)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-[#F1EFFF] hover:bg-[#E7E3FF] text-[#5B4FE9] transition-colors">
                  <img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5 rounded-[2px]" />
                  <span>Table ↗</span>
                </a>`
              : ''
          }
        </div>
        <span class="text-xs font-mono text-[#7A766E]">${escapeHtml(startup.domain)}</span>
      </div>

      <!-- Company Identity Hero -->
      <div class="window-elevated p-6 sm:p-8 reveal reveal-delay-1">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div class="flex items-start gap-4 sm:gap-5">
            ${renderCompanyLogo({
              name: startup.name,
              domain: startup.domain,
              logoUrl: startup.logo_url,
              size: 'lg',
            })}
            <div class="space-y-2 min-w-0">
              <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="px-2 py-0.5 rounded-md bg-[#F1EFFF] border border-[#DCD7FE] text-[11px] font-semibold text-[#5B4FE9]">${escapeHtml(segmentLabel)}</span>
                <a href="https://${escapeHtml(startup.domain)}" target="_blank" rel="noopener" class="font-mono font-medium text-[#5B4FE9] hover:underline">
                  ${escapeHtml(startup.domain)} ↗
                </a>
                ${
                  isHotLead
                    ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8F7EE] border border-[#BBE7CE] text-[#14834C] font-semibold"><span class="w-1.5 h-1.5 rounded-full bg-[#14834C] animate-pulse"></span>Hot (${engagementEvents.length})</span>`
                    : ''
                }
              </div>
              <h1 class="text-2xl sm:text-[34px] leading-[1.1] font-extrabold text-[#1C1B19]">
                ${escapeHtml(startup.name)}
              </h1>
              <p class="text-[14px] text-[#57544E] max-w-2xl leading-relaxed line-clamp-2">
                ${escapeHtml(startup.offer_summary || spec.offerSummary || '')}
              </p>
              ${detectedClientsHtml}
            </div>
          </div>

          <div class="flex items-center gap-4 p-4 rounded-2xl bg-[#F9F8F3] border border-black/[0.08] shrink-0">
            <div class="relative w-16 h-16 flex items-center justify-center">
              <svg class="w-16 h-16 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="#EDECE7" stroke-width="7" />
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="${isCompetitor ? '#B45309' : '#14834C'}"
                  stroke-width="7"
                  stroke-linecap="round"
                  stroke-dasharray="${circ}"
                  style="--ring-circ:${circ};--ring-target:${targetOffset};stroke-dashoffset:${targetOffset};"
                  class="ring-animate"
                />
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-base font-extrabold font-mono text-[#1C1B19] leading-none">${score}</span>
                <span class="text-[9px] font-bold uppercase text-[#7A766E]">Fit</span>
              </div>
            </div>
            <div class="space-y-1 text-xs">
              <div class="font-bold text-[#1C1B19]">${buyers.length} buyers ready</div>
              <div class="text-[#14834C] font-mono font-semibold">~$4.7k–$7.2k/yr est. savings</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Why Buy Loopster -->
      <div class="card-paper p-6 space-y-4 reveal reveal-delay-2">
        <div class="space-y-1">
          <div class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E84516]">
            <img src="${LOGOS.loopster}" alt="" class="w-4 h-4 rounded-sm" />
            <span>Why ${escapeHtml(startup.name)} Might Buy Loopster</span>
          </div>
          <h2 class="text-lg font-bold text-[#1C1B19]">
            ${escapeHtml(loopsterProfile?.headline || `${startup.name} fits Loopster's flat-rate outbound workflow.`)}
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${loopsterSignalCardsHtml || '<div class="tile-warm p-4 text-xs text-[#57544E]">Signals pending.</div>'}
        </div>
      </div>

      <!-- People to Contact -->
      <div class="space-y-3 reveal reveal-delay-3">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-xl font-bold text-[#1C1B19]">People to Contact (${contacts.length})</h2>
          <a href="/pipeline/${escapeHtml(startup.slug)}" class="text-xs font-semibold text-[#E84516] hover:underline">Pipeline Preview →</a>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${contactsGridHtml}
        </div>
      </div>

      <!-- Staged Email + Telemetry -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 reveal reveal-delay-4">
        <div class="lg:col-span-7 card-paper p-5 sm:p-6 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <h2 class="text-base font-bold text-[#1C1B19]">Staged Email</h2>
              <span class="px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#FDE68A] text-[10px] font-mono font-semibold text-[#B45309]">${escapeHtml(startup.email_status)}</span>
            </div>
            <button id="copy-ae-email-btn" type="button" class="btn-paper px-3 py-1.5 text-xs font-semibold cursor-pointer">
              Copy
            </button>
          </div>
          <div class="p-4 rounded-xl bg-[#F9F8F3] border border-black/[0.08] space-y-2 text-xs">
            <div class="text-[#7A766E]">Subject: <span class="text-[#1C1B19] font-semibold">${escapeHtml(startup.email_subject || '')}</span></div>
            <pre id="ae-email-body" class="whitespace-pre-wrap font-sans text-[#57544E] leading-relaxed pt-2 border-t border-black/[0.07]">${escapeHtml(startup.email_body || '')}</pre>
          </div>
        </div>

        <div class="lg:col-span-5 card-paper p-5 sm:p-6 space-y-3">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-black/[0.07]">
            <h2 class="text-base font-bold text-[#1C1B19]">Telemetry</h2>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
              isHotLead ? 'bg-[#E8F7EE] text-[#14834C] border border-[#BBE7CE]' : 'bg-[#F3F1EA] text-[#57544E]'
            }">${events.length}</span>
          </div>
          <div class="max-h-72 overflow-y-auto">
            ${eventsHtml}
          </div>
        </div>
      </div>

      <!-- Compiled Buyers Preview -->
      <div class="window-elevated overflow-hidden reveal reveal-delay-4">
        <div class="bg-[#FAF9F6] border-b border-black/[0.07] px-5 py-3 flex items-center justify-between gap-2">
          <span class="text-sm font-bold text-[#1C1B19]">Compiled Buyers (${buyers.length})</span>
          <a href="/pipeline/${escapeHtml(startup.slug)}" class="text-xs font-semibold text-[#E84516] hover:underline">Open Full Pipeline →</a>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr class="border-b border-black/[0.07] bg-[#F9F8F3] text-[11px] font-bold uppercase tracking-wider text-[#7A766E]">
                <th class="py-2.5 px-4">#</th>
                <th class="py-2.5 px-4">Buyer</th>
                <th class="py-2.5 px-4">Company</th>
                <th class="py-2.5 px-4">Signal &amp; Proof</th>
                <th class="py-2.5 px-4">Why ${escapeHtml(startup.name)}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-black/[0.06]">
              ${buyerRowsHtml || '<tr><td colspan="5" class="py-6 text-center text-xs text-[#7A766E]">No buyers stored.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <script>
      (function () {
        const btn = document.getElementById('copy-ae-email-btn');
        if (btn) {
          btn.addEventListener('click', function () {
            const text = document.getElementById('ae-email-body').textContent || '';
            navigator.clipboard.writeText(text).then(function () {
              btn.textContent = 'Copied!';
              setTimeout(function () { btn.textContent = 'Copy'; }, 1800);
            });
          });
        }
      })();
    </script>
  `;

  return renderLayout({
    title: `${startup.name} | Company Profile`,
    activeNav: 'company',
    masterShareUrl: opts.masterShareUrl,
    body,
  });
}
