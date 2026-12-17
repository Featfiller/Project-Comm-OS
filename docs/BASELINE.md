# Phase 1 · ZIP baseline
Inspected the supplied source inventory, entry points, routes, module imports, configuration and persistence paths. This is a functional review, not independent security assurance.

React mounts App with mockData, Sidebar, Header and modules for community, productivity, creative work, wellbeing and a browser-side Vault. Firebase client handles Google identity and Drive sharing. Express serves Vite plus user sync, audit, wellbeing and Gemini routes. Drizzle maps users, audit and wellbeing to PostgreSQL. AI includes example fallbacks. The original client audit blocks and sample reports cannot establish authoritative activity.

Original npm install failed resolving Vite 8 against direct esbuild 0.25. With esbuild 0.28 installed, the untouched source passed vite build (1,018 kB JS chunk warning) and tsc --noEmit. No original automated suite found. Cloud integrations were not exercised.

Repair order
1. Isolate original cloud handlers and demo data from the reviewer build. Use one local identity and database.
2. Enforce membership and resource rights on every operation.
3. Commit audit evidence alongside changes. Surface real verification in the Vault.
4. Exercise the three-account workflow, document boundaries and rehearse locally.
