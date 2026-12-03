import { Hono } from 'hono';
import { compileStartup } from './lib/compiler';
import { getEmailConfigStatus } from './lib/email';
import { LoopsterClient } from './lib/loopster';
import {
  fetchLoopsterStartupCandidates,
  fetchYcStartupCandidates,
} from './lib/sources';
import { sanitizeCopy } from './lib/text';
import type {
  BuyerRecord,
  CompileInput,
  Env,
  StartupContact,
  StartupRecord,
  StartupSource,
  TelemetryEvent,
} from './types';
import { renderArchitecturePage } from './views/architecture';
import { renderCompanyProfilePage } from './views/company-profile';
import { renderControlPage } from './views/control';
import { renderPipelinePage } from './views/microsite';
import { renderPlaygroundPage } from './views/playground';
import { renderThesisPage } from './views/thesis';
import { renderUseCasesPage } from './views/use-cases';

const app = new Hono<{ Bindings: Env }>();

async function getMasterShareUrl(db: D1Database): Promise<string | undefined> {
  const row = await db
    .prepare('SELECT value FROM workspace_meta WHERE key = ?')
    .bind('master_share_url')
    .first<{ value: string }>();
  return row?.value || undefined;
}

app.get('/', async (c) => {
  const [startupsRes, masterShareUrl] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM startups ORDER BY created_at DESC LIMIT 60').all<StartupRecord>(),
    getMasterShareUrl(c.env.DB),
  ]);
  return c.html(
    renderPlaygroundPage({
      startups: startupsRes.results || [],
      masterShareUrl,
    })
  );
});

async function handlePipelinePage(c: {
  req: { param: (name: string) => string };
  env: Env;
  html: (html: string, status?: number) => Response;
}) {
  const slug = c.req.param('slug');
  const startup = await c.env.DB.prepare('SELECT * FROM startups WHERE slug = ?')
    .bind(slug)
    .first<StartupRecord>();

  if (!startup) {
    return c.html(
      `<div style="font-family:sans-serif;padding:40px;background:#F9F8F3;color:#1C1B19;min-height:100vh">
        <h1>Agency pipeline not compiled yet</h1>
        <p><a href="/" style="color:#E84516">← Back to Watchlist</a></p>
      </div>`,
      404
    );
  }

  const [buyersRes, masterShareUrl] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM buyers WHERE startup_id = ?').bind(startup.id).all<BuyerRecord>(),
    getMasterShareUrl(c.env.DB),
  ]);

  return c.html(
    renderPipelinePage({
      startup,
      buyers: buyersRes.results || [],
      masterShareUrl,
    })
  );
}

app.get('/pipeline/:slug', async (c) => handlePipelinePage(c as never));

app.get('/p/:slug', async (c) => handlePipelinePage(c as never));

app.get('/thesis', async (c) => {
  const [startupsRes, buyerCountRow, masterShareUrl] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM startups ORDER BY created_at DESC LIMIT 40').all<StartupRecord>(),
    c.env.DB.prepare('SELECT COUNT(*) as total FROM buyers').first<{ total: number }>(),
    getMasterShareUrl(c.env.DB),
  ]);
  const startups = startupsRes.results || [];
  const demoAgency = startups.find((s) => s.slug === 'r3ach-com') || startups[0] || null;
  const demoBuyers = demoAgency
    ? (
        await c.env.DB.prepare('SELECT * FROM buyers WHERE startup_id = ? LIMIT 5')
          .bind(demoAgency.id)
          .all<BuyerRecord>()
      ).results || []
    : [];

  return c.html(
    renderThesisPage({
      startups,
      totalBuyers: Number(buyerCountRow?.total || 0),
      demoAgency,
      demoBuyers,
      masterShareUrl,
    })
  );
});

app.get('/company/:slug', async (c) => {
  const slug = c.req.param('slug');
  const startup = await c.env.DB.prepare('SELECT * FROM startups WHERE slug = ?')
    .bind(slug)
    .first<StartupRecord>();

  if (!startup) {
    return c.html(
      `<div style="font-family:sans-serif;padding:40px;background:#F9F8F3;color:#1C1B19;min-height:100vh">
        <h1>Company profile not compiled yet</h1>
        <p><a href="/" style="color:#E84516">← Back to Live Compiler</a></p>
      </div>`,
      404
    );
  }

  const [buyersRes, eventsRes, masterShareUrl] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM buyers WHERE startup_id = ?').bind(startup.id).all<BuyerRecord>(),
    c.env.DB.prepare('SELECT * FROM telemetry_events WHERE slug = ? ORDER BY created_at DESC LIMIT 30')
      .bind(slug)
      .all<TelemetryEvent>(),
    getMasterShareUrl(c.env.DB),
  ]);

  return c.html(
    renderCompanyProfilePage({
      startup,
      buyers: buyersRes.results || [],
      events: eventsRes.results || [],
      masterShareUrl,
    })
  );
});

