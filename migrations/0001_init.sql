-- 0001_init.sql: Loopster Autopilot schema for Cloudflare D1

CREATE TABLE IF NOT EXISTS workspace_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS startups (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  domain TEXT UNIQUE NOT NULL,
  url TEXT NOT NULL,
  source TEXT NOT NULL,
  tagline TEXT,
  b2b_verdict TEXT NOT NULL,
  b2b_score INTEGER NOT NULL DEFAULT 0,
  offer_summary TEXT,
  pricing_signal TEXT,
  gtm_spec_json TEXT,
  founder_name TEXT,
  founder_title TEXT,
  founder_linkedin TEXT,
  founder_email TEXT,
  founder_email_status TEXT,
  loopster_table_id TEXT,
  loopster_share_url TEXT,
  buyer_count INTEGER NOT NULL DEFAULT 0,
  compile_ms INTEGER NOT NULL DEFAULT 0,
  email_subject TEXT,
  email_body TEXT,
  email_status TEXT NOT NULL DEFAULT 'staged',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS buyers (
  id TEXT PRIMARY KEY,
  startup_id TEXT NOT NULL,
  full_name TEXT,
  title TEXT,
  seniority TEXT,
  company_name TEXT,
  company_domain TEXT,
  company_industry TEXT,
  company_size TEXT,
  linkedin_url TEXT,
  fit_reason TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_buyers_startup_id ON buyers(startup_id);

CREATE TABLE IF NOT EXISTS telemetry_events (
  id TEXT PRIMARY KEY,
  startup_id TEXT,
  slug TEXT,
  event_type TEXT NOT NULL,
  meta_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_telemetry_created_at ON telemetry_events(created_at DESC);
