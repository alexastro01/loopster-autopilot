-- 0002_buyer_signals.sql: Add buying signal & verifiable proof columns to buyers

ALTER TABLE buyers ADD COLUMN signal_type TEXT NOT NULL DEFAULT 'icp_match';
ALTER TABLE buyers ADD COLUMN signal_label TEXT;
ALTER TABLE buyers ADD COLUMN signal_proof_url TEXT;
ALTER TABLE buyers ADD COLUMN signal_proof_label TEXT;
ALTER TABLE buyers ADD COLUMN why_now TEXT;
ALTER TABLE buyers ADD COLUMN personalized_opener TEXT;
