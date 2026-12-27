# Architecture decisions

## Organization model
PulseCore Technologies is modeled as one legal organization. SZ Enterprises, ArtsbyCore9 and Core9 Digital are internal business divisions, not separate legal entities.

## Financial reporting
Every business transaction should be associated with the organization and, where applicable, a division. Shared costs must be allocated explicitly. Inter-division movements must not be counted as external group revenue. Formal financial statements will be based on double-entry journal entries.

## Application boundaries
- Next.js frontend: presentation and user interaction.
- FastAPI backend: validation, authorization and business rules.
- PostgreSQL: durable system of record.
- Supabase Auth may be integrated for identity; the backend must verify tokens and enforce access controls.

## Security baseline
Never expose service-role keys or database credentials to the browser. Add database migrations, backups, audit logging, least-privilege roles and division-scoped authorization before production use.
