import { LOGOS } from './logos';

export function escapeHtml(input: unknown): string {
  const str = String(input ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderLayout(opts: {
  title: string;
  activeNav: 'playground' | 'thesis' | 'use-cases' | 'control' | 'microsite' | 'company' | 'architecture';
  masterShareUrl?: string;
  body: string;
}): string {
  const navLink = (href: string, label: string, active: boolean) =>
    `<a href="${href}" class="px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-all whitespace-nowrap ${
      active
        ? 'bg-white text-[#1C1B19] border border-black/10 shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
        : 'text-[#57544E] hover:text-[#1C1B19] hover:bg-white/60 border border-transparent'
    }">${label}</a>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(opts.title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    :root {
      --paper: #F9F8F3;
      --tile: #F3F1EA;
      --tile-strong: #EDECE7;
      --ink: #1C1B19;
      --ink-secondary: #57544E;
      --ink-muted: #7A766E;
      --vermilion: #E84516;
      --vermilion-hover: #C8350B;
      --indigo: #5B4FE9;
      --indigo-soft: #F1EFFF;
      --forest: #14834C;
      --forest-soft: #E8F7EE;
    }
    html { -webkit-text-size-adjust: 100%; }
    body {
      background-color: var(--paper);
      background-image: radial-gradient(rgba(28, 25, 20, 0.045) 0.75px, transparent 0.75px);
      background-size: 18px 18px;
      color: var(--ink);
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }
    code, pre, .font-mono {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    h1, h2, h3 {
      text-wrap: balance;
      letter-spacing: -0.025em;
    }
    .card-paper {
      background: #FFFFFF;
      border: 1px solid rgba(28, 25, 20, 0.09);
      border-radius: 14px;
      box-shadow:
        0 1px 1px rgba(0, 0, 0, 0.04),
        0 12px 24px -16px rgba(60, 50, 30, 0.28),
        0 2px 6px -2px rgba(60, 50, 30, 0.08);
    }
    .window-elevated {
      background: #FFFFFF;
      border: 1px solid rgba(28, 25, 20, 0.1);
      border-radius: 16px;
      box-shadow:
        0 1px 1px rgba(0, 0, 0, 0.05),
        0 28px 46px -24px rgba(60, 50, 30, 0.34),
        0 6px 14px -4px rgba(60, 50, 30, 0.1);
    }
    .tile-warm {
      background: var(--tile);
      border: 1px solid rgba(28, 25, 20, 0.07);
      border-radius: 10px;
    }
    .btn-vermilion {
      background: var(--vermilion);
      color: #FFFFFF;
      border: 1px solid rgba(0, 0, 0, 0.08);
      border-radius: 8px;
      box-shadow: 0 1px 2px rgba(232, 69, 22, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.2);
      transition: background-color 0.2s ease, transform 0.15s ease;
    }
    .btn-vermilion:hover { background: var(--vermilion-hover); }
    .btn-ink {
      background: var(--ink);
      color: #FFFFFF;
      border: 1px solid rgba(0, 0, 0, 0.12);
      border-radius: 8px;
      box-shadow: 0 1px 2px rgba(28, 27, 25, 0.2);
      transition: background-color 0.2s ease;
    }
    .btn-ink:hover { background: #312F2C; }
    .btn-paper {
      background: #FFFFFF;
      color: var(--ink);
      border: 1px solid rgba(28, 25, 20, 0.14);
      border-radius: 8px;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }
    .btn-paper:hover {
      background: #F4F2EC;
      border-color: rgba(28, 25, 20, 0.24);
    }
    .interactive-card {
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, border-color 0.24s ease;
    }
    .interactive-card:hover {
      transform: translateY(-2px);
      border-color: rgba(28, 25, 20, 0.18);
      box-shadow:
        0 2px 3px rgba(0, 0, 0, 0.05),
        0 18px 34px -18px rgba(60, 50, 30, 0.34),
        0 4px 10px -3px rgba(60, 50, 30, 0.1);
    }
    @keyframes revealUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes floatSlow {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-3px); }
    }
    @keyframes shimmerSweep {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    @keyframes ringDraw {
      from { stroke-dashoffset: var(--ring-circ, 213.6); }
      to { stroke-dashoffset: var(--ring-target, 28); }
    }
    @keyframes radarPulse {
      0% { transform: scale(0.92); opacity: 0.75; }
      70% { transform: scale(1.45); opacity: 0; }
      100% { transform: scale(1.45); opacity: 0; }
    }
    .reveal {
      animation: revealUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .reveal-delay-1 { animation-delay: 0.07s; }
    .reveal-delay-2 { animation-delay: 0.14s; }
    .reveal-delay-3 { animation-delay: 0.21s; }
    .reveal-delay-4 { animation-delay: 0.28s; }
    .ring-animate {
      animation: ringDraw 1.1s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .radar-ring {
      animation: radarPulse 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    @media (prefers-reduced-motion: reduce) {
      .reveal, .reveal-delay-1, .reveal-delay-2, .reveal-delay-3, .reveal-delay-4, .ring-animate, .radar-ring {
        animation: none !important;
      }
      .interactive-card, .interactive-card:hover {
        transition: none !important;
        transform: none !important;
      }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col">
  <header class="sticky top-0 z-30 bg-[#F9F8F3]/85 backdrop-blur-md border-b border-black/[0.08]">
    <div class="max-w-[1160px] mx-auto px-4 sm:px-6 h-15 py-3 flex items-center justify-between gap-3">
      <a href="/" class="flex items-center gap-2.5 font-bold text-[15px] tracking-tight text-[#1C1B19] shrink-0">
        <img src="${LOGOS.loopster}" alt="Loopster" class="w-6 h-6 rounded-md shadow-sm" />
        <span>Loopster Autopilot</span>
      </a>

      <nav class="flex items-center gap-1 sm:gap-1.5 overflow-x-auto">
        ${navLink('/', 'Watchlist', opts.activeNav === 'playground')}
        ${navLink('/thesis', 'Thesis', opts.activeNav === 'thesis')}
        ${navLink('/use-cases', 'Use Cases', opts.activeNav === 'use-cases')}
        ${navLink('/architecture', 'Architecture', opts.activeNav === 'architecture')}
        ${navLink('/control', 'Control', opts.activeNav === 'control')}
        <a href="https://app.loopster.ai" target="_blank" rel="noopener" class="btn-vermilion inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap ml-1">
          <span>Sign up for Loopster ↗</span>
        </a>
      </nav>
    </div>
  </header>

  <main class="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
    ${opts.body}
  </main>

  <footer class="border-t border-black/[0.07] mt-12 py-5">
    <div class="max-w-[1160px] mx-auto px-4 sm:px-6 flex items-center justify-center gap-3 text-[11px] font-medium text-[#7A766E]">
      <span>Powered by</span>
      <span class="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white border border-black/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <img src="${LOGOS.cloudflare}" alt="Cloudflare" title="Cloudflare" class="w-4 h-4" />
        <img src="${LOGOS.workers}" alt="Workers" title="Cloudflare Workers" class="w-4 h-4" />
        <img src="${LOGOS.meta}" alt="Meta Llama 3.3" title="Workers AI • Llama 3.3 70B" class="w-4 h-4" />
        <img src="${LOGOS.hono}" alt="Hono" title="Hono" class="w-4 h-4" />
        <img src="${LOGOS.sqlite}" alt="D1" title="Cloudflare D1" class="w-4 h-4" />
        <img src="${LOGOS.loopster}" alt="Loopster" title="Loopster MCP" class="w-4 h-4 rounded-[3px]" />
        <img src="${LOGOS.mcp}" alt="MCP" title="Model Context Protocol" class="w-4 h-4" />
      </span>
    </div>
  </footer>
</body>
</html>`;
}
