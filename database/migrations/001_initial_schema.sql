
-- ============================================================
-- PULSECORE ERP
-- SPRINT 01: ORGANIZATION & ACCESS FOUNDATION
-- PostgreSQL / Supabase
-- ============================================================

BEGIN;

-- 1. UUID GENERATION
CREATE EXTENSION IF NOT EXISTS pgcrypto;


-- ============================================================
-- 2. ORGANIZATIONS
-- One legal organization with multiple internal divisions.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(180) NOT NULL,
    legal_name VARCHAR(220),

    slug VARCHAR(100) NOT NULL UNIQUE,

    base_currency CHAR(3) NOT NULL DEFAULT 'PKR',
    timezone VARCHAR(80) NOT NULL DEFAULT 'Asia/Karachi',

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================
-- 3. DIVISIONS
-- Internal business divisions of the organization.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.divisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organization_id UUID NOT NULL
        REFERENCES public.organizations(id) ON DELETE RESTRICT,

    name VARCHAR(120) NOT NULL,
    slug VARCHAR(80) NOT NULL,
    description TEXT,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (organization_id, slug),
    UNIQUE (organization_id, name),

    -- Required for organization-safe composite foreign keys.
    UNIQUE (id, organization_id)
);


-- ============================================================
-- 4. USER PROFILES
-- Profile records linked to Supabase Auth users.
-- Authentication credentials remain managed by Supabase.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    organization_id UUID NOT NULL
        REFERENCES public.organizations(id) ON DELETE RESTRICT,

    full_name VARCHAR(180) NOT NULL,
    email VARCHAR(255) NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (organization_id, email),

    -- Required for organization-safe composite foreign keys.
    UNIQUE (id, organization_id)
);


-- ============================================================
-- 5. ROLES
-- Organization-specific user roles.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organization_id UUID NOT NULL
        REFERENCES public.organizations(id) ON DELETE RESTRICT,

    name VARCHAR(80) NOT NULL,
    description TEXT,

    is_system BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (organization_id, name),

    -- Required for organization-safe composite foreign keys.
    UNIQUE (id, organization_id)
);


-- ============================================================
-- 6. USER DIVISION ACCESS
-- Assigns a user a role within a specific division.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.user_division_access (
    user_id UUID NOT NULL,
    division_id UUID NOT NULL,
    role_id UUID NOT NULL,
    organization_id UUID NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (user_id, division_id),

    -- User must belong to this organization.
    FOREIGN KEY (user_id, organization_id)
        REFERENCES public.user_profiles(id, organization_id)
        ON DELETE CASCADE,

    -- Division must belong to this organization.
    FOREIGN KEY (division_id, organization_id)
        REFERENCES public.divisions(id, organization_id)
        ON DELETE CASCADE,

    -- Role must belong to this organization.
    FOREIGN KEY (role_id, organization_id)
        REFERENCES public.roles(id, organization_id)
        ON DELETE RESTRICT
);


-- ============================================================
-- 7. INDEXES
-- Improve commonly used organization and division lookups.
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_divisions_organization
    ON public.divisions(organization_id);

CREATE INDEX IF NOT EXISTS idx_user_profiles_organization
    ON public.user_profiles(organization_id);

CREATE INDEX IF NOT EXISTS idx_roles_organization
    ON public.roles(organization_id);

CREATE INDEX IF NOT EXISTS idx_access_division
    ON public.user_division_access(division_id);

CREATE INDEX IF NOT EXISTS idx_access_role
    ON public.user_division_access(role_id);


-- ============================================================
-- 8. AUTOMATIC UPDATED_AT HANDLING
-- ============================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_organizations_updated_at
    ON public.organizations;

CREATE TRIGGER trg_organizations_updated_at
BEFORE UPDATE ON public.organizations
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


DROP TRIGGER IF EXISTS trg_divisions_updated_at
    ON public.divisions;

CREATE TRIGGER trg_divisions_updated_at
BEFORE UPDATE ON public.divisions
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


DROP TRIGGER IF EXISTS trg_user_profiles_updated_at
    ON public.user_profiles;

CREATE TRIGGER trg_user_profiles_updated_at
BEFORE UPDATE ON public.user_profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- ============================================================
-- 9. ROW LEVEL SECURITY
-- Prevent direct anonymous/authenticated API access by default.
-- Backend database connections using the postgres role can
-- access these tables. Add explicit policies when Auth is built.
-- ============================================================

ALTER TABLE public.organizations
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.divisions
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.user_profiles
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.roles
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.user_division_access
    ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- 10. SEED ORGANIZATION
-- Safe to rerun without creating duplicate organizations.
-- ============================================================

INSERT INTO public.organizations (
    name,
    legal_name,
    slug,
    base_currency,
    timezone
)
VALUES (
    'PulseCore Technologies',
    'PulseCore Technologies',
    'pulsecore-technologies',
    'PKR',
    'Asia/Karachi'
)
ON CONFLICT (slug) DO NOTHING;


-- ============================================================
-- 11. SEED THREE BUSINESS DIVISIONS
-- ============================================================

INSERT INTO public.divisions (
    organization_id,
    name,
    slug,
    description
)
SELECT
    o.id,
    d.name,
    d.slug,
    d.description
FROM public.organizations o
CROSS JOIN (
    VALUES
    (
        'SZ Enterprises',
        'sz-enterprises',
        'Import and distribution division'
    ),
    (
        'ArtsbyCore9',
        'artsbycore9',
        'Creative and artistic division'
    ),
    (
        'Core9 Digital',
        'core9-digital',
        'Digital services and technology division'
    )
) AS d(name, slug, description)
WHERE o.slug = 'pulsecore-technologies'
ON CONFLICT (organization_id, slug)
DO UPDATE SET
    description = EXCLUDED.description,
    is_active = TRUE;


-- ============================================================
-- 12. SEED INITIAL ROLES
-- These are role definitions, not complete permission policies.
-- ============================================================

INSERT INTO public.roles (
    organization_id,
    name,
    description,
    is_system
)
SELECT
    o.id,
    r.name,
    r.description,
    TRUE
FROM public.organizations o
CROSS JOIN (
    VALUES
    (
        'Organization Admin',
        'Administrative access across the organization'
    ),
    (
        'Division Manager',
        'Manages assigned business divisions'
    ),
    (
        'Employee',
        'Standard employee access'
    ),
    (
        'Viewer',
        'Read-only access where permitted'
    )
) AS r(name, description)
WHERE o.slug = 'pulsecore-technologies'
ON CONFLICT (organization_id, name)
DO UPDATE SET
    description = EXCLUDED.description;


COMMIT;

-- ============================================================
-- END OF MIGRATION
-- ============================================================
