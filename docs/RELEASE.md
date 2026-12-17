# Readiness and work remaining · 13 December 2026

| Phase | Changes and evidence | Open work |
|---|---|---|
| 1 · Baseline | See BASELINE.md. Inspected ZIP and ran original build and type check with corrected dependencies | No Git history in ZIP |
| 2 · Accounts and membership | server.ts, governance/api.ts, governance/workspace.ts, firestore.rules. Account and membership HTTP checks passed | Local unverified identities only |
| 3 · Resources | governance/workspace.ts. Sharing, removal, revocation and cross-group checks passed | Text notes only |
| 4 · Audit | governance/audit.ts. Eight isolated tests passed including record changes and truncation | Checkpoint needs separate custody for stronger assurance |
| 5 · Dashboard | index.html, src/main.tsx, src/Governance.tsx and src/governance.css. Chromium rehearsal passed after stylesheet was included | Refresh for other users' actions |
| 6 · Tests | tests/, src/services/cryptoService.ts and .github/workflows/check.yml. All 14 tests passed locally | Hosted CI pending |
| 7 · Demonstration | README, docs, CONTRIBUTING and accompanying PDF. Rehearsed with disposable accounts | Independent reviewer feedback pending |
| 8 · Packaging | package.json, package-lock.json, vite.config.ts, .env.example, .gitignore and redacted Firebase config. Clean npm ci, type check, test and build passed | No deployment, licence or remote changes |

## Planning estimate for a small team working in parallel

Local demo is ready. Allow half a day to rehearse on the presentation laptop, collect feedback and record a narrated walkthrough. Allow another 2–4 working days for a restricted sample-data preview if hosting, access controls and persistent storage are already available. Estimate 1–2 additional weeks for an identity-verified pilot and operational review. These are estimates with active engineering time, not scheduled work. Cloud migration and independent review may extend them.

## Before any hosted preview

- Confirm the hosting account, budget, intended reviewers and data jurisdiction with the owner. Keep the repository private until a separate release decision.
- Keep sample users separate. Add an access gate and configure an explicit HTTPS origin, trusted host policy and Secure cookies. The current loopback checks intentionally prevent direct public use.
- Run one instance with durable private storage. Test restart, backup restore, failed verification and rollback procedures. Do not put the database in a web root.
- For real users establish verified identities, invitation expiry, account recovery, monitoring, audit retention, off-host checkpoints and an incident contact. Re-run tests against the chosen storage and identity integration. Establish consent before collecting feedback.
- Review dependencies, asset rights, original configuration and Git history before release. Remove obsolete integrations from the deployment package. Rotate any previously exposed private credentials through the relevant provider. Confirm a licence before distribution.
