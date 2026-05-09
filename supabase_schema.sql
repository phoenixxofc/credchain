/*
  SUPABASE DATABASE SCHEMA (SQL)
  Run these commands in your Supabase SQL Editor to set up the tables.
*/

/*
CREATE TABLE users (
  wallet_address TEXT PRIMARY KEY,
  reputation_score INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_wallet TEXT REFERENCES users(wallet_address),
  title TEXT NOT NULL,
  description TEXT,
  role TEXT,
  start_date TEXT,
  end_date TEXT,
  status TEXT DEFAULT 'pending', -- pending, verified, rejected
  metadata_uri TEXT,
  token_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE verifiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proof_id UUID REFERENCES proofs(id) ON DELETE CASCADE,
  verifier_wallet TEXT,
  decision TEXT DEFAULT 'pending', -- pending, approve, reject
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
*/
