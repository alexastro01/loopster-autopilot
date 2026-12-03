import type { StartupRecord } from '../types';
import { escapeHtml, renderLayout } from './layout';
import { LOGOS } from './logos';

export function renderUseCasesPage(opts: {
  startups: StartupRecord[];
  masterShareUrl?: string;
}): string {
  const bySlug = new Map<string, StartupRecord>();
  for (const s of opts.startups) {
    bySlug.set(s.slug, s);
  }

  const r3ach = bySlug.get('r3ach-com') || opts.startups[0];
  const refine = bySlug.get('refinelabs-com') || opts.startups[1];
  const directive = bySlug.get('directiveconsulting-com') || opts.startups[2];

  const countLabel = (s: StartupRecord | undefined, fallback = 5) =>
    s && typeof s.buyer_count === 'number' && s.buyer_count > 0 ? s.buyer_count : fallback;

  const scenarios = [
    {
      id: 'agency_hunt',
      pill: '1. Agency Offer Post',
      company: r3ach?.name || 'R3ACH',
      domain: r3ach?.domain || 'r3ach.com',
      slug: r3ach?.slug || 'r3ach-com',
      authorName: r3ach?.founder_name || 'Thomas Glasgow',
      authorHandle: '@r3ach_xyz',
      authorInitials: 'TG',
      authorPhoto: r3ach?.founder_photo_url || '',
      companyLogo:
        r3ach?.logo_url || 'https://www.google.com/s2/favicons?domain=r3ach.com&sz=128',
      time: '18m',
      triggerTag: 'X Trigger: "Q1 creator campaign slots for Web3/AI teams"',
      tweetText:
        'Coming off creator campaigns for Phantom Perps, Bubblemaps, and SUI Basecamp.\n\nWe have 2 slots open for Seed/Series A Crypto & AI teams gearing up for a Q1 launch. Reply or DM if you want our playbook.',
      likes: '219',
      reposts: '41',
      replies: '19',
      views: '26.8K',
      botTime: '17m • Compiled in 14s',
      botReplyText: `Instead of waiting on inbound replies, we ran r3ach.com through Loopster + gpt-6-luna and compiled ${countLabel(r3ach)} funded Seed/Series A Web3 & AI decision-makers (with LinkedIn, X, email & proof links):`,
      botDmText: `Hey ${r3ach?.founder_name?.split(' ')[0] || 'Thomas'}, saw R3ACH opening Q1 slots. Based on your Bubblemaps and Phantom Perps case studies, we pulled ${countLabel(r3ach)} funded Web3 & AI Growth Leads on Loopster with LinkedIn, X, and work emails:`,
      liHeadline: 'Co-Founder at R3ACH | Web3 & AI Creator Marketing',
      liTriggerTag: 'LinkedIn Post Trigger: "opening Q1 slots for Web3 & AI launches"',
      liPostText:
        'After shipping creator launches for Bubblemaps, Phantom Perps, and SUI Basecamp, R3ACH has capacity for 2 more Seed or Series A crypto & AI teams preparing a Q1 announcement.\n\nDrop a comment if you are shipping soon or want to see how we pair founders with top tech creators.',
      liReactions: '263',
      liComments: '31',
      liReposts: '24',
      liCommentText: `Great case studies at R3ACH. We crawled r3ach.com and compiled ${countLabel(r3ach)} funded Web3, crypto & AI startups with their CMOs and Growth Heads (LinkedIn, X, email & signal proofs attached):`,
      liDmText: `Hi ${r3ach?.founder_name?.split(' ')[0] || 'Thomas'}, saw your post on R3ACH opening Q1 slots. Instead of pitching a tool, we built ${countLabel(r3ach)} funded Web3 & AI buyer rows with LinkedIn, X, and verified work emails on Loopster:`,
      cardTitle: `${countLabel(r3ach)} Signal-Verified Buyers for ${r3ach?.name || 'R3ACH'}`,
      cardMeta: 'Signals: Funded 2022+ • Seed to Series A • LinkedIn + X + Email',
      pipelinePath: `/pipeline/${r3ach?.slug || 'r3ach-com'}`,
      profilePath: `/company/${r3ach?.slug || 'r3ach-com'}`,
      tableUrl: r3ach?.loopster_share_url || opts.masterShareUrl || 'https://app.loopster.ai',
    },
    {
      id: 'demand_gen',
      pill: '2. Demand-Gen Retainer',
      company: refine?.name || 'Refine Labs',
      domain: refine?.domain || 'refinelabs.com',
      slug: refine?.slug || 'refinelabs-com',
      authorName: refine?.founder_name || 'Megan Bowen',
      authorHandle: '@refinelabs',
      authorInitials: 'MB',
      authorPhoto: refine?.founder_photo_url || '',
      companyLogo:
        refine?.logo_url || 'https://www.google.com/s2/favicons?domain=refinelabs.com&sz=128',
      time: '42m',
      triggerTag: 'X Trigger: "SaaS demand-gen teardown / Q1 pipeline audits"',
      tweetText:
        'B2B SaaS teams scaling from $5M to $50M ARR are ditching gated ebooks and shifting budget into high-intent dark social & demand capture.\n\nComment "DEMAND" if you want us to audit your funnel.',
      likes: '318',
      reposts: '47',
      replies: '52',
      views: '34.1K',
      botTime: '41m • Compiled in 15s',
      botReplyText: `Ran ${refine?.domain || 'refinelabs.com'} through Loopster Autopilot and pulled ${countLabel(refine)} mid-market SaaS VPs of Marketing currently hiring Demand Gen & Growth roles (with LinkedIn, X, and email):`,
      botDmText: `Hey ${refine?.founder_name?.split(' ')[0] || 'Megan'}, loved the dark-social teardown. Compiled ${countLabel(refine)} SaaS Marketing Leaders actively expanding demand teams on Loopster so your team can open with a live pipeline:`,
      liHeadline: 'CEO at Refine Labs | B2B SaaS Demand Generation',
      liTriggerTag: 'LinkedIn Post Trigger: "B2B SaaS shifting budget into demand capture"',
      liPostText:
        'Mid-market B2B SaaS teams are finally retiring low-intent MQL playbooks and investing in measurable demand creation.\n\nWe opened 3 Q1 retainer audits for SaaS CMOs hiring their next wave of growth leaders. Comment below if you want the breakdown.',
      liReactions: '412',
      liComments: '64',
      liReposts: '29',
      liCommentText: `Spot on. We analyzed ${refine?.domain || 'refinelabs.com'} on Loopster MCP and pulled ${countLabel(refine)} SaaS CMOs & VPs of Marketing whose teams are hiring Demand Gen right now (LinkedIn, X & work emails included):`,
      liDmText: `Hi ${refine?.founder_name?.split(' ')[0] || 'Megan'}, saw your LinkedIn post on SaaS demand capture. Compiled ${countLabel(refine)} active SaaS Marketing Leaders hiring Demand roles right now into a free Loopster table:`,
      cardTitle: `${countLabel(refine)} SaaS Demand Buyers for ${refine?.name || 'Refine Labs'}`,
      cardMeta: 'Signals: Hiring Demand Gen • SaaS 51–500 emp • LinkedIn + X + Email',
      pipelinePath: `/pipeline/${refine?.slug || 'refinelabs-com'}`,
      profilePath: `/company/${refine?.slug || 'refinelabs-com'}`,
      tableUrl: refine?.loopster_share_url || opts.masterShareUrl || 'https://app.loopster.ai',
    },
    {
      id: 'agency_credits',
      pill: '3. Agency Credit Burn',
      company: directive?.name || 'Directive',
      domain: directive?.domain || 'directiveconsulting.com',
      slug: directive?.slug || 'directiveconsulting-com',
      authorName: directive?.founder_name || 'Garrett Mehrguth',
      authorHandle: '@directive_gtm',
      authorInitials: 'GM',
      authorPhoto: directive?.founder_photo_url || '',
      companyLogo:
        directive?.logo_url || 'https://www.google.com/s2/favicons?domain=directiveconsulting.com&sz=128',
      time: '1h',
      triggerTag: 'X Trigger: "per-credit enrichment eating into agency margins"',
      tweetText:
        'Running outbound across 12 SaaS client accounts on credit-metered data tools pushed our monthly enrichment bill past ~$815/mo for 10k leads.\n\nWhich flat-rate MCP stack lets agencies scale without per-credit tax?',
      likes: '389',
      reposts: '59',
      replies: '74',
      views: '43.6K',
      botTime: '59m • Compiled in 13s',
      botReplyText: `Built an agency benchmark on Loopster MCP: $179/mo base (~$209/mo at 10k leads/mo incl. optional email waterfall) vs ~$600-$815/mo illustrative credit-metered tools. Here are ${countLabel(directive)} live buyers pre-built:`,
      botDmText: `Saw your post on agency enrichment margins. Loopster gives you 750M People DB + 75M Companies DB + MCP for $179/mo base (~$209/mo at 10k leads/mo). Built a ${countLabel(directive)}-buyer sample table so you can inspect the output:`,
      liHeadline: 'Agency Founder | B2B Tech Customer Generation',
      liTriggerTag: 'LinkedIn Post Trigger: "per-credit enrichment squeezing agency margins"',
      liPostText:
        'Honest agency ops question: once you run outbound signals across 10+ client retainers, per-credit data pricing can easily hit ~$600 to $815/mo.\n\nWhat flat-rate data + MCP workflows are GTM agencies moving to this quarter?',
      liReactions: '496',
      liComments: '88',
      liReposts: '37',
      liCommentText: `Loopster was built for multi-client agencies: $179/mo base (~$209/mo at 10k leads/mo) vs ~$600-$815/mo illustrative credit-metered stacks. Compiled a ${countLabel(directive)}-buyer agency pipeline in 14s so you can test the quality:`,
      liDmText: `Hey ${directive?.founder_name?.split(' ')[0] || 'there'}, your post on agency data margins hit home. Built a live ${countLabel(directive)}-buyer sample on Loopster ($179/mo base vs ~$815/mo illustrative credit tools) with LinkedIn, X, and verified work emails:`,
      cardTitle: `${countLabel(directive)} Agency Buyers • Flat-Rate Benchmark`,
      cardMeta: 'Economics: $179/mo base (~$209/mo @ 10k) vs ~$815/mo Credit Stack',
      pipelinePath: `/pipeline/${directive?.slug || 'directiveconsulting-com'}`,
      profilePath: `/company/${directive?.slug || 'directiveconsulting-com'}`,
      tableUrl: directive?.loopster_share_url || opts.masterShareUrl || 'https://app.loopster.ai',
    },
  ];

  const scenariosJson = JSON.stringify(scenarios).replace(/</g, '\\u003c');

  const body = `
    <style>
      @keyframes botTypingDot {
        0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
        40% { transform: scale(1); opacity: 1; }
      }
      @keyframes popIn {
        from { opacity: 0; transform: translateY(8px) scale(0.99); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .typing-dot-1 { animation: botTypingDot 1.2s infinite ease-in-out; }
      .typing-dot-2 { animation: botTypingDot 1.2s 0.2s infinite ease-in-out; }
      .typing-dot-3 { animation: botTypingDot 1.2s 0.4s infinite ease-in-out; }
      .bot-pop { animation: popIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .x-shell-light {
        background: #FFFFFF;
        color: #0F1419;
        border-color: rgba(15, 20, 25, 0.12);
      }
      .x-shell-dark {
        background: #000000;
        color: #E7E9EA;
        border-color: rgba(255, 255, 255, 0.16);
      }
      .li-shell-light {
        background: #FFFFFF;
        color: #191919;
        border-color: rgba(0, 0, 0, 0.12);
      }
      .li-shell-dark {
        background: #1B1F23;
        color: #F3F2EF;
        border-color: rgba(255, 255, 255, 0.14);
      }
      .x-muted-light { color: #536471; }
      .x-muted-dark { color: #71767B; }
      .x-card-light { background: #F7F9F9; border-color: #CFD9DE; }
      .x-card-dark { background: #16181C; border-color: #2F3336; }
      .li-bubble-light { background: #F2F2F2; }
      .li-bubble-dark { background: #283037; }
    </style>

    <section class="space-y-6">
      <!-- Clean Header + Channel & Delivery Controls -->
      <div class="reveal flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div class="space-y-1">
          <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E84516]">
            <img src="${LOGOS.loopster}" alt="Loopster" class="w-4 h-4 rounded-sm" />
            <span>Agency Signal Outreach Examples</span>
          </div>
          <h1 class="text-2xl sm:text-[34px] leading-[1.1] font-extrabold text-[#1C1B19]">
            Social Signal Playbooks for Agencies
          </h1>
          <p class="text-[14px] text-[#57544E]">
            Turn agency posts on LinkedIn &amp; X into instant comments, replies, and value-first DMs with 5 verified buyers attached.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Platform Switcher: LinkedIn default first -->
          <div class="inline-flex p-1 rounded-xl bg-[#EDECE7] border border-black/[0.08] text-xs font-semibold">
            <button id="channel-li-btn" type="button" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#0A66C2] shadow-sm cursor-pointer">
              <img src="${LOGOS.linkedin}" alt="LinkedIn" class="w-3.5 h-3.5 rounded-[2px]" />
              <span>LinkedIn</span>
            </button>
            <button id="channel-x-btn" type="button" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[#57544E] cursor-pointer">
              <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              <span>X</span>
            </button>
          </div>

          <!-- Delivery Mode Toggle -->
          <div class="inline-flex p-1 rounded-xl bg-[#EDECE7] border border-black/[0.08] text-xs font-semibold">
            <button id="mode-reply-btn" type="button" class="px-3 py-1.5 rounded-lg bg-white text-[#1C1B19] shadow-sm cursor-pointer">Post Comment</button>
            <button id="mode-dm-btn" type="button" class="px-3 py-1.5 rounded-lg text-[#57544E] cursor-pointer">LinkedIn DM</button>
          </div>

          <!-- Theme Toggle -->
          <div class="inline-flex p-1 rounded-xl bg-[#EDECE7] border border-black/[0.08] text-xs font-semibold">
            <button id="theme-light-btn" type="button" class="px-2.5 py-1.5 rounded-lg bg-white text-[#1C1B19] shadow-sm cursor-pointer">Light</button>
            <button id="theme-dark-btn" type="button" class="px-2.5 py-1.5 rounded-lg text-[#57544E] cursor-pointer">Dark</button>
          </div>

          <button id="replay-btn" type="button" class="btn-vermilion px-3.5 py-2 text-xs font-semibold cursor-pointer">
            ▶ Replay
          </button>
        </div>
      </div>

      <!-- Scenario Selector Tabs -->
      <div class="flex flex-wrap gap-2 reveal reveal-delay-1">
        ${scenarios
          .map(
            (sc, i) => `
          <button
            type="button"
            data-scenario="${escapeHtml(sc.id)}"
            class="scenario-tab inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              i === 0
                ? 'bg-[#1C1B19] text-white border-[#1C1B19] shadow-sm'
                : 'bg-white text-[#57544E] border-black/10 hover:text-[#1C1B19]'
            }"
          >
            <img src="${escapeHtml(sc.companyLogo)}" alt="" class="w-4 h-4 rounded-sm bg-white" />
            <span>${escapeHtml(sc.pill)}</span>
          </button>`
          )
          .join('')}
      </div>

      <!-- Main Authentic Social Stage -->
      <div class="max-w-2xl mx-auto reveal reveal-delay-2">
        <!-- Trigger Banner -->
        <div class="mb-3 flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#F1EFFF] border border-[#DCD7FE] text-xs">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full bg-[#5B4FE9] animate-pulse shrink-0"></span>
            <span id="social-trigger-tag" class="font-mono font-semibold text-[#5B4FE9] truncate"></span>
          </div>
          <span id="social-stage-pill" class="font-mono text-[11px] text-[#57544E] shrink-0">LinkedIn Cold Outreach</span>
        </div>

        <!-- 1. X Thread Container (Public Reply Mode) -->
        <div id="x-reply-container" class="hidden social-shell x-shell-light rounded-2xl border shadow-[0_24px_48px_-24px_rgba(0,0,0,0.28)] overflow-hidden transition-colors duration-200">
          <div class="px-4 py-3 border-b border-inherit flex items-center justify-between">
            <span class="text-sm font-bold">Post</span>
            <svg class="w-4 h-4 fill-current opacity-80" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
          </div>

          <div class="p-4 sm:p-5 space-y-1">
            <div class="flex gap-3">
              <div class="flex flex-col items-center shrink-0">
                <div class="w-10 h-10 rounded-full overflow-hidden bg-[#1D9BF0] text-white font-bold text-xs flex items-center justify-center relative">
                  <span data-bind="initials">TG</span>
                  <img data-bind-avatar src="" alt="" referrerpolicy="no-referrer" class="hidden absolute inset-0 w-full h-full object-cover" />
                </div>
                <div class="w-0.5 flex-1 my-1.5 bg-[#CFD9DE]/70 rounded-full min-h-[28px]"></div>
              </div>

              <div class="flex-1 min-w-0 pb-4">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span data-bind="authorName" class="font-bold text-[15px]"></span>
                  <svg class="w-4 h-4 fill-[#1D9BF0] shrink-0" viewBox="0 0 24 24"><path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z"/></svg>
                  <span data-bind="authorHandle" class="text-[14px] x-muted x-muted-light"></span>
                  <span class="x-muted x-muted-light">·</span>
                  <span data-bind="time" class="text-[14px] x-muted x-muted-light"></span>
                </div>

                <p id="tw-body" class="text-[15px] leading-[1.45] whitespace-pre-line mt-1.5"></p>

                <div class="flex items-center justify-between max-w-md mt-3 text-xs x-muted x-muted-light">
                  <span class="inline-flex items-center gap-1.5"><svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01z"/></svg><span id="tw-replies"></span></span>
                  <span class="inline-flex items-center gap-1.5"><svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"/></svg><span id="tw-reposts"></span></span>
                  <span class="inline-flex items-center gap-1.5"><svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91z"/></svg><span id="tw-likes"></span></span>
                  <span class="inline-flex items-center gap-1.5"><svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z"/></svg><span id="tw-views"></span></span>
                </div>
              </div>
            </div>

            <div class="bot-typing-row hidden flex items-center gap-3 py-2">
              <img src="${LOGOS.loopster}" alt="LoopsterBot" class="w-10 h-10 rounded-full border border-black/10 p-0.5 bg-white shrink-0" />
              <div class="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#F1EFFF] text-[#5B4FE9] text-xs font-mono font-semibold">
                <span>@LoopsterBot compiling 5 buyers via gpt-6-luna + Loopster MCP</span>
                <span class="inline-flex gap-1"><span class="w-1.5 h-1.5 rounded-full bg-[#5B4FE9] typing-dot-1"></span><span class="w-1.5 h-1.5 rounded-full bg-[#5B4FE9] typing-dot-2"></span><span class="w-1.5 h-1.5 rounded-full bg-[#5B4FE9] typing-dot-3"></span></span>
              </div>
            </div>

            <div class="bot-output-row bot-pop flex gap-3 pt-1">
              <img src="${LOGOS.loopster}" alt="LoopsterBot" class="w-10 h-10 rounded-full border border-black/10 bg-white p-0.5 shadow-sm shrink-0" />
              <div class="flex-1 min-w-0 space-y-2.5">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="font-bold text-[15px]">Loopster</span>
                    <svg class="w-4 h-4 fill-[#E2B719] shrink-0" viewBox="0 0 24 24"><path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z"/></svg>
                    <span class="text-[14px] x-muted x-muted-light">@loopster_ai</span>
                  </div>
                  <span id="bot-time" class="text-xs x-muted x-muted-light"></span>
                </div>

                <p id="bot-reply-text" class="text-[15px] leading-[1.45]"></p>

                <div class="social-preview-card x-card-light rounded-2xl border overflow-hidden">
                  <div class="p-3.5 flex items-center gap-3 border-b border-inherit">
                    <img data-bind-logo src="" alt="" class="w-10 h-10 rounded-xl bg-white border border-black/10 p-1 object-contain shrink-0" />
                    <div class="min-w-0 flex-1">
                      <div class="text-[11px] font-mono x-muted x-muted-light truncate">loopster-autopilot.dappcodinglab.workers.dev</div>
                      <div data-bind="cardTitle" class="text-sm font-bold truncate"></div>
                      <div data-bind="cardMeta" class="text-xs x-muted x-muted-light truncate"></div>
                    </div>
                  </div>
                  <div class="px-3.5 py-2.5 flex flex-wrap items-center gap-2">
                    <a data-link-table href="#" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-xs font-bold transition-colors">
                      <img src="${LOGOS.loopster}" alt="" class="w-3.5 h-3.5 rounded-sm bg-white p-0.5" />
                      <span>Open Loopster Table ↗</span>
                    </a>
                    <a data-link-pipeline href="#" class="px-3 py-1.5 rounded-full bg-white text-[#0F1419] border border-black/15 hover:bg-[#F3F1EA] text-xs font-semibold transition-colors">Pipeline →</a>
                    <a data-link-profile href="#" class="px-3 py-1.5 rounded-full bg-white text-[#5B4FE9] border border-[#5B4FE9]/25 hover:bg-[#F1EFFF] text-xs font-semibold transition-colors">Company Profile</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. X Direct Message Drawer View -->
        <div id="x-dm-container" class="hidden social-shell x-shell-light rounded-2xl border shadow-[0_24px_48px_-24px_rgba(0,0,0,0.28)] overflow-hidden transition-colors duration-200">
          <div class="px-4 py-3 border-b border-inherit flex items-center justify-between">
            <div class="flex items-center gap-3">
              <img src="${LOGOS.loopster}" alt="Loopster" class="w-9 h-9 rounded-full border border-black/10 bg-white p-0.5" />
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="font-bold text-sm">Loopster</span>
                  <svg class="w-3.5 h-3.5 fill-[#E2B719]" viewBox="0 0 24 24"><path d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34zm-11.71 4.2L6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36-6.2 6.77z"/></svg>
                </div>
                <div class="text-[11px] x-muted x-muted-light">@loopster_ai • Outbound X DM</div>
              </div>
            </div>
            <span id="x-dm-recipient" class="px-2.5 py-1 rounded-full bg-[#F1EFFF] text-[#5B4FE9] text-[11px] font-mono font-semibold"></span>
          </div>

          <div class="p-4 sm:p-5 space-y-4">
            <div class="flex justify-start">
              <div class="social-preview-card x-card-light border rounded-2xl rounded-bl-sm px-4 py-3 max-w-md space-y-1">
                <div class="text-[11px] font-mono x-muted x-muted-light">Matched signal from X post:</div>
                <div id="x-dm-quote" class="text-xs leading-relaxed"></div>
              </div>
            </div>

            <div class="bot-typing-row hidden flex justify-end">
              <div class="px-4 py-2.5 rounded-2xl bg-[#1D9BF0]/15 text-[#1D9BF0] text-xs font-mono font-semibold inline-flex items-center gap-2">
                <span>Generating 5-buyer table &amp; X DM</span>
                <span class="inline-flex gap-1"><span class="w-1.5 h-1.5 rounded-full bg-[#1D9BF0] typing-dot-1"></span><span class="w-1.5 h-1.5 rounded-full bg-[#1D9BF0] typing-dot-2"></span><span class="w-1.5 h-1.5 rounded-full bg-[#1D9BF0] typing-dot-3"></span></span>
              </div>
            </div>

            <div class="bot-output-row bot-pop flex flex-col items-end space-y-2">
              <div class="bg-[#1D9BF0] text-white rounded-2xl rounded-br-sm px-4 py-3 max-w-lg text-[14px] leading-relaxed shadow-sm">
                <p id="x-dm-body"></p>
              </div>
              <div class="social-preview-card x-card-light rounded-2xl border max-w-lg w-full overflow-hidden">
                <div class="p-3 flex items-center gap-3 border-b border-inherit">
                  <img data-bind-logo src="" alt="" class="w-9 h-9 rounded-lg bg-white border border-black/10 p-1 object-contain shrink-0" />
                  <div class="min-w-0 flex-1">
                    <div data-bind="cardTitle" class="text-xs font-bold truncate"></div>
                    <div data-bind="cardMeta" class="text-[11px] x-muted x-muted-light truncate"></div>
                  </div>
                </div>
                <div class="px-3 py-2 flex flex-wrap gap-2">
                  <a data-link-table href="#" target="_blank" rel="noopener" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1D9BF0] text-white text-[11px] font-bold">
                    <img src="${LOGOS.loopster}" alt="" class="w-3 h-3 rounded-sm bg-white p-0.5" />
                    <span>Loopster Table ↗</span>
                  </a>
                  <a data-link-pipeline href="#" class="px-2.5 py-1 rounded-full bg-white text-[#0F1419] border border-black/15 text-[11px] font-semibold">Pipeline →</a>
                  <a data-link-profile href="#" class="px-2.5 py-1 rounded-full bg-white text-[#5B4FE9] border border-[#5B4FE9]/25 text-[11px] font-semibold">Company Profile</a>
                </div>
              </div>
            </div>
          </div>

          <div class="px-4 py-2.5 border-t border-inherit flex items-center justify-between gap-2 text-xs x-muted x-muted-light">
            <span class="px-3 py-1.5 rounded-full border border-inherit flex-1">Start a new message</span>
            <span class="w-7 h-7 rounded-full bg-[#1D9BF0]/15 text-[#1D9BF0] flex items-center justify-center font-bold">➤</span>
          </div>
        </div>

        <!-- 3. LinkedIn Feed Post + Comment Outreach Container (DEFAULT VISIBLE) -->
        <div id="li-comment-container" class="social-shell li-shell-light rounded-2xl border shadow-[0_24px_48px_-24px_rgba(0,0,0,0.28)] overflow-hidden transition-colors duration-200">
          <!-- LinkedIn Header Bar -->
          <div class="px-4 py-2.5 border-b border-inherit flex items-center justify-between">
            <div class="flex items-center gap-2">
              <img src="${LOGOS.linkedin}" alt="LinkedIn" class="w-4 h-4 rounded-[3px]" />
              <span class="text-xs font-bold tracking-tight">LinkedIn Signal Feed</span>
            </div>
            <span class="text-[11px] font-semibold text-[#0A66C2]">+ Follow</span>
          </div>

          <!-- Post Author -->
          <div class="p-4 sm:p-5 space-y-3">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-12 h-12 rounded-full overflow-hidden bg-[#0A66C2] text-white font-bold text-sm flex items-center justify-center relative shrink-0">
                  <span data-bind="initials">TG</span>
                  <img data-bind-avatar src="" alt="" referrerpolicy="no-referrer" class="hidden absolute inset-0 w-full h-full object-cover" />
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span data-bind="authorName" class="font-bold text-[15px]"></span>
                    <span class="text-xs x-muted x-muted-light">• 1st</span>
                  </div>
                  <div id="li-headline" class="text-xs x-muted x-muted-light truncate"></div>
                  <div class="text-[11px] x-muted x-muted-light mt-0.5"><span data-bind="time"></span> • 🌐</div>
                </div>
              </div>
            </div>

            <!-- LinkedIn Post Body -->
            <p id="li-post-body" class="text-[14px] leading-[1.55] whitespace-pre-line"></p>

            <!-- Reactions Summary -->
            <div class="flex items-center justify-between text-xs x-muted x-muted-light pt-1 pb-2 border-b border-inherit">
              <div class="flex items-center gap-1.5">
                <span class="inline-flex -space-x-1">
                  <span class="w-4 h-4 rounded-full bg-[#0A66C2] text-white text-[9px] flex items-center justify-center">👍</span>
                  <span class="w-4 h-4 rounded-full bg-[#14834C] text-white text-[9px] flex items-center justify-center">👏</span>
                  <span class="w-4 h-4 rounded-full bg-[#E84516] text-white text-[9px] flex items-center justify-center">❤️</span>
                </span>
                <span id="li-reactions"></span>
              </div>
              <div class="flex items-center gap-2">
                <span><span id="li-comments"></span> comments</span>
                <span>•</span>
                <span><span id="li-reposts"></span> reposts</span>
              </div>
            </div>

            <!-- LinkedIn 4-Action Bar -->
            <div class="grid grid-cols-4 text-center text-xs font-semibold x-muted x-muted-light py-1 border-b border-inherit">
              <span class="py-1.5">👍 Like</span>
              <span class="py-1.5 text-[#0A66C2]">💬 Comment</span>
              <span class="py-1.5">↻ Repost</span>
              <span class="py-1.5">➤ Send</span>
            </div>

            <!-- Bot Comment Typing -->
            <div class="bot-typing-row hidden flex items-center gap-2.5 py-2">
              <img src="${LOGOS.loopster}" alt="Loopster" class="w-8 h-8 rounded-full border border-black/10 p-0.5 bg-white shrink-0" />
              <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0A66C2]/10 text-[#0A66C2] text-xs font-mono font-semibold">
                <span>Loopster compiling 5 buyers &amp; drafting LinkedIn comment</span>
                <span class="inline-flex gap-1"><span class="w-1.5 h-1.5 rounded-full bg-[#0A66C2] typing-dot-1"></span><span class="w-1.5 h-1.5 rounded-full bg-[#0A66C2] typing-dot-2"></span><span class="w-1.5 h-1.5 rounded-full bg-[#0A66C2] typing-dot-3"></span></span>
              </div>
            </div>

            <!-- Automated Loopster LinkedIn Comment Bubble -->
            <div class="bot-output-row bot-pop flex items-start gap-2.5 pt-2">
              <img src="${LOGOS.loopster}" alt="Loopster" class="w-9 h-9 rounded-full border border-black/10 bg-white p-0.5 shrink-0" />
              <div class="flex-1 min-w-0 space-y-2">
                <div class="li-comment-bubble li-bubble-light rounded-2xl rounded-tl-sm px-4 py-3 space-y-2">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <span class="font-bold text-[13px]">Loopster</span>
                      <span class="ml-1.5 px-2 py-0.5 rounded-full bg-[#E8F7EE] text-[#14834C] text-[10px] font-bold">Auto Comment • 14s</span>
                    </div>
                    <span class="text-[11px] x-muted x-muted-light">1m</span>
                  </div>
                  <p id="li-comment-text" class="text-[13px] leading-relaxed"></p>
                </div>

                <!-- Rich Embedded Pipeline Card -->
                <div class="social-preview-card x-card-light rounded-xl border overflow-hidden">
                  <div class="p-3 flex items-center gap-3 border-b border-inherit">
                    <img data-bind-logo src="" alt="" class="w-9 h-9 rounded-lg bg-white border border-black/10 p-1 object-contain shrink-0" />
                    <div class="min-w-0 flex-1">
                      <div data-bind="cardTitle" class="text-xs font-bold truncate"></div>
                      <div data-bind="cardMeta" class="text-[11px] x-muted x-muted-light truncate"></div>
                    </div>
                  </div>
                  <div class="px-3 py-2 flex flex-wrap gap-2">
                    <a data-link-table href="#" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0A66C2] hover:bg-[#004182] text-white text-[11px] font-bold transition-colors">
                      <img src="${LOGOS.loopster}" alt="" class="w-3 h-3 rounded-sm bg-white p-0.5" />
                      <span>Open Loopster Table ↗</span>
                    </a>
                    <a data-link-pipeline href="#" class="px-3 py-1 rounded-full bg-white text-[#191919] border border-black/15 text-[11px] font-semibold">Pipeline →</a>
                    <a data-link-profile href="#" class="px-3 py-1 rounded-full bg-white text-[#5B4FE9] border border-[#5B4FE9]/25 text-[11px] font-semibold">Company Profile</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 4. LinkedIn Messaging / Cold Outreach DM Container -->
        <div id="li-dm-container" class="hidden social-shell li-shell-light rounded-2xl border shadow-[0_24px_48px_-24px_rgba(0,0,0,0.28)] overflow-hidden transition-colors duration-200">
          <div class="h-1 bg-[#0A66C2]"></div>
          <div class="px-4 py-3 border-b border-inherit flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="relative w-10 h-10 shrink-0">
                <div class="w-10 h-10 rounded-full overflow-hidden bg-[#0A66C2] text-white font-bold text-xs flex items-center justify-center relative">
                  <span data-bind="initials">TG</span>
                  <img data-bind-avatar src="" alt="" referrerpolicy="no-referrer" class="hidden absolute inset-0 w-full h-full object-cover" />
                </div>
                <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#14834C] border-2 border-white"></span>
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span data-bind="authorName" class="font-bold text-sm truncate"></span>
                  <img src="${LOGOS.linkedin}" alt="LinkedIn" class="w-3.5 h-3.5 rounded-[2px]" />
                </div>
                <div id="li-dm-headline" class="text-[11px] x-muted x-muted-light truncate"></div>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-[#0A66C2]/10 text-[#0A66C2] text-[11px] font-semibold shrink-0">Cold Outreach DM</span>
          </div>

          <div class="p-4 sm:p-5 space-y-4">
            <div class="social-preview-card x-card-light border rounded-xl px-3.5 py-2.5 space-y-1">
              <div class="text-[10px] font-bold uppercase tracking-wider text-[#0A66C2]">Triggered by LinkedIn Post</div>
              <div id="li-dm-quote" class="text-xs leading-relaxed x-muted x-muted-light line-clamp-2"></div>
            </div>

            <div class="bot-typing-row hidden flex justify-end">
              <div class="px-4 py-2 rounded-xl bg-[#0A66C2]/10 text-[#0A66C2] text-xs font-mono font-semibold inline-flex items-center gap-2">
                <span>Drafting signal DM + 5-buyer table</span>
                <span class="inline-flex gap-1"><span class="w-1.5 h-1.5 rounded-full bg-[#0A66C2] typing-dot-1"></span><span class="w-1.5 h-1.5 rounded-full bg-[#0A66C2] typing-dot-2"></span><span class="w-1.5 h-1.5 rounded-full bg-[#0A66C2] typing-dot-3"></span></span>
              </div>
            </div>

            <div class="bot-output-row bot-pop flex items-start gap-3">
              <img src="${LOGOS.loopster}" alt="Loopster" class="w-9 h-9 rounded-full border border-black/10 bg-white p-0.5 shrink-0" />
              <div class="flex-1 min-w-0 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-xs">Loopster GTM Team</span>
                    <span class="px-1.5 py-0.5 rounded bg-[#E8F7EE] text-[#14834C] text-[10px] font-semibold">Value-First</span>
                  </div>
                  <span class="text-[11px] x-muted x-muted-light">Just now</span>
                </div>
                <div class="li-comment-bubble li-bubble-light rounded-xl px-4 py-3 text-[13.5px] leading-relaxed">
                  <p id="li-dm-body"></p>
                </div>

                <div class="social-preview-card x-card-light rounded-xl border overflow-hidden">
                  <div class="p-3 flex items-center gap-3 border-b border-inherit">
                    <img data-bind-logo src="" alt="" class="w-9 h-9 rounded-lg bg-white border border-black/10 p-1 object-contain shrink-0" />
                    <div class="min-w-0 flex-1">
                      <div data-bind="cardTitle" class="text-xs font-bold truncate"></div>
                      <div data-bind="cardMeta" class="text-[11px] x-muted x-muted-light truncate"></div>
                    </div>
                  </div>
                  <div class="px-3 py-2 flex flex-wrap gap-2">
                    <a data-link-table href="#" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0A66C2] hover:bg-[#004182] text-white text-[11px] font-bold">
                      <img src="${LOGOS.loopster}" alt="" class="w-3 h-3 rounded-sm bg-white p-0.5" />
                      <span>Open Loopster Table ↗</span>
                    </a>
                    <a data-link-pipeline href="#" class="px-3 py-1 rounded-full bg-white text-[#191919] border border-black/15 text-[11px] font-semibold">Pipeline →</a>
                    <a data-link-profile href="#" class="px-3 py-1 rounded-full bg-white text-[#5B4FE9] border border-[#5B4FE9]/25 text-[11px] font-semibold">Company Profile</a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="px-4 py-2.5 border-t border-inherit flex items-center justify-between gap-2 text-xs">
            <span class="px-3 py-1.5 rounded-lg border border-inherit flex-1 x-muted x-muted-light">Write a message...</span>
            <span class="px-3 py-1.5 rounded-full bg-[#0A66C2] text-white font-bold text-[11px]">Send</span>
          </div>
        </div>
      </div>

      <!-- Compact 3-Step Visual Flow + Loopster Signup CTA -->
      <div class="max-w-2xl mx-auto space-y-3 reveal reveal-delay-3">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="card-paper p-3.5 flex items-center gap-3">
            <div class="flex items-center gap-1 shrink-0">
              <span class="w-7 h-7 rounded-lg bg-[#F3F1EA] flex items-center justify-center">
                <img src="${LOGOS.linkedin}" alt="LinkedIn" class="w-4 h-4 rounded-[2px]" />
              </span>
              <span class="w-7 h-7 rounded-lg bg-[#F3F1EA] flex items-center justify-center">
                <svg class="w-3.5 h-3.5 fill-[#1C1B19]" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </span>
            </div>
            <div>
              <div class="text-xs font-bold text-[#1C1B19]">1. Agency Post</div>
              <div class="text-[11px] text-[#57544E]">Launch, slots, or margin pain</div>
            </div>
          </div>
          <div class="card-paper p-3.5 flex items-center gap-3">
            <span class="w-8 h-8 rounded-lg bg-[#F3F1EA] flex items-center justify-center shrink-0">
              <img src="${LOGOS.loopster}" alt="Loopster" class="w-4 h-4 rounded-sm" />
            </span>
            <div>
              <div class="text-xs font-bold text-[#1C1B19]">2. Loopster MCP</div>
              <div class="text-[11px] text-[#57544E]">5 buyers + LI/X/email in ~15s</div>
            </div>
          </div>
          <div class="card-paper p-3.5 flex items-center gap-3">
            <span class="w-8 h-8 rounded-lg bg-[#E8F7EE] flex items-center justify-center shrink-0">
              <img src="${LOGOS.mcp}" alt="Auto" class="w-4 h-4" />
            </span>
            <div>
              <div class="text-xs font-bold text-[#1C1B19]">3. Comment / DM</div>
              <div class="text-[11px] text-[#57544E]">Proof-led agency outreach</div>
            </div>
          </div>
        </div>

        <div class="card-paper p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="text-xs text-[#57544E]">
            <strong class="text-[#1C1B19]">Build this workflow for your agency:</strong> 750M People DB, 75M Companies DB, $179/mo base.
          </div>
          <a href="https://app.loopster.ai" target="_blank" rel="noopener" class="btn-vermilion px-4 py-2 text-xs font-semibold shrink-0">
            Sign up for Loopster ↗
          </a>
        </div>
      </div>
    </section>

    <script>
      (function () {
        const SCENARIOS = ${scenariosJson};
        let activeId = SCENARIOS[0].id;
        let channel = 'li'; // 'li' | 'x'
        let mode = 'reply'; // 'reply' | 'dm'
        let theme = 'light'; // 'light' | 'dark'

        const xReply = document.getElementById('x-reply-container');
        const xDm = document.getElementById('x-dm-container');
        const liComment = document.getElementById('li-comment-container');
        const liDm = document.getElementById('li-dm-container');

        function applyTheme() {
          [xReply, xDm].forEach(function (box) {
            if (!box) return;
            box.classList.remove('x-shell-light', 'x-shell-dark');
            box.classList.add(theme === 'dark' ? 'x-shell-dark' : 'x-shell-light');
          });
          [liComment, liDm].forEach(function (box) {
            if (!box) return;
            box.classList.remove('li-shell-light', 'li-shell-dark');
            box.classList.add(theme === 'dark' ? 'li-shell-dark' : 'li-shell-light');
          });
          document.querySelectorAll('.x-muted').forEach(function (el) {
            el.classList.remove('x-muted-light', 'x-muted-dark');
            el.classList.add(theme === 'dark' ? 'x-muted-dark' : 'x-muted-light');
          });
          document.querySelectorAll('.social-preview-card').forEach(function (el) {
            el.classList.remove('x-card-light', 'x-card-dark');
            el.classList.add(theme === 'dark' ? 'x-card-dark' : 'x-card-light');
          });
          document.querySelectorAll('.li-comment-bubble').forEach(function (el) {
            el.classList.remove('li-bubble-light', 'li-bubble-dark');
            el.classList.add(theme === 'dark' ? 'li-bubble-dark' : 'li-bubble-light');
          });
          const lb = document.getElementById('theme-light-btn');
          const db = document.getElementById('theme-dark-btn');
          lb.className = theme === 'light' ? 'px-2.5 py-1.5 rounded-lg bg-white text-[#1C1B19] shadow-sm cursor-pointer' : 'px-2.5 py-1.5 rounded-lg text-[#57544E] cursor-pointer';
          db.className = theme === 'dark' ? 'px-2.5 py-1.5 rounded-lg bg-[#1C1B19] text-white shadow-sm cursor-pointer' : 'px-2.5 py-1.5 rounded-lg text-[#57544E] cursor-pointer';
        }

        function applyView() {
          [xReply, xDm, liComment, liDm].forEach(function (b) { if (b) b.classList.add('hidden'); });
          if (channel === 'x' && mode === 'reply') xReply.classList.remove('hidden');
          else if (channel === 'x' && mode === 'dm') xDm.classList.remove('hidden');
          else if (channel === 'li' && mode === 'reply') liComment.classList.remove('hidden');
          else liDm.classList.remove('hidden');

          const xBtn = document.getElementById('channel-x-btn');
          const liBtn = document.getElementById('channel-li-btn');
          xBtn.className = channel === 'x'
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#1C1B19] shadow-sm cursor-pointer'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[#57544E] cursor-pointer';
          liBtn.className = channel === 'li'
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#0A66C2] shadow-sm cursor-pointer'
            : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[#57544E] cursor-pointer';

          const rb = document.getElementById('mode-reply-btn');
          const dmb = document.getElementById('mode-dm-btn');
          rb.textContent = channel === 'li' ? 'Post Comment' : 'Public Reply';
          dmb.textContent = channel === 'li' ? 'LinkedIn DM' : 'Direct Message';
          rb.className = mode === 'reply' ? 'px-3 py-1.5 rounded-lg bg-white text-[#1C1B19] shadow-sm cursor-pointer' : 'px-3 py-1.5 rounded-lg text-[#57544E] cursor-pointer';
          dmb.className = mode === 'dm' ? 'px-3 py-1.5 rounded-lg bg-white text-[#1C1B19] shadow-sm cursor-pointer' : 'px-3 py-1.5 rounded-lg text-[#57544E] cursor-pointer';

          document.getElementById('social-stage-pill').textContent =
            channel === 'li' ? 'LinkedIn Cold Outreach' : 'X Signal Flow';
        }

        function renderScenario(animateBot) {
          const sc = SCENARIOS.find(function (x) { return x.id === activeId; }) || SCENARIOS[0];
          document.getElementById('social-trigger-tag').textContent =
            channel === 'li' ? sc.liTriggerTag : sc.triggerTag;

          document.querySelectorAll('[data-bind="initials"]').forEach(function (el) { el.textContent = sc.authorInitials; });
          document.querySelectorAll('[data-bind="authorName"]').forEach(function (el) { el.textContent = sc.authorName; });
          document.querySelectorAll('[data-bind="authorHandle"]').forEach(function (el) { el.textContent = sc.authorHandle; });
          document.querySelectorAll('[data-bind="time"]').forEach(function (el) { el.textContent = sc.time; });
          document.querySelectorAll('[data-bind="cardTitle"]').forEach(function (el) { el.textContent = sc.cardTitle; });
          document.querySelectorAll('[data-bind="cardMeta"]').forEach(function (el) { el.textContent = sc.cardMeta; });

          document.querySelectorAll('[data-bind-avatar]').forEach(function (img) {
            if (sc.authorPhoto) {
              img.src = sc.authorPhoto;
              img.classList.remove('hidden');
            } else {
              img.classList.add('hidden');
            }
          });
          document.querySelectorAll('[data-bind-logo]').forEach(function (img) { img.src = sc.companyLogo; });
          document.querySelectorAll('[data-link-table]').forEach(function (a) { a.href = sc.tableUrl; });
          document.querySelectorAll('[data-link-pipeline]').forEach(function (a) { a.href = sc.pipelinePath; });
          document.querySelectorAll('[data-link-profile]').forEach(function (a) { a.href = sc.profilePath; });

          document.getElementById('tw-body').textContent = sc.tweetText;
          document.getElementById('tw-replies').textContent = sc.replies;
          document.getElementById('tw-reposts').textContent = sc.reposts;
          document.getElementById('tw-likes').textContent = sc.likes;
          document.getElementById('tw-views').textContent = sc.views;
          document.getElementById('bot-time').textContent = sc.botTime;
          document.getElementById('bot-reply-text').textContent = sc.botReplyText;
          document.getElementById('x-dm-recipient').textContent = 'To: ' + sc.authorHandle;
          document.getElementById('x-dm-quote').textContent = sc.tweetText;
          document.getElementById('x-dm-body').textContent = sc.botDmText;

          document.getElementById('li-headline').textContent = sc.liHeadline;
          document.getElementById('li-dm-headline').textContent = sc.liHeadline;
          document.getElementById('li-post-body').textContent = sc.liPostText;
          document.getElementById('li-reactions').textContent = sc.liReactions;
          document.getElementById('li-comments').textContent = sc.liComments;
          document.getElementById('li-reposts').textContent = sc.liReposts;
          document.getElementById('li-comment-text').textContent = sc.liCommentText;
          document.getElementById('li-dm-quote').textContent = sc.liPostText;
          document.getElementById('li-dm-body').textContent = sc.liDmText;

          document.querySelectorAll('.scenario-tab').forEach(function (tab) {
            const isAct = tab.getAttribute('data-scenario') === activeId;
            tab.className = isAct
              ? 'scenario-tab inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer bg-[#1C1B19] text-white border-[#1C1B19] shadow-sm'
              : 'scenario-tab inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer bg-white text-[#57544E] border-black/10 hover:text-[#1C1B19]';
          });

          if (animateBot) {
            document.querySelectorAll('.bot-typing-row').forEach(function (el) { el.classList.remove('hidden'); });
            document.querySelectorAll('.bot-output-row').forEach(function (el) { el.classList.add('hidden'); });
            setTimeout(function () {
              document.querySelectorAll('.bot-typing-row').forEach(function (el) { el.classList.add('hidden'); });
              document.querySelectorAll('.bot-output-row').forEach(function (el) { el.classList.remove('hidden'); });
            }, 900);
          } else {
            document.querySelectorAll('.bot-typing-row').forEach(function (el) { el.classList.add('hidden'); });
            document.querySelectorAll('.bot-output-row').forEach(function (el) { el.classList.remove('hidden'); });
          }
        }

        document.querySelectorAll('.scenario-tab').forEach(function (tab) {
          tab.addEventListener('click', function () {
            activeId = tab.getAttribute('data-scenario');
            renderScenario(true);
          });
        });

        document.getElementById('channel-x-btn').addEventListener('click', function () {
          channel = 'x';
          applyView();
          renderScenario(false);
        });
        document.getElementById('channel-li-btn').addEventListener('click', function () {
          channel = 'li';
          applyView();
          renderScenario(false);
        });
        document.getElementById('mode-reply-btn').addEventListener('click', function () {
          mode = 'reply';
          applyView();
        });
        document.getElementById('mode-dm-btn').addEventListener('click', function () {
          mode = 'dm';
          applyView();
        });
        document.getElementById('theme-light-btn').addEventListener('click', function () {
          theme = 'light';
          applyTheme();
        });
        document.getElementById('theme-dark-btn').addEventListener('click', function () {
          theme = 'dark';
          applyTheme();
        });
        document.getElementById('replay-btn').addEventListener('click', function () {
          renderScenario(true);
        });

        renderScenario(false);
        applyView();
        applyTheme();
      })();
    </script>
  `;

  return renderLayout({
    title: 'Agency Social Signal Use Cases — Loopster Autopilot',
    activeNav: 'use-cases',
    masterShareUrl: opts.masterShareUrl,
    body,
  });
}
