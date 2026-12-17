# Reviewer rehearsal · 5–10 minutes

Start the server as shown in README.md. Use two browser profiles or a normal and private window. Tabs in one profile share the same session. Use fictional email addresses and no personal content.

1. Create accounts A and B. Sign out of A and sign back in. Select Organisations and create a group. A becomes Owner.
2. In Members, invite registered B as Editor. In B, open Organisations and Refresh. Accept the invitation.
3. A refreshes Members and changes B to Viewer. B refreshes and opens the group. The displayed role should change.
4. A creates a note under Resources. Before sharing, B should see no note. A selects Share beside B. B refreshes, opens the note and chooses Try restricted save. Expect a denial and unchanged text.
5. A opens Security Vault. Find the denied edit and B's account number. Choose Verify again. Read the stored-history result and the checks on modified, missing and reordered copies.
6. A opens the resource and revokes B's share. B refreshes the open resource. Expect an access message and no note.
7. Register C in a separate profile. C has no membership. Run the integration suite to confirm the server rejects C's direct requests even with known IDs.

## Reproduce the evidence

Run from the extracted root with Node 24 after npm ci.

```sh
npm run lint
npm test
npm run build
```

- tests/workflow.test.ts runs HTTP requests in isolated local services. It checks accounts, membership, role changes, resource scope, denial, removal and reopening a temporary file.
- tests/audit.test.ts exercises controlled corruption against disposable databases. Run node --test tests/audit.test.ts for a short demonstration of detection. No real workspace is modified.
- tests/crypto.test.ts tests Web Crypto primitives in Node. It makes no claims about saved workspace encryption.

See RESULTS.txt for the local run. Browser rehearsal used Chromium with separate accounts, including narrow and desktop layouts. A second run captured the PDF using Viewer at invitation time. The role reassignment path was exercised over HTTP. Browser checks are manual to reproduce. No hosted service, Windows runtime, third-party identity provider, external audit or CI runner was tested.
