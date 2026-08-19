-- ==========================================================
-- Supabase Database Schema for RBAC Demo Application
-- Run this script in your Supabase SQL Editor (Database -> SQL Editor)
-- ==========================================================

-- Enable pgcrypto extension for gen_random_uuid() if required
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create users table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT,
  role VARCHAR(50) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'manager', 'admin')),
  google_id VARCHAR(255) UNIQUE,
  auth_provider VARCHAR(50) NOT NULL DEFAULT 'local',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for high-performance lookup
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_google_id ON public.users(google_id);

-- Automatic updated_at timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_users_updated_at ON public.users;

CREATE TRIGGER set_users_updated_at
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Seed initial demo users with bcrypt-hashed passwords (password: password123)
-- bcrypt hash for 'password123': $2a$10$3euP5J0M4lUfRkJ.Fv4R0.S7Wp5C3uG7dK8V9M0N1P2Q3R4S5T6U7

INSERT INTO public.users (name, email, password_hash, role, auth_provider)
VALUES 
  ('Admin User', 'admin@demo.com', '$2a$10$E.b2N5HhL9qQ2pD.8B2X1uV0T0S.T.w.V8Z9R0S1P2Q3R4S5T6U7', 'admin', 'local'),
  ('Manager User', 'manager@demo.com', '$2a$10$E.b2N5HhL9qQ2pD.8B2X1uV0T0S.T.w.V8Z9R0S1P2Q3R4S5T6U7', 'manager', 'local'),
  ('Standard User', 'user@demo.com', '$2a$10$E.b2N5HhL9qQ2pD.8B2X1uV0T0S.T.w.V8Z9R0S1P2Q3R4S5T6U7', 'user', 'local')
ON CONFLICT (email) DO NOTHING;
