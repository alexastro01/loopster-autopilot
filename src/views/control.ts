import type { EmailConfigStatus } from '../lib/email';
import type { StartupRecord, TelemetryEvent } from '../types';
import { escapeHtml, renderLayout } from './layout';
import { LOGOS } from './logos';
import { renderCompanyLogo, renderPersonAvatar, renderSourceBadge } from './media';

function formatEventLabel(type: string): { label: string; cls: string } {
  const map: Record<string, { label: string; cls: string }> = {
    page_view: { label: 'View', cls: 'bg-[#E8F7EE] border-[#BBE7CE] text-[#14834C]' },
    open_loopster_table: { label: 'Table', cls: 'bg-[#F1EFFF] border-[#DCD7FE] text-[#5B4FE9]' },
    copy_outreach: { label: 'Copy', cls: 'bg-[#FEF3C7] border-[#FDE68A] text-[#B45309]' },
    export_csv: { label: 'CSV', cls: 'bg-[#E0F2FE] border-[#BAE6FD] text-[#0369A1]' },
    compile_completed: { label: 'Compiled', cls: 'bg-[#FFF1EC] border-[#F8C9BA] text-[#D9380A]' },
  };
  return map[type] || { label: type, cls: 'bg-[#F3F1EA] border-black/10 text-[#57544E]' };
}

