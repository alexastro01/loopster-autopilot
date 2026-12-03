export interface Env {
  DB: D1Database;
  AI: Ai;
  LOOPSTER_API_KEY: string;
  OPENAI_API_KEY?: string;
  APP_NAME: string;
  EMAIL_MODE: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  OUTBOUND_WEBHOOK_URL?: string;
}

export type StartupSource = 'product_hunt' | 'yc' | 'loopster_db' | 'playground';

export type B2BVerdict = 'qualified' | 'rejected_b2c' | 'rejected_competitor';

export type LoopsterSegment = 'agency' | 'b2b_saas' | 'recruiting' | 'low_fit' | 'competitor';

export type SignalStrategy = 'funded_young_niche' | 'hiring_intent' | 'new_exec_growth';

export interface GtmSpec {
  isB2B: boolean;
  isCompetitor: boolean;
  b2bScore: number;
  loopsterSegment?: LoopsterSegment;
  wouldBuyLoopsterReason?: string;
  detectedClients?: string[];
  signalStrategy?: SignalStrategy;
  targetCompanyKeywords?: string[];
  targetFoundedYearMin?: number | null;
  targetFundingMinUsd?: number | null;
  targetFundingMaxUsd?: number | null;
  targetFundingRoundsMax?: number | null;
  aiModelUsed?: string;
  companyName: string;
  offerSummary: string;
  pricingSignal: string;
  targetBuyerTitles: string[];
  targetIndustries: string[];
  targetSizeBands: string[];
  hiringSignalTitles: string[];
  signalThesis: string;
  newsKeywords: string[];
  painPoint: string;
  outreachToFounderSubject: string;
  outreachToFounderBody: string;
  sampleBuyerEmailSubject: string;
  sampleBuyerEmailBody: string;
}

export interface StartupContact {
  name: string;
  firstName: string;
  title: string;
  seniority: string;
  linkedinUrl: string;
  email?: string | null;
  emailStatus?: string;
  photoUrl?: string | null;
  whyContact: string;
}

export interface LoopsterFitSignal {
  type: 'launch_trigger' | 'b2b_offer' | 'clay_savings' | 'qualification';
  label: string;
  detail: string;
  proofUrl: string;
  proofLabel: string;
}

export interface LoopsterAccountProfile {
  headline: string;
  urgencyScore: number;
  recommendedAngle: string;
  estimatedClaySavingsYr: number;
  signals: LoopsterFitSignal[];
}

export interface StartupRecord {
  id: string;
  slug: string;
  name: string;
  domain: string;
  url: string;
  source: StartupSource;
  tagline: string | null;
  b2b_verdict: B2BVerdict;
  b2b_score: number;
  offer_summary: string | null;
  pricing_signal: string | null;
  gtm_spec_json: string | null;
  founder_name: string | null;
  founder_title: string | null;
  founder_linkedin: string | null;
  founder_email: string | null;
  founder_email_status: string | null;
  loopster_table_id: string | null;
  loopster_share_url: string | null;
  buyer_count: number;
  compile_ms: number;
  email_subject: string | null;
  email_body: string | null;
  email_status: string;
  logo_url?: string | null;
  founder_photo_url?: string | null;
  contacts_json?: string | null;
  loopster_signals_json?: string | null;
  created_at: string;
}

export interface BuyerRecord {
  id: string;
  startup_id: string;
  full_name: string;
  title: string;
  seniority: string;
  company_name: string;
  company_domain: string;
  company_industry: string;
  company_size: string;
  linkedin_url: string;
  fit_reason: string;
  signal_type: string;
  signal_label: string | null;
  signal_proof_url: string | null;
  signal_proof_label: string | null;
  why_now: string | null;
  personalized_opener: string | null;
  photo_url?: string | null;
  company_logo_url?: string | null;
  email?: string | null;
  twitter_url?: string | null;
  twitter_handle?: string | null;
  created_at: string;
}

export interface TelemetryEvent {
  id: string;
  startup_id: string | null;
  slug: string | null;
  event_type: string;
  meta_json: string | null;
  created_at: string;
}

export interface CompileInput {
  url: string;
  name?: string;
  tagline?: string;
  source?: StartupSource;
  lookupFounderEmail?: boolean;
  hintSummary?: string;
  hintPricing?: string;
}
