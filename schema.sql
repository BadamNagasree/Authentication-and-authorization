-- ==========================================================
-- Supabase Database Schema for RBAC Application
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

-- ==========================================================
-- Projects Table
-- ==========================================================
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'on-hold', 'cancelled')),
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_created_by ON public.projects(created_by);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);

DROP TRIGGER IF EXISTS set_projects_updated_at ON public.projects;

CREATE TRIGGER set_projects_updated_at
BEFORE UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ==========================================================
-- Project Members (assignments)
-- ==========================================================
CREATE TABLE IF NOT EXISTS public.project_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_project_members_project ON public.project_members(project_id);
CREATE INDEX IF NOT EXISTS idx_project_members_user ON public.project_members(user_id);

-- ==========================================================
-- Tasks Table
-- ==========================================================
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in-progress', 'review', 'completed')),
  priority VARCHAR(50) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL,
  assigned_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_project ON public.tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON public.tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON public.tasks(status);

DROP TRIGGER IF EXISTS set_tasks_updated_at ON public.tasks;

CREATE TRIGGER set_tasks_updated_at
BEFORE UPDATE ON public.tasks
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ==========================================================
-- Seed Data
-- ==========================================================

-- ==========================================================
-- Notifications Table
-- ==========================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL DEFAULT 'info' CHECK (type IN ('task_assigned', 'project_assigned', 'task_updated', 'deadline_reminder', 'info')),
  title VARCHAR(255) NOT NULL,
  message TEXT,
  reference_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON public.notifications(user_id, is_read);

-- Add deadline column to tasks if not exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tasks' AND column_name='deadline') THEN
    ALTER TABLE public.tasks ADD COLUMN deadline TIMESTAMPTZ;
  END IF;
END $$;

-- Seed initial demo users with bcrypt-hashed passwords (password: password123)
INSERT INTO public.users (name, email, password_hash, role, auth_provider)
VALUES 
  ('Admin User', 'admin@demo.com', '$2b$10$jEKrLPhoU0XRPcaJsEVuDOQa0ojQOD3/vrXKNGxsRWfmoI5upnlpq', 'admin', 'local'),
  ('Manager User', 'manager@demo.com', '$2b$10$jEKrLPhoU0XRPcaJsEVuDOQa0ojQOD3/vrXKNGxsRWfmoI5upnlpq', 'manager', 'local'),
  ('Standard User', 'user@demo.com', '$2b$10$jEKrLPhoU0XRPcaJsEVuDOQa0ojQOD3/vrXKNGxsRWfmoI5upnlpq', 'user', 'local')
ON CONFLICT (email) DO NOTHING;

-- Seed demo projects
INSERT INTO public.projects (name, description, status, created_by)
SELECT 'Website Redesign', 'Complete overhaul of the company website with modern design and improved UX', 'active', id
FROM public.users WHERE email = 'manager@demo.com'
ON CONFLICT DO NOTHING;

INSERT INTO public.projects (name, description, status, created_by)
SELECT 'Mobile App v2', 'Develop the next version of our mobile application with new features', 'active', id
FROM public.users WHERE email = 'admin@demo.com'
ON CONFLICT DO NOTHING;

-- Seed demo tasks
INSERT INTO public.tasks (project_id, title, description, status, priority, assigned_to, assigned_by)
SELECT p.id, 'Design homepage mockup', 'Create wireframes and high-fidelity mockups for the new homepage', 'in-progress', 'high', u.id, m.id
FROM public.projects p, public.users u, public.users m
WHERE p.name = 'Website Redesign' AND u.email = 'user@demo.com' AND m.email = 'manager@demo.com'
ON CONFLICT DO NOTHING;

INSERT INTO public.tasks (project_id, title, description, status, priority, assigned_to, assigned_by)
SELECT p.id, 'Set up CI/CD pipeline', 'Configure GitHub Actions for automated testing and deployment', 'todo', 'medium', u.id, m.id
FROM public.projects p, public.users u, public.users m
WHERE p.name = 'Website Redesign' AND u.email = 'user@demo.com' AND m.email = 'manager@demo.com'
ON CONFLICT DO NOTHING;

INSERT INTO public.tasks (project_id, title, description, status, priority, assigned_to, assigned_by)
SELECT p.id, 'Implement user authentication', 'Build login/register screens with biometric support', 'todo', 'high', u.id, a.id
FROM public.projects p, public.users u, public.users a
WHERE p.name = 'Mobile App v2' AND u.email = 'user@demo.com' AND a.email = 'admin@demo.com'
ON CONFLICT DO NOTHING;

-- Seed project members
INSERT INTO public.project_members (project_id, user_id, assigned_by)
SELECT p.id, u.id, m.id
FROM public.projects p, public.users u, public.users m
WHERE p.name = 'Website Redesign' AND u.email = 'user@demo.com' AND m.email = 'manager@demo.com'
ON CONFLICT DO NOTHING;

INSERT INTO public.project_members (project_id, user_id, assigned_by)
SELECT p.id, u.id, a.id
FROM public.projects p, public.users u, public.users a
WHERE p.name = 'Mobile App v2' AND u.email = 'user@demo.com' AND a.email = 'admin@demo.com'
ON CONFLICT DO NOTHING;

INSERT INTO public.project_members (project_id, user_id, assigned_by)
SELECT p.id, m.id, a.id
FROM public.projects p, public.users m, public.users a
WHERE p.name = 'Mobile App v2' AND m.email = 'manager@demo.com' AND a.email = 'admin@demo.com'
ON CONFLICT DO NOTHING;
