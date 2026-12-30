-- Phase 2: clients and suppliers. Additive; run once after 002.
BEGIN;

CREATE TABLE IF NOT EXISTS public.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    division_id UUID NOT NULL,

    name VARCHAR(180) NOT NULL,
    contact_person VARCHAR(180),
    email VARCHAR(255),
    phone VARCHAR(40),
    address TEXT,
    city VARCHAR(100),
    ntn VARCHAR(30),
    strn VARCHAR(30),

    is_client BOOLEAN NOT NULL DEFAULT FALSE,
    is_supplier BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (is_client OR is_supplier),

    -- The division must belong to the same organization.
    FOREIGN KEY (division_id, organization_id)
        REFERENCES public.divisions(id, organization_id)
        ON DELETE RESTRICT
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_contacts_division_name
    ON public.contacts(division_id, lower(name));

DROP TRIGGER IF EXISTS trg_contacts_updated_at ON public.contacts;
CREATE TRIGGER trg_contacts_updated_at
BEFORE UPDATE ON public.contacts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- No policies: only the FastAPI backend can reach this table.
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

COMMIT;
