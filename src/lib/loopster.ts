export interface LoopsterSearchRecord {
  id: string;
  fields: Record<string, unknown>;
}

export interface LoopsterSearchResponse {
  success: boolean;
  entity?: string;
  records?: LoopsterSearchRecord[];
  approximateTotal?: number;
  searchId?: string;
  nextCursor?: string | null;
}

export interface LoopsterBuyerRow {
  Name: string;
  Title: string;
  Seniority: string;
  Company: string;
  Domain: string;
  Industry: string;
  Size: string;
  LinkedIn: string;
  'X / Twitter': string;
  Email: string;
  'Buying Signal': string;
  'Signal Proof URL': string;
  'Why They Want Your Product': string;
  'Personalized Opener': string;
}

export interface LoopsterMasterRow {
  Startup: string;
  Domain: string;
  Source: string;
  'B2B Verdict': string;
  'Pricing Signal': string;
  Founder: string;
  'Founder Email': string;
  'Buyers Found': number;
  'Live Microsite': string;
  'Loopster Buyer Table': string;
  'Email Status': string;
}

export class LoopsterClient {
  private readonly endpoint = 'https://app.loopster.ai/api/mcp';
  private reqCounter = 1;

  constructor(private readonly apiKey: string) {}

  async callTool<T = Record<string, unknown>>(
    name: string,
    args: Record<string, unknown> = {}
  ): Promise<T> {
    const id = this.reqCounter++;
    const res = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id,
        method: 'tools/call',
        params: { name, arguments: args },
      }),
      signal: AbortSignal.timeout(25000),
    });

    const rawText = await res.text();
    if (!res.ok) {
      throw new Error(`Loopster MCP HTTP ${res.status} on ${name}: ${rawText.slice(0, 300)}`);
    }

    let envelope: Record<string, unknown> | null = null;
    if (rawText.trim().startsWith('{')) {
      envelope = JSON.parse(rawText) as Record<string, unknown>;
    } else {
      const dataLines = rawText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.startsWith('data: '));
      for (let i = dataLines.length - 1; i >= 0; i--) {
        const payloadStr = dataLines[i].slice(6).trim();
        if (!payloadStr || payloadStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payloadStr) as Record<string, unknown>;
          if (parsed.result || parsed.error) {
            envelope = parsed;
            break;
          }
        } catch {
          // continue scanning SSE frames
        }
      }
    }

    if (!envelope) {
      throw new Error(`Loopster MCP unparseable response on ${name}: ${rawText.slice(0, 240)}`);
    }

    if (envelope.error) {
      throw new Error(`Loopster MCP RPC error on ${name}: ${JSON.stringify(envelope.error)}`);
    }

    const result = envelope.result as
      | { isError?: boolean; content?: Array<{ type?: string; text?: string }> }
      | undefined;
    const textContent = result?.content?.find((c) => typeof c.text === 'string')?.text ?? '';

    if (result?.isError) {
      throw new Error(`Loopster tool ${name} failed: ${textContent.slice(0, 400)}`);
    }

    if (!textContent) {
      return {} as T;
    }

    try {
      return JSON.parse(textContent) as T;
    } catch {
      if (textContent.startsWith('Request failed') || textContent.startsWith('MCP error')) {
        throw new Error(`Loopster tool ${name} error: ${textContent.slice(0, 400)}`);
      }
      return { raw: textContent } as unknown as T;
    }
  }

  async getWallet(): Promise<Record<string, unknown>> {
    return this.callTool('get_wallet', {});
  }

  async searchCompanies(
    filters: Record<string, unknown>,
    limit = 15
  ): Promise<LoopsterSearchResponse> {
    return this.callTool<LoopsterSearchResponse>('search_companies', { filters, limit });
  }

  async searchPeople(
    filters: Record<string, unknown>,
    limit = 15
  ): Promise<LoopsterSearchResponse> {
    return this.callTool<LoopsterSearchResponse>('search_people', { filters, limit });
  }

  async searchCompaniesHiring(
    filters: Record<string, unknown>,
    limit = 12
  ): Promise<LoopsterSearchResponse> {
    return this.callTool<LoopsterSearchResponse>('search_companies_hiring', { filters, limit });
  }

  async searchJobs(
    filters: Record<string, unknown>,
    limit = 20
  ): Promise<LoopsterSearchResponse> {
    return this.callTool<LoopsterSearchResponse>('search_jobs', { filters, limit });
  }

  async runCapabilityAndFetch(
    templateId: string,
    inputs: Record<string, unknown>,
    maxCostUsd = 0.02
  ): Promise<Record<string, unknown> | null> {
    try {
      const start = await this.callTool<{
        success?: boolean;
        runId?: string;
        status?: string;
        results?: unknown[];
        output?: unknown;
      }>('run_capability', {
        templateId,
        inputs,
        maxCostUsd,
      });

      const direct = extractCapabilityOutput(start);
      if (direct) return direct;
      if (!start.runId) return null;

      for (let attempt = 0; attempt < 4; attempt++) {
        await new Promise((r) => setTimeout(r, 1100));
        const run = await this.callTool<Record<string, unknown>>('get_run', {
          runId: start.runId,
        });
        const st = String(run.status || '').toLowerCase();
        if (st === 'complete' || st === 'completed' || st === 'succeeded') {
          const itemsRes = await this.callTool<{
            items?: Array<{ output?: unknown; status?: string }>;
          }>('list_run_items', { runId: start.runId, limit: 5 });
          const firstItem = itemsRes.items?.[0];
          const parsed = extractCapabilityOutput(firstItem?.output ?? itemsRes);
          if (parsed) return parsed;
          return null;
        }
        if (st && st !== 'running' && st !== 'queued' && st !== 'pending') {
          return null;
        }
      }

      const fallbackItems = await this.callTool<{
        items?: Array<{ output?: unknown }>;
      }>('list_run_items', { runId: start.runId, limit: 5 }).catch(() => null);
      return fallbackItems ? extractCapabilityOutput(fallbackItems.items?.[0]?.output ?? fallbackItems) : null;
    } catch {
      return null;
    }
  }

  async findEmailIcypeas(
    firstName: string,
    lastName: string,
    domain: string
  ): Promise<{ email: string | null; status: string }> {
    const out = await this.runCapabilityAndFetch(
      'icypeas-find-email',
      {
        firstname: firstName,
        lastname: lastName,
        domainOrCompany: domain,
      },
      0.02
    );
    const email = extractEmailFromUnknown(out);
    if (email) return { email, status: 'verified_icypeas' };
    return { email: null, status: 'not_found' };
  }

  async findWorkEmail(opts: {
    linkedinUrl?: string;
    firstName?: string;
    lastName?: string;
    domain: string;
  }): Promise<{ email: string | null; status: string }> {
    if (opts.linkedinUrl) {
      const freeOut = await this.runCapabilityAndFetch(
        'loopster-data-find-work-email',
        {
          linkedin_url: opts.linkedinUrl,
          expected_domain: opts.domain,
        },
        0.01
      );
      const freeEmail = extractEmailFromUnknown(freeOut);
      if (freeEmail) {
        return { email: freeEmail, status: 'verified_loopster' };
      }
    }

    if (opts.firstName && opts.lastName && opts.domain) {
      return this.findEmailIcypeas(opts.firstName, opts.lastName, opts.domain);
    }

    return { email: null, status: 'not_found' };
  }

  async ensureHackathonWorkspace(db: D1Database): Promise<{
    workbookId: string;
    masterTableId: string;
    masterShareUrl: string;
  }> {
    const rows = await db
      .prepare('SELECT key, value FROM workspace_meta WHERE key IN (?, ?, ?)')
      .bind('workbook_id', 'master_table_id', 'master_share_url')
      .all<{ key: string; value: string }>();

    const map = new Map<string, string>();
    for (const r of rows.results || []) {
      map.set(r.key, r.value);
    }

    const existingWb = map.get('workbook_id');
    const existingMaster = map.get('master_table_id');
    const existingShare = map.get('master_share_url');
    if (existingWb && existingMaster && existingShare) {
      return {
        workbookId: existingWb,
        masterTableId: existingMaster,
        masterShareUrl: existingShare,
      };
    }

    if (existingWb && existingMaster && !existingShare) {
      const recovered = await this.mintOrFetchShareUrl(existingMaster);
      if (recovered) {
        await db
          .prepare('INSERT OR REPLACE INTO workspace_meta (key, value, updated_at) VALUES (?, ?, ?)')
          .bind('master_share_url', recovered, new Date().toISOString())
          .run();
      }
      return {
        workbookId: existingWb,
        masterTableId: existingMaster,
        masterShareUrl: recovered,
      };
    }

    const wb = await this.callTool<{ workbook?: { id: string }; id?: string }>(
      'create_workbook',
      { name: 'Ignite S2 — Loopster Autopilot' }
    );
    const workbookId = wb.workbook?.id || wb.id;
    if (!workbookId) {
      throw new Error(`Loopster create_workbook returned no id: ${JSON.stringify(wb)}`);
    }

    const tbl = await this.callTool<{ table?: { id: string }; id?: string }>('create_table', {
      title: '00. Marketing Agency Watchlist (Loopster Autopilot)',
      type: 'blank',
      autoplay: false,
    });
    const masterTableId = tbl.table?.id || tbl.id;
    if (!masterTableId) {
      throw new Error(`Loopster create_table returned no id: ${JSON.stringify(tbl)}`);
    }

    await this.callTool('move_table', { tableId: masterTableId, workbookId });
    await this.callTool('set_table_create_columns_from_keys', {
      tableId: masterTableId,
      createColumnsFromKeys: true,
    });

    const masterShareUrl = await this.mintOrFetchShareUrl(masterTableId);

    const now = new Date().toISOString();
    await db.batch([
      db
        .prepare('INSERT OR REPLACE INTO workspace_meta (key, value, updated_at) VALUES (?, ?, ?)')
        .bind('workbook_id', workbookId, now),
      db
        .prepare('INSERT OR REPLACE INTO workspace_meta (key, value, updated_at) VALUES (?, ?, ?)')
        .bind('master_table_id', masterTableId, now),
      db
        .prepare('INSERT OR REPLACE INTO workspace_meta (key, value, updated_at) VALUES (?, ?, ?)')
        .bind('master_share_url', masterShareUrl, now),
    ]);

    return { workbookId, masterTableId, masterShareUrl };
  }

  async createBuyerTableWithShareLink(
    workbookId: string,
    startupName: string,
    buyers: LoopsterBuyerRow[]
  ): Promise<{ tableId: string; shareUrl: string }> {
    const safeTitle = `Buyers → ${startupName}`.slice(0, 120);
    const tbl = await this.callTool<{ table?: { id: string }; id?: string }>('create_table', {
      title: safeTitle,
      type: 'blank',
      autoplay: false,
    });
    const tableId = tbl.table?.id || tbl.id;
    if (!tableId) {
      throw new Error(`Loopster create_table failed for ${startupName}: ${JSON.stringify(tbl)}`);
    }

    await this.callTool('move_table', { tableId, workbookId });
    await this.callTool('set_table_create_columns_from_keys', {
      tableId,
      createColumnsFromKeys: true,
    });

    if (buyers.length > 0) {
      await this.callTool('insert_rows', {
        tableId,
        records: buyers,
      });
    }

    const shareUrl = await this.mintOrFetchShareUrl(tableId);
    return { tableId, shareUrl };
  }

  async mintOrFetchShareUrl(tableId: string): Promise<string> {
    const share = await this.callTool<{
      share?: { url?: string };
      shareLink?: { url?: string };
      url?: string;
      shares?: Array<{ url?: string }>;
    }>('create_share_link', { tableId });

    const direct =
      share.share?.url ||
      share.shareLink?.url ||
      share.url ||
      share.shares?.[0]?.url ||
      '';
    if (direct) return direct;

    const list = await this.callTool<{ shares?: Array<{ url?: string }> }>(
      'list_share_links',
      { tableId }
    );
    return list.shares?.[0]?.url || '';
  }

  async appendToMasterTable(masterTableId: string, row: LoopsterMasterRow): Promise<void> {
    await this.callTool('insert_rows', {
      tableId: masterTableId,
      records: [row],
    });
  }
}

function extractCapabilityOutput(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
  if (typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (typeof obj.output === 'string') {
      return extractCapabilityOutput(obj.output);
    }
    if (obj.output && typeof obj.output === 'object') {
      return obj.output as Record<string, unknown>;
    }
    if ('email' in obj || 'found' in obj || 'full_name' in obj || 'domain' in obj) {
      return obj;
    }
  }
  return null;
}

function extractEmailFromUnknown(obj: unknown): string | null {
  if (!obj) return null;
  const text = JSON.stringify(obj);
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
  if (!match) return null;
  for (const candidate of match) {
    const lower = candidate.toLowerCase();
    if (!lower.endsWith('loopster.ai') && !lower.includes('example.com')) {
      return candidate;
    }
  }
  return null;
}