app.get('/control', async (c) => {
  const [startupsRes, eventsRes, masterShareUrl] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM startups ORDER BY created_at DESC LIMIT 60').all<StartupRecord>(),
    c.env.DB.prepare('SELECT * FROM telemetry_events ORDER BY created_at DESC LIMIT 50').all<TelemetryEvent>(),
    getMasterShareUrl(c.env.DB),
  ]);

  return c.html(
    renderControlPage({
      startups: startupsRes.results || [],
      events: eventsRes.results || [],
      masterShareUrl,
      emailConfig: getEmailConfigStatus(c.env),
    })
  );
});

app.get('/architecture', async (c) => {
  const masterShareUrl = await getMasterShareUrl(c.env.DB);
  return c.html(renderArchitecturePage({ masterShareUrl }));
});

app.get('/use-cases', async (c) => {
  const [startupsRes, masterShareUrl] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM startups ORDER BY created_at DESC LIMIT 40').all<StartupRecord>(),
    getMasterShareUrl(c.env.DB),
  ]);
  return c.html(
    renderUseCasesPage({
      startups: startupsRes.results || [],
      masterShareUrl,
    })
  );
});

app.get('/api/health', async (c) => {
  const countRow = await c.env.DB.prepare('SELECT COUNT(*) as total FROM startups').first<{
    total: number;
  }>();
  const masterShareUrl = await getMasterShareUrl(c.env.DB);
  return c.json({
    ok: true,
    app: c.env.APP_NAME,
    startupsCompiled: countRow?.total || 0,
    masterShareUrl: masterShareUrl || null,
    emailConfig: getEmailConfigStatus(c.env),
  });
});

app.get('/api/email-config', (c) => {
  return c.json(getEmailConfigStatus(c.env));
});

