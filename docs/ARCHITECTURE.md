# Architecture

React 19 and TypeScript use the existing Vite, Tailwind and Lucide setup. src/main.tsx mounts Governance.tsx. The browser checks its session before loading organisations and refreshes data on navigation. Changes by other users require Refresh. The role display is a convenience. The server decides every operation.

server.ts starts a loopback-only Express service for dist and a JSON POST API at /api/{action}. governance/api.ts limits the body size, checks host and browser origin, and resolves the opaque cookie against a session digest. Passwords use Node scrypt with independent random salts. Successful login issues a random 32-byte cookie (HttpOnly, SameSite Strict, eight hours). Signing out deletes its row. Profile edits update only the current display name.

Node 24 built-in SQLite owns users, sessions, orgs, members, invites, resources, shares, audit_events and audit_heads. Initialisation creates the schema for a fresh local file. Foreign keys tie resource owners and share recipients to the same organisation. The workspace module evaluates membership and role from that database on every operation. Invitations identify registered accounts. Email is a local label without mailbox verification.

A synchronous write transaction encloses the decision, changes and audit append. Password derivation precedes the transaction. A rejected change rolls back before a separate denial event commits. Only the server selects the operation labels and event sequence. Ordinary home, session and successful overview polls are omitted. Resource reads are recorded. Invalid JSON, rate limits and unknown routes are outside the event stream.

The previous Express implementation remains in Git history. Its endpoints are not mounted. The original Firebase configuration values were removed from this copy. firestore.rules denies client access if deployed separately. No rules were deployed. Applying these rules to an existing project could interrupt older clients. Legacy Firebase and Drizzle sources have no authority in this build.