export function renderControlPage(opts: {
  startups: StartupRecord[];
  events: TelemetryEvent[];
  masterShareUrl?: string;
  emailConfig: EmailConfigStatus;
}): string {
  const qualifiedCount = opts.startups.filter((s) => s.b2b_verdict === 'qualified').length;
  const tablesCount = opts.startups.filter((s) => Boolean(s.loopster_share_url)).length;
  const emailsFound = opts.startups.filter((s) => Boolean(s.founder_email)).length;
  const engagementCount = opts.events.filter((e) =>
    ['page_view', 'open_loopster_table', 'copy_outreach', 'export_csv'].includes(e.event_type)
  ).length;

  const stagedRowsHtml = opts.startups
    .map((s) => {
      const emailDisplay = s.founder_email
        ? `<span class="text-[#14834C] font-mono text-[11px] font-semibold">${escapeHtml(s.founder_email)}</span>`
        : `<span class="text-[#9A968E] font-mono text-[11px]">${
            s.founder_email_status === 'not_checked' ? 'Pending' : escapeHtml(s.founder_email_status || 'Pending')
          }</span>`;

      return `
      <tr class="hover:bg-[#FAF9F5] transition-colors align-middle">
        <td class="py-3 px-4">
          <div class="flex items-center gap-2.5">
            ${renderCompanyLogo({
              name: s.name,
              domain: s.domain,
              logoUrl: s.logo_url,
              size: 'sm',
            })}
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <a href="/company/${escapeHtml(s.slug)}" class="text-[13px] font-semibold text-[#1C1B19] hover:text-[#E84516] transition-colors truncate">${escapeHtml(s.name)}</a>
                ${renderSourceBadge(s.source, true)}
              </div>
              <div class="text-[11px] font-mono text-[#7A766E] truncate">${escapeHtml(s.domain)}</div>
            </div>
          </div>
        </td>
        <td class="py-3 px-4 text-xs">
          <div class="flex items-center gap-2">
            ${renderPersonAvatar({
              name: s.founder_name || s.name,
              photoUrl: s.founder_photo_url,
              email: s.founder_email,
              size: 'xs',
            })}
            <div class="min-w-0">
              <div class="text-[#1C1B19] font-medium truncate">${escapeHtml(s.founder_name || 'Founder')}</div>
              <div>${emailDisplay}</div>
            </div>
          </div>
        </td>
        <td class="py-3 px-4 text-xs max-w-xs">
          <div class="font-medium text-[#1C1B19] truncate">${escapeHtml(s.email_subject || '')}</div>
          <details class="mt-0.5">
            <summary class="text-[11px] font-semibold text-[#5B4FE9] cursor-pointer select-none">✉ Draft</summary>
            <pre class="mt-1.5 p-2.5 rounded-lg bg-[#F9F8F3] border border-black/[0.08] whitespace-pre-wrap font-sans text-[11px] text-[#57544E] leading-relaxed">${escapeHtml(s.email_body || '')}</pre>
          </details>
        </td>
        <td class="py-3 px-4 text-xs font-mono">
          <span class="px-2 py-0.5 rounded-md bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] text-[11px] font-semibold">${escapeHtml(s.email_status)}</span>
        </td>
        <td class="py-3 px-4 text-xs whitespace-nowrap">
          <div class="inline-flex items-center gap-1.5">
            <a href="/company/${escapeHtml(s.slug)}" class="px-2 py-1 rounded-md bg-[#F3F1EA] hover:bg-[#EDECE7] text-[#1C1B19] font-semibold transition-colors">Profile</a>
            <a href="/pipeline/${escapeHtml(s.slug)}" class="px-2 py-1 rounded-md bg-[#FFF1EC] hover:bg-[#FFE4DA] text-[#E84516] font-semibold transition-colors">Pipeline</a>
            ${
              s.loopster_share_url
                ? `<a href="${escapeHtml(s.loopster_share_url)}" target="_blank" rel="noopener" title="Open Loopster Table" class="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F1EFFF] hover:bg-[#E7E3FF] text-[#5B4FE9] font-semibold transition-colors">
                    <img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5 rounded-[2px]" />
                    <span>↗</span>
                  </a>`
                : ''
            }
          </div>
        </td>
      </tr>`;
    })
    .join('');

  const eventsHtml = opts.events
    .slice(0, 18)
    .map((ev) => {
      const badge = formatEventLabel(ev.event_type);
      return `
      <div class="flex items-center justify-between gap-2.5 py-2 border-b border-black/[0.06] text-xs">
        <div class="flex items-center gap-2 min-w-0">
          <span class="px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold border ${badge.cls}">${escapeHtml(badge.label)}</span>
          <span class="font-mono text-[#1C1B19] truncate">${escapeHtml(ev.slug || 'system')}</span>
        </div>
        <span class="font-mono text-[11px] text-[#7A766E] shrink-0">${escapeHtml(ev.created_at.slice(11, 19))}</span>
      </div>`;
    })
    .join('');

  const body = `
    <section class="space-y-5">
      <!-- Compact Collapsible Email Mode Bar -->
      <details class="reveal bg-[#FEF9EC] border border-[#F59E0B]/30 rounded-xl px-4 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <summary class="flex items-center justify-between gap-3 cursor-pointer list-none text-xs select-none">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="${LOGOS.resend}" alt="Resend" class="w-4 h-4 rounded-sm shrink-0" />
            <span class="px-2 py-0.5 rounded-md bg-white/90 border border-[#F59E0B]/30 font-mono text-[11px] font-bold text-[#B45309]">
              EMAIL: ${escapeHtml(opts.emailConfig.mode.toUpperCase())}
            </span>
            <span class="text-[#57544E] truncate">Safe demo mode, drafts staged in D1 until sender credentials are enabled</span>
          </div>
          <span class="font-semibold text-[#B45309] shrink-0">Setup Guide ▾</span>
        </summary>
        <div class="mt-3 pt-2.5 border-t border-[#F59E0B]/20 space-y-1.5 text-xs text-[#57544E]">
          <p>${escapeHtml(opts.emailConfig.setupNote)}</p>
          ${
            opts.emailConfig.steps.length > 0
              ? `<ul class="list-disc pl-5 space-y-1">${opts.emailConfig.steps
                  .map((st) => `<li>${escapeHtml(st)}</li>`)
                  .join('')}</ul>`
              : ''
          }
        </div>
      </details>

      <!-- Clean 5-Card KPI Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-3.5 reveal reveal-delay-1">
        <div class="card-paper p-4">
          <div class="flex items-center justify-between text-xs font-medium text-[#7A766E]">
            <span>Agencies</span>
            <span class="font-mono text-[11px] text-[#14834C] font-semibold">${qualifiedCount} tracked</span>
          </div>
          <div class="text-2xl font-extrabold font-mono text-[#1C1B19] mt-1">${opts.startups.length}</div>
        </div>
        <div class="card-paper p-4">
          <div class="flex items-center justify-between text-xs font-medium text-[#7A766E]">
            <span>Tables</span>
            <img src="${LOGOS.loopster}" alt="Loopster" class="w-4 h-4 rounded-[3px]" />
          </div>
          <div class="text-2xl font-extrabold font-mono text-[#5B4FE9] mt-1">${tablesCount}</div>
        </div>
        <div class="card-paper p-4">
          <div class="flex items-center justify-between text-xs font-medium text-[#7A766E]">
            <span>Emails</span>
            <span class="font-mono text-[10px] text-[#7A766E]">Icypeas</span>
          </div>
          <div class="text-2xl font-extrabold font-mono text-[#1C1B19] mt-1">${emailsFound}</div>
        </div>
        <div class="card-paper p-4">
          <div class="flex items-center justify-between text-xs font-medium text-[#7A766E]">
            <span>Hits</span>
            <span class="w-2 h-2 rounded-full bg-[#E84516] animate-pulse"></span>
          </div>
          <div id="kpi-hits" class="text-2xl font-extrabold font-mono text-[#E84516] mt-1">${engagementCount}</div>
        </div>
        <div class="card-paper p-4 col-span-2 lg:col-span-1">
          <div class="flex items-center justify-between text-xs font-medium text-[#7A766E]">
            <span>Wallet</span>
            <span id="kpi-jobs" class="font-mono text-[10px] text-[#7A766E]">...</span>
          </div>
          <div id="kpi-wallet" class="text-2xl font-extrabold font-mono text-[#14834C] mt-1">...</div>
        </div>
      </div>

      <!-- Compact Logo Action Bar -->
      <div class="card-paper px-4 py-3 flex flex-wrap items-center justify-between gap-3 reveal reveal-delay-2">
        <div class="flex items-center gap-2 text-xs font-bold text-[#1C1B19]">
          <span class="w-2 h-2 rounded-full bg-[#14834C]"></span>
          <span>Live Ingest</span>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="ingest-loopster-btn" type="button" class="btn-paper inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#5B4FE9] cursor-pointer">
            <img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5 rounded-[2px]" />
            <span>+2 Agencies</span>
          </button>
          <a href="/api/outbound-export" class="btn-ink px-3 py-1.5 text-xs font-semibold">
            Export JSON
          </a>
        </div>
      </div>
      <div id="ingest-status" class="hidden p-3 rounded-xl bg-[#161514] text-emerald-300 text-xs font-mono"></div>

      <!-- Outbound Queue + Telemetry -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 reveal reveal-delay-3">
        <div class="xl:col-span-8 window-elevated overflow-hidden">
          <div class="bg-[#FAF9F6] border-b border-black/[0.07] px-5 py-3 flex items-center justify-between gap-2">
            <h2 class="text-sm font-bold text-[#1C1B19]">Outbound Queue (${opts.startups.length})</h2>
            ${
              opts.masterShareUrl
                ? `<a href="${escapeHtml(opts.masterShareUrl)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B4FE9] hover:underline">
                    <img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5 rounded-[2px]" />
                    <span>Master Table ↗</span>
                  </a>`
                : ''
            }
          </div>
          <div class="overflow-x-auto">
            <table class="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr class="border-b border-black/[0.07] bg-[#F9F8F3] text-[11px] font-bold uppercase tracking-wider text-[#7A766E]">
                  <th class="py-2.5 px-4">Company</th>
                  <th class="py-2.5 px-4">Contact</th>
                  <th class="py-2.5 px-4">Draft</th>
                  <th class="py-2.5 px-4">Status</th>
                  <th class="py-2.5 px-4">Open</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-black/[0.06]">
                ${stagedRowsHtml || '<tr><td colspan="5" class="py-8 text-center text-xs text-[#7A766E]">No startups yet.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="xl:col-span-4 card-paper p-5 space-y-3">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-black/[0.07]">
            <h2 class="text-sm font-bold text-[#1C1B19]">Telemetry</h2>
            <span class="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#14834C]">
              <span class="h-2 w-2 rounded-full bg-[#14834C] animate-pulse"></span>
              live 4s
            </span>
          </div>
          <div id="telemetry-list" class="max-h-[480px] overflow-y-auto">
            ${eventsHtml || '<div class="text-xs text-[#7A766E] py-4">Waiting for events...</div>'}
          </div>
        </div>
      </div>
    </section>

    <script>
      (function () {
        const EVENT_MAP = {
          page_view: { label: 'View', cls: 'bg-[#E8F7EE] border-[#BBE7CE] text-[#14834C]' },
          open_loopster_table: { label: 'Table', cls: 'bg-[#F1EFFF] border-[#DCD7FE] text-[#5B4FE9]' },
          copy_outreach: { label: 'Copy', cls: 'bg-[#FEF3C7] border-[#FDE68A] text-[#B45309]' },
          export_csv: { label: 'CSV', cls: 'bg-[#E0F2FE] border-[#BAE6FD] text-[#0369A1]' },
          compile_completed: { label: 'Compiled', cls: 'bg-[#FFF1EC] border-[#F8C9BA] text-[#D9380A]' },
        };

        async function loadWallet() {
          try {
            const res = await fetch('/api/wallet');
            const w = await res.json();
            const avail = w && w.balance ? w.balance.availableUsd : null;
            const jobsLeft = w && w.jobs ? w.jobs.apiLeftToday : null;
            document.getElementById('kpi-wallet').textContent = avail !== null ? '$' + Number(avail).toFixed(2) : 'Live';
            document.getElementById('kpi-jobs').textContent = jobsLeft !== null ? jobsLeft + ' left' : 'MCP';
          } catch {
            document.getElementById('kpi-wallet').textContent = 'Live';
          }
        }

        async function refreshTelemetry() {
          try {
            const res = await fetch('/api/telemetry');
            const data = await res.json();
            const events = data.events || [];
            const eng = events.filter(function (e) {
              return ['page_view', 'open_loopster_table', 'copy_outreach', 'export_csv'].indexOf(e.event_type) !== -1;
            }).length;
            const kpiHits = document.getElementById('kpi-hits');
            if (kpiHits && typeof data.engagementTotal === 'number') {
              kpiHits.textContent = String(data.engagementTotal);
            } else if (kpiHits) {
              kpiHits.textContent = String(eng);
            }
            const list = document.getElementById('telemetry-list');
            if (list && events.length > 0) {
              const esc = function (s) {
                return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
              };
              list.innerHTML = events.slice(0, 18).map(function (ev) {
                const b = EVENT_MAP[ev.event_type] || { label: ev.event_type, cls: 'bg-[#F3F1EA] border-black/10 text-[#57544E]' };
                return '<div class="flex items-center justify-between gap-2.5 py-2 border-b border-black/[0.06] text-xs">' +
                  '<div class="flex items-center gap-2 min-w-0">' +
                  '<span class="px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold border ' + b.cls + '">' + esc(b.label) + '</span>' +
                  '<span class="font-mono text-[#1C1B19] truncate">' + esc(ev.slug || 'system') + '</span>' +
                  '</div>' +
                  '<span class="font-mono text-[11px] text-[#7A766E] shrink-0">' + esc(String(ev.created_at || '').slice(11, 19)) + '</span>' +
                  '</div>';
              }).join('');
            }
          } catch {}
        }

        async function triggerIngest(endpoint, label) {
          const status = document.getElementById('ingest-status');
          status.classList.remove('hidden');
          status.textContent = 'Running live ingestion (' + label + ')...';
          try {
            const res = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ limit: 2 }),
            });
            const data = await res.json();
            status.textContent = 'Done (' + label + '): compiled ' + (data.compiledCount || 0) + ' agencies. Reloading...';
            setTimeout(function () { location.reload(); }, 900);
          } catch (err) {
            status.textContent = 'Ingest failed: ' + err;
          }
        }

        const lb = document.getElementById('ingest-loopster-btn');
        if (lb) lb.addEventListener('click', function () { triggerIngest('/api/ingest/loopster', 'Loopster DB'); });

        const yb = document.getElementById('ingest-yc-btn');
        if (yb) yb.addEventListener('click', function () { triggerIngest('/api/ingest/yc', 'YC B2B'); });

        loadWallet();
        setInterval(refreshTelemetry, 4000);
      })();
    </script>
  `;

  return renderLayout({
    title: 'Mission Control — Loopster Autopilot',
    activeNav: 'control',
    masterShareUrl: opts.masterShareUrl,
    body,
  });
}
