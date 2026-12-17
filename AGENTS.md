# AGENTS.md — Klozon Site Workspace (`klozon-website-project`)

This workspace is managed by **Klozon (`klz`)**, a schema-driven backend and multi-client platform. Follow these rules before editing contracts, data, or frontend code:

1. **Schema changes (`schemas/*.yaml`)**:
   - `schemas/*.yaml` is the single source of truth for content models, validation rules, RBAC permissions, and query allowlists (`filter` / `sort` / `stats`).
   - After editing a schema, verify it and regenerate frontend TypeScript types, then run frontend `typecheck` and `build`:
     ```bash
     klz schema show --type <entity_type> --format json
     klz schema export --ts --module @klozon-ai/core --out <web>/src/klozon-types.ts
     ```
2. **Declarative business routes (`routes/*.yaml` + `sql/*.sql`)**:
   - Business write endpoints live at `/api/v1/ext/{id}` and are fail-fast on startup.
   - Run `klz route check` after any route or step SQL change (`klz serve` refuses to start if any route is invalid).
3. **Named SQL views (`views/*.sql`) & Database**:
   - Never bypass `klz` to edit database files directly. Read `db/schema.snapshot.sql` before writing SQL.
   - Keep required header metadata (`name`, `params`, `role`) in `views/*.sql`.
   - Apply schema/local migrations via `klz db migrate` (and follow `--migrations-dir` rules; never mutate engine-owned tables).
4. **Configuration boundary (`klozon.yaml` vs `.env`)**:
   - `klozon.yaml` is the source of truth for `site`, `dev` ports, `public` URLs, and `defaultLocale`. Do not duplicate `KLOZON_SITE`, `KLOZON_BASE_URL`, `PUBLIC_SITE_URL`, or `KLOZON_DEFAULT_LOCALE` in local `.env`.
   - Keep database drivers, `KLZ_TOKEN`, and infrastructure secrets in `.env` (or `.env.<env>` via `-e <env>`).
5. **Templates & Full Skill Guidance**:
   - Read `template/README.md` and `template/template.manifest.json` before modifying frontend sections or routes, and run `klz template check` and `klz content validate` before delivery.
   - For full operational workflows (content authoring, governance, AI retrieval, releases), load the `klozon` skill (`klozon-ai/klozon-skills`).
