import type { Env } from '../types';

export interface EmailConfigStatus {
  mode: 'staged' | 'live_resend' | 'live_webhook';
  readyToSend: boolean;
  setupNote: string;
  steps: string[];
}

export function getEmailConfigStatus(env: Env): EmailConfigStatus {
  const mode = (env.EMAIL_MODE || 'staged').toLowerCase();

  if (mode === 'live' && env.RESEND_API_KEY && env.EMAIL_FROM) {
    return {
      mode: 'live_resend',
      readyToSend: true,
      setupNote: `Live sending enabled via Resend from ${env.EMAIL_FROM}.`,
      steps: [],
    };
  }

  if (mode === 'live' && env.OUTBOUND_WEBHOOK_URL) {
    return {
      mode: 'live_webhook',
      readyToSend: true,
      setupNote: 'Live sending enabled via external Outbound Webhook (Smartlead / Send Kit / HeyReach).',
      steps: [],
    };
  }

  return {
    mode: 'staged',
    readyToSend: false,
    setupNote:
      'Email Sending Mode: STAGED (Safe Demo Mode). Founder emails are discovered & verified via Loopster, and personalized drafts are staged in D1 & Loopster Master Table — zero accidental cold emails are sent until configured.',
    steps: [
      'Option A (Resend): run `wrangler secret put RESEND_API_KEY` and set `EMAIL_FROM` + `EMAIL_MODE="live"` in wrangler.jsonc.',
      'Option B (Smartlead / Send Kit / HeyReach): run `wrangler secret put OUTBOUND_WEBHOOK_URL` and set `EMAIL_MODE="live"` to push staged leads + microsite URLs directly into your sequencer.',
    ],
  };
}

export async function dispatchEmailIfLive(
  env: Env,
  payload: { to: string; subject: string; body: string; slug: string; startupName: string }
): Promise<{ status: string; detail: string }> {
  const cfg = getEmailConfigStatus(env);

  if (cfg.mode === 'live_resend' && env.RESEND_API_KEY && env.EMAIL_FROM) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [payload.to],
        subject: payload.subject,
        text: payload.body,
      }),
    });
    if (!res.ok) {
      return { status: 'send_failed', detail: `Resend HTTP ${res.status}` };
    }
    return { status: 'sent', detail: 'Delivered via Resend' };
  }

  if (cfg.mode === 'live_webhook' && env.OUTBOUND_WEBHOOK_URL) {
    const res = await fetch(env.OUTBOUND_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { status: 'send_failed', detail: `Webhook HTTP ${res.status}` };
    }
    return { status: 'sent', detail: 'Pushed to Outbound Webhook' };
  }

  return {
    status: 'staged',
    detail: 'Staged in Mission Control (set RESEND_API_KEY or OUTBOUND_WEBHOOK_URL + EMAIL_MODE=live to send)',
  };
}