app.get('/api/wallet', async (c) => {
  try {
    const loopster = new LoopsterClient(c.env.LOOPSTER_API_KEY);
    const wallet = await loopster.getWallet();
    return c.json(wallet);
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

app.post('/api/compile', async (c) => {
  try {
    const body = (await c.req.json()) as Partial<CompileInput>;
    if (!body.url || typeof body.url !== 'string') {
      return c.json({ error: 'Missing required "url" string' }, 400);
    }

    const origin = new URL(c.req.url).origin;
    const result = await compileStartup(c.env, origin, {
      url: body.url,
      name: body.name,
      tagline: body.tagline,
      source: body.source || 'playground',
      lookupFounderEmail: body.lookupFounderEmail !== false,
      hintSummary: body.hintSummary,
      hintPricing: body.hintPricing,
    });

    return c.json(result);
  } catch (err) {
    console.error('Compile failed:', err);
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

app.post('/api/ingest/loopster', async (c) => {
  try {
    const body = (await c.req.json().catch(() => ({}))) as { limit?: number };
    const limit = Math.max(1, Math.min(5, Number(body.limit || 2)));
    const loopster = new LoopsterClient(c.env.LOOPSTER_API_KEY);
    const candidates = await fetchLoopsterStartupCandidates(loopster, limit + 3);
    const origin = new URL(c.req.url).origin;

    const compiled = [];
    for (const item of candidates) {
      if (compiled.length >= limit) break;
      try {
        const res = await compileStartup(c.env, origin, item);
        compiled.push(res.startup);
      } catch (err) {
        console.warn('Loopster candidate skipped:', item.url, err);
      }
    }

    return c.json({ compiledCount: compiled.length, startups: compiled });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

app.post('/api/ingest/yc', async (c) => {
  try {
    const body = (await c.req.json().catch(() => ({}))) as { limit?: number };
    const limit = Math.max(1, Math.min(5, Number(body.limit || 2)));
    const candidates = await fetchYcStartupCandidates(limit + 4);
    const origin = new URL(c.req.url).origin;

    const compiled = [];
    for (const item of candidates) {
      if (compiled.length >= limit) break;
      try {
        const res = await compileStartup(c.env, origin, item);
        compiled.push(res.startup);
      } catch (err) {
        console.warn('YC candidate skipped:', item.url, err);
      }
    }

    return c.json({ compiledCount: compiled.length, startups: compiled });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

app.post('/api/ingest/batch', async (c) => {
  try {
    const body = (await c.req.json()) as {
      source?: StartupSource;
      items?: Array<Partial<CompileInput>>;
    };
    const items = Array.isArray(body.items) ? body.items : [];
    const origin = new URL(c.req.url).origin;
    const compiled = [];

    for (const item of items.slice(0, 6)) {
      if (!item.url) continue;
      try {
        const res = await compileStartup(c.env, origin, {
          url: item.url,
          name: item.name,
          tagline: item.tagline,
          source: item.source || body.source || 'product_hunt',
          lookupFounderEmail: item.lookupFounderEmail !== false,
          hintSummary: item.hintSummary,
          hintPricing: item.hintPricing,
        });
        compiled.push(res.startup);
      } catch (err) {
        console.warn('Batch item skipped:', item.url, err);
      }
    }

    return c.json({ compiledCount: compiled.length, startups: compiled });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

app.post('/api/track', async (c) => {
  try {
    const body = (await c.req.json()) as {
      startupId?: string;
      slug?: string;
      eventType?: string;
      meta?: Record<string, unknown>;
    };
    if (!body.eventType) {
      return c.json({ error: 'eventType required' }, 400);
    }

    await c.env.DB.prepare(
      `INSERT INTO telemetry_events (id, startup_id, slug, event_type, meta_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(
        crypto.randomUUID(),
        body.startupId || null,
        body.slug || null,
        body.eventType.slice(0, 64),
        JSON.stringify(body.meta || {}),
        new Date().toISOString()
      )
      .run();

    return c.json({ ok: true });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

app.get('/api/telemetry', async (c) => {
  const [eventsRes, engCount] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM telemetry_events ORDER BY created_at DESC LIMIT 30').all<TelemetryEvent>(),
    c.env.DB.prepare(
      `SELECT COUNT(*) as total FROM telemetry_events WHERE event_type IN ('page_view', 'open_loopster_table', 'copy_outreach', 'export_csv')`
    ).first<{ total: number }>(),
  ]);

  return c.json({
    events: eventsRes.results || [],
    engagementTotal: engCount?.total || 0,
  });
});

app.get('/api/outbound-export', async (c) => {
  const rows = await c.env.DB.prepare(
    `SELECT name, domain, source, b2b_verdict, b2b_score, pricing_signal, founder_name,
            founder_email, founder_email_status, loopster_share_url, slug, email_subject,
            email_body, email_status, created_at
     FROM startups ORDER BY created_at DESC`
  ).all();
  return c.json({
    emailConfig: getEmailConfigStatus(c.env),
    count: (rows.results || []).length,
    leads: rows.results || [],
  });
});

app.get('/api/startups/:slug', async (c) => {
  const slug = c.req.param('slug');
  const startup = await c.env.DB.prepare('SELECT * FROM startups WHERE slug = ?')
    .bind(slug)
    .first<StartupRecord>();
  if (!startup) return c.json({ error: 'Not found' }, 404);
  const buyersRes = await c.env.DB.prepare('SELECT * FROM buyers WHERE startup_id = ?')
    .bind(startup.id)
    .all<BuyerRecord>();
  return c.json({ startup, buyers: buyersRes.results || [] });
});

app.post('/api/buyers/:id/signal', async (c) => {
  try {
    const id = c.req.param('id');
    const body = (await c.req.json()) as {
      signal_type?: string;
      signal_label?: string;
      signal_proof_url?: string;
      signal_proof_label?: string;
      why_now?: string;
      personalized_opener?: string;
      email?: string;
      twitter_url?: string;
      twitter_handle?: string;
      photo_url?: string;
    };

    const cleanLabel = body.signal_label ? sanitizeCopy(body.signal_label) : null;
    const cleanWhyNow = body.why_now ? sanitizeCopy(body.why_now) : null;
    const cleanOpener = body.personalized_opener ? sanitizeCopy(body.personalized_opener) : null;

    await c.env.DB.prepare(
      `UPDATE buyers
       SET signal_type = COALESCE(?, signal_type),
           signal_label = COALESCE(?, signal_label),
           signal_proof_url = COALESCE(?, signal_proof_url),
           signal_proof_label = COALESCE(?, signal_proof_label),
           why_now = COALESCE(?, why_now),
           personalized_opener = COALESCE(?, personalized_opener),
           fit_reason = COALESCE(?, fit_reason),
           email = COALESCE(?, email),
           twitter_url = COALESCE(?, twitter_url),
           twitter_handle = COALESCE(?, twitter_handle),
           photo_url = COALESCE(?, photo_url)
       WHERE id = ?`
    )
      .bind(
        body.signal_type || null,
        cleanLabel,
        body.signal_proof_url || null,
        body.signal_proof_label || null,
        cleanWhyNow,
        cleanOpener,
        cleanWhyNow,
        body.email || null,
        body.twitter_url || null,
        body.twitter_handle || null,
        body.photo_url || null,
        id
      )
      .run();

    return c.json({ ok: true, id });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

app.post('/api/startups/:slug/media', async (c) => {
  try {
    const slug = c.req.param('slug');
    const startup = await c.env.DB.prepare('SELECT id FROM startups WHERE slug = ?')
      .bind(slug)
      .first<{ id: string }>();
    if (!startup) return c.json({ error: 'Startup not found' }, 404);

    const body = (await c.req.json()) as {
      logo_url?: string;
      founder_photo_url?: string;
      contacts_json?: string;
      loopster_signals_json?: string;
      buyerPhotos?: Array<{
        id: string;
        photo_url?: string | null;
        company_logo_url?: string | null;
        twitter_url?: string | null;
        twitter_handle?: string | null;
        email?: string | null;
      }>;
    };

    const cleanSignalsJson =
      typeof body.loopster_signals_json === 'string'
        ? (() => {
            try {
              const parsed = JSON.parse(body.loopster_signals_json) as Record<string, unknown>;
              if (typeof parsed.headline === 'string') parsed.headline = sanitizeCopy(parsed.headline);
              if (typeof parsed.recommendedAngle === 'string') {
                parsed.recommendedAngle = sanitizeCopy(parsed.recommendedAngle);
              }
              if (Array.isArray(parsed.signals)) {
                parsed.signals = parsed.signals.map((sig: Record<string, unknown>) => ({
                  ...sig,
                  label: typeof sig.label === 'string' ? sanitizeCopy(sig.label) : sig.label,
                  detail: typeof sig.detail === 'string' ? sanitizeCopy(sig.detail) : sig.detail,
                }));
              }
              return JSON.stringify(parsed);
            } catch {
              return sanitizeCopy(body.loopster_signals_json);
            }
          })()
        : null;

    await c.env.DB.prepare(
      `UPDATE startups
       SET logo_url = COALESCE(?, logo_url),
           founder_photo_url = COALESCE(?, founder_photo_url),
           contacts_json = COALESCE(?, contacts_json),
           loopster_signals_json = COALESCE(?, loopster_signals_json)
       WHERE id = ?`
    )
      .bind(
        body.logo_url || null,
        body.founder_photo_url || null,
        body.contacts_json || null,
        cleanSignalsJson,
        startup.id
      )
      .run();

    let buyersUpdated = 0;
    if (Array.isArray(body.buyerPhotos) && body.buyerPhotos.length > 0) {
      await c.env.DB.batch(
        body.buyerPhotos.slice(0, 40).map((bp) =>
          c.env.DB.prepare(
            `UPDATE buyers
             SET photo_url = COALESCE(?, photo_url),
                 company_logo_url = COALESCE(?, company_logo_url),
                 twitter_url = COALESCE(?, twitter_url),
                 twitter_handle = COALESCE(?, twitter_handle),
                 email = COALESCE(?, email)
             WHERE id = ? AND startup_id = ?`
          ).bind(
            bp.photo_url || null,
            bp.company_logo_url || null,
            bp.twitter_url || null,
            bp.twitter_handle || null,
            bp.email || null,
            bp.id,
            startup.id
          )
        )
      );
      buyersUpdated = Math.min(body.buyerPhotos.length, 40);
    }

    return c.json({ ok: true, slug, buyersUpdated });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

app.post('/api/startups/:slug/buyers', async (c) => {
  try {
    const slug = c.req.param('slug');
    const startup = await c.env.DB.prepare(
      'SELECT id, name, email_body, loopster_signals_json FROM startups WHERE slug = ?'
    )
      .bind(slug)
      .first<{
        id: string;
        name: string;
        email_body?: string | null;
        loopster_signals_json?: string | null;
      }>();
    if (!startup) return c.json({ error: 'Startup not found' }, 404);

    const body = (await c.req.json()) as {
      contacts?: StartupContact[];
      founder?: {
        name?: string;
        title?: string;
        linkedin?: string;
        email?: string | null;
        emailStatus?: string;
        photoUrl?: string | null;
      };
      buyers?: Array<Partial<BuyerRecord>>;
    };

    const incomingBuyers = Array.isArray(body.buyers) ? body.buyers.slice(0, 25) : [];
    const now = new Date().toISOString();

    if (incomingBuyers.length > 0) {
      await c.env.DB.prepare('DELETE FROM buyers WHERE startup_id = ?').bind(startup.id).run();
      await c.env.DB.batch(
        incomingBuyers.map((b) => {
          const cleanWhy = sanitizeCopy(String(b.why_now || b.fit_reason || ''));
          const cleanOpener = sanitizeCopy(String(b.personalized_opener || ''));
          const cleanLabel = sanitizeCopy(String(b.signal_label || 'Funded Niche Fit'));
          return c.env.DB.prepare(
            `INSERT INTO buyers (
              id, startup_id, full_name, title, seniority, company_name,
              company_domain, company_industry, company_size, linkedin_url,
              fit_reason, signal_type, signal_label, signal_proof_url,
              signal_proof_label, why_now, personalized_opener, photo_url,
              company_logo_url, email, twitter_url, twitter_handle, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            crypto.randomUUID(),
            startup.id,
            String(b.full_name || 'Decision Maker').trim(),
            String(b.title || 'Growth Leader').trim(),
            String(b.seniority || 'Leader').trim(),
            String(b.company_name || 'Startup').trim(),
            String(b.company_domain || '').toLowerCase().trim(),
            String(b.company_industry || 'Technology').trim(),
            String(b.company_size || '11-50').trim(),
            String(b.linkedin_url || '').trim(),
            cleanWhy,
            String(b.signal_type || 'funded_growth').trim(),
            cleanLabel,
            String(b.signal_proof_url || '').trim(),
            String(b.signal_proof_label || 'Company Site ↗').trim(),
            cleanWhy,
            cleanOpener,
            b.photo_url || null,
            b.company_logo_url || null,
            b.email || null,
            b.twitter_url || null,
            b.twitter_handle || null,
            now
          );
        })
      );
    }

    let nextEmailBody = startup.email_body || null;
    if (body.founder?.name && nextEmailBody) {
      const firstName = body.founder.name.split(' ')[0];
      if (firstName) {
        nextEmailBody = sanitizeCopy(
          nextEmailBody.replace(new RegExp(`^(Hi|Hey)\\s+${startup.name}\\s+team,`, 'i'), `$1 ${firstName},`)
        );
      }
    }

    let nextSignalsJson = startup.loopster_signals_json || null;
    if (nextSignalsJson && incomingBuyers.length > 0) {
      try {
        const prof = JSON.parse(nextSignalsJson) as {
          recommendedAngle?: string;
          signals?: Array<{ type?: string; label?: string }>;
        };
        if (typeof prof.recommendedAngle === 'string') {
          prof.recommendedAngle = prof.recommendedAngle.replace(/\b0 signal-verified buyers/i, `${incomingBuyers.length} signal-verified buyers`);
        }
        if (Array.isArray(prof.signals)) {
          prof.signals = prof.signals.map((s) =>
            s.type === 'clay_savings' && typeof s.label === 'string'
              ? { ...s, label: s.label.replace(/^\d+\s+Live Buyers/i, `${incomingBuyers.length} Live Buyers`) }
              : s
          );
        }
        nextSignalsJson = JSON.stringify(prof);
      } catch {}
    }

    await c.env.DB.prepare(
      `UPDATE startups
       SET buyer_count = CASE WHEN ? > 0 THEN ? ELSE buyer_count END,
           founder_name = COALESCE(?, founder_name),
           founder_title = COALESCE(?, founder_title),
           founder_linkedin = COALESCE(?, founder_linkedin),
           founder_email = COALESCE(?, founder_email),
           founder_email_status = COALESCE(?, founder_email_status),
           founder_photo_url = COALESCE(?, founder_photo_url),
           contacts_json = COALESCE(?, contacts_json),
           email_body = COALESCE(?, email_body),
           loopster_signals_json = COALESCE(?, loopster_signals_json)
       WHERE id = ?`
    )
      .bind(
        incomingBuyers.length,
        incomingBuyers.length,
        body.founder?.name || null,
        body.founder?.title || null,
        body.founder?.linkedin || null,
        body.founder?.email || null,
        body.founder?.emailStatus || null,
        body.founder?.photoUrl || null,
        Array.isArray(body.contacts) && body.contacts.length > 0 ? JSON.stringify(body.contacts) : null,
        nextEmailBody,
        nextSignalsJson,
        startup.id
      )
      .run();

    return c.json({ ok: true, slug, buyerCount: incomingBuyers.length });
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});

export default app;
