-- 0003_company_profiles.sql: Company logos, contact rosters, profile photos, and Loopster-fit signals
ALTER TABLE startups ADD COLUMN logo_url TEXT;
ALTER TABLE startups ADD COLUMN founder_photo_url TEXT;
ALTER TABLE startups ADD COLUMN contacts_json TEXT;
ALTER TABLE startups ADD COLUMN loopster_signals_json TEXT;
ALTER TABLE buyers ADD COLUMN photo_url TEXT;
ALTER TABLE buyers ADD COLUMN company_logo_url TEXT;
