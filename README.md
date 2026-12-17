# Community OS · Local governance prototype

A small organisation can decide who may read and change a shared note, then inspect what happened. This reviewer build uses sample accounts on a single machine. No cloud account, API keys, or seeded identities are required.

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
- [Test output](docs/RESULTS.txt) and [contribution guide](CONTRIBUTING.md)

The original wider application remains in src/App.tsx and its components. The reviewer entry point mounts the focused Community Workspace and Security Vault. Cloud sign-in, Drive, legacy SQL, wellbeing, AI and other experimental screens are disconnected. No resources are forwarded to AI. The release checklist covers the work required before any remote deployment. No public licence has been selected.
