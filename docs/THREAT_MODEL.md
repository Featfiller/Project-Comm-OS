# Local trust boundaries

Protect account credentials, membership, invitation recipients, private notes and audit metadata. Trust the machine operator, operating system, Node process and database directory. Treat all browser inputs as untrusted. Use fictional data even on a shared demo machine.

| Scenario | Control | Residual risk |
|---|---|---|
| Unrelated account requests another group's note | Session lookup, membership and scoped resource query | An authorised reader can copy text |
| Member attempts an administrative action | Current role checked in the transaction | Administrators have broad access |
| Wrong person registers a familiar email | Invitation bound to a local account ID | No mailbox ownership proof. Confirm accounts in person |
| Someone changes a historical entry | Sequence, hash and stored head checks | Host operators can replace the database |
| Device or backup lost | Private directory and operator access restrictions | Database contains readable content. Use disk encryption |
| Shared machine or stale tab | Expiring sessions, sign-out and refreshed permissions | Already rendered data remains until refreshed |
| Excessive traffic | Bounded login concurrency and local attempt limit | Shared limits, synchronous database and full chain checks suit small demos only |

Browser and server share one origin. Local HTTP is unencrypted. There is no MFA, password recovery, email delivery, remote revocation notification, retention automation or independent review. A damaged identity chain can prevent login. Preserve the file for investigation and use a separate empty demo directory. Never silently reset audit history.
