# Permissions

| Capability | Owner | Administrator | Editor | Viewer |
|---|---|---|---|---|
| List members | Yes | Yes | Yes | Yes |
| Invite, remove or reassign Editors and Viewers | Yes | Yes | No | No |
| Appoint or manage Administrators | Yes | No | No | No |
| Inspect organisation audit history | Yes | Yes | No | No |
| Create a note | Yes | Yes | Yes | No |
| Read | All | All | Own or shared | Own or shared |
| Edit | All | All | Own or shared | No |
| Share or revoke | All | All | Own | No |

Only the creator holds Owner. No transfer or removal of that role is supported. Non-members can respond only to their own invitations. Administration grants access to all organisation resources. Revoking a share removes that explicit grant only. A demoted member retains earlier explicit shares and ownership. Remove a member to clear received shares and transfer their resources to the Owner. Demoting or removing an administrator cancels invitations they issued.

# Verification

Each organisation has its own ordered SHA-256 chain. Identity events are separate in scope zero and unavailable to organisation administrators. Each event includes scope, sequence, server time, actor ID if known, action, target, outcome and previous digest. The event ID is the scope and sequence pair. No note text or passwords are included. A separate head row records length and digest. Verification recomputes the chain in sequence order. SQLite triggers reject ordinary edits and deletion. The server refuses appends to a damaged chain. The Vault shows the latest 100 events from the verified snapshot and checks modified copies in memory. Viewing a valid report generates a new event after the snapshot.

A complete rewrite of both history and checkpoint or a database rollback can evade detection. No external timestamping, immutable storage or independent signature is claimed.
