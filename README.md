# Community OS

[![Community OS checks](https://github.com/Featfiller/Project-Comm-OS/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/Featfiller/Project-Comm-OS/actions/workflows/check.yml)

Community OS helps small groups decide who can access shared work, inspect decisions and review progress together. The prototype runs on one computer using React, Express and SQLite. No cloud account or API keys are needed.

## Review in five minutes

1. **Check access.** Follow the setup below. Use two separate browser profiles. Register an owner and a viewer, create an organisation, invite the viewer and accept. Share a resource, then revoke access and refresh the viewer.
2. **Inspect the evidence.** Open Security Vault as the owner, filter recent events and verify the audit chain. [Read the trust limits](docs/THREAT_MODEL.md). A database administrator could rewrite both history and its local checkpoint.
3. **Review progress.** Enter two organisational goals, meet one and leave the other unfinished. Compare the two accounts in Acti-Roll before and after the owner shares the optional report.

**Review without installing** · [Browser walkthrough code](tests/browser.cjs) · [Access-control tests](tests/workflow.test.ts) · [Verified Phase 2 run](https://github.com/Featfiller/Project-Comm-OS/actions/runs/50185125159) · [12-month plan](docs/COMMUNITY-ROADMAP.md)

Use fictional data. Email addresses are unverified and local records are unencrypted. This is a prototype for evaluation on loopback only.

## Community experience

Start on Home after joining an organisation. Plan weekly, monthly and annual goals, keep a personal diary, exchange room messages or DMs, and explore a monthly or annual Acti-Roll. Use the account menu for lighting, colours, type and reading size.

Open **Comm Guide** after signing in, even before joining a group. **Ask OmniGuide** offers help for the current screen, directions based on your role and read-only lookups for visible resources and progress. [Try the guide and check which search engine is active](docs/COMM-GUIDE.md).

[Demo guide, privacy limits and 12-month roadmap](docs/COMMUNITY-ROADMAP.md)

Existing installations should stop the server and back up the local data folder before upgrading. The server creates additional SQLite tables on startup. Keep real personal or confidential data out of this prototype.

## Start on Windows, macOS or Linux

Install Node.js 24 LTS with npm. Extract the ZIP fully and open a terminal in the folder containing package.json. Run each command on a separate line.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000 and choose **Create account**. Use a fictional email and a unique test password of 12–128 characters. Register the second account before inviting it. For the complete rehearsal see [Testing](docs/TESTING.md).

The first command requires Internet access to npm. The second builds React and starts Express on loopback. Stop with Ctrl+C. After building, use npm start to reopen the same database. Rebuild after source edits. npm run preview also uses Express. There is no automatic reload. Use npm and package-lock.json for this build. The original bun.lock is historical.

Optional shell variables are PORT and COMM_DATA. The default database is .community/workspace.sqlite, relative to the project. Keep it outside dist and source control. Use a new empty private folder for each independent rehearsal. Back up with the server stopped. No automatic migration from Cloud SQL or Firebase is performed.

## What to inspect

- [Baseline](docs/BASELINE.md) and [phase report](docs/RELEASE.md)
- [Architecture](docs/ARCHITECTURE.md), [roles](docs/SECURITY_MODEL.md), [threat model](docs/THREAT_MODEL.md) and [cryptography](docs/CRYPTO.md)
- [Historical Phase 1 test output](docs/RESULTS.txt) and [contribution guide](CONTRIBUTING.md)

The original wider application remains in src/App.tsx and its components. The reviewer entry point mounts the focused Community Workspace and Security Vault. Cloud sign-in, Drive, legacy SQL, wellbeing, cloud AI and other experimental screens are disconnected. The guide runs locally. The release checklist covers the work required before any remote deployment. No public licence has been selected.
