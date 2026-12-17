# Community OS · 12-month development plan

This is a proposal for the letter of intent. It makes no claim of funding, eligibility or completed pilots.

## What communities can test today

Run the local server with sample data. In two independent browser profiles, create an owner and a viewer. Invite the viewer twice before accepting. Confirm the second invitation gives immediate feedback. Compare what each profile sees in Goals, Messages and Acti-Roll.

1. Set a monthly organisational target of ten visits and log seven against a past due date. Add a second target and reach it. The owner's Goals page shows both. Before release the viewer sees only the achieved goal.
2. Choose Acti-Roll, select the month, and play or step through the four slides. Explore analytics after the story. Review the graph and suggested follow-up as owner. Release only with the group's agreement. Change the recorded quantity and refresh the viewer to see that affected reports require a fresh review.
3. Try the same exercise under My activity. Personal goals belong to the account within this organisation. Diary entries span the account. No diary or chat text appears in the recap. Use a third account to check direct message boundaries.
4. Open Security Vault as owner. Filter the recent event sample and export the matching rows. Keep exported files private. Inspect Account for local appearance settings.

## Pilot boundaries

- The server runs on loopback. Members must use the same local server. No email delivery, remote conferencing, external AI or Canva account is required. Use fictional identities only.
- Weekly, monthly and annual goals are manually set targets, grouped by due date in UTC. Values show current recorded progress, including later corrections. They are neither historical closing balances nor independently verified outcomes. There is no automatic recurrence.
- The story is an on-demand in-browser animation. Recommendations use fixed rules. No video is rendered. The owner is the initial designated reviewer. Only complete goals appear to ordinary members until a report is released. Releasing an annual report reveals the included monthly figures too. A changed goal invalidates affected releases on subsequent reads. Previously viewed or copied information cannot be recalled.
- Dashboard counts use successful organisation creation, invitation actions, reads, edits, creation and sharing events. They do not measure unique visits or internet traffic. Aggregates can reveal activity in small groups. Diary and message text is excluded from the audit log. Delivery and goal writes are audited as operations. Account-level events are separate from organisation audit views.
- The common room includes earlier messages for new members. Direct threads require current membership. The UI retrieves the latest 80 messages by polling. No automatic message expiry, attachments, moderation or end-to-end encryption. A database operator can inspect content. Removing a member does not erase stored messages. Rejoining restores thread access. Do not use for confidential communications.

## Proposed milestones and evidence

| Month | Work | Evidence to collect |
| --- | --- | --- |
| 1 | Co-design with community groups, keyboard access, screen-reader and low-bandwidth testing. Review dependencies, history, contributor terms and licence before publishing. | Task completion baseline and public issue list with consent |
| 2 | Verified email, resend controls, password recovery, TOTP, single-use recovery codes and session revocation | Tests for expiry, reuse, lockout and recovery |
| 3 | Passkeys with device-local verification, independent audit checkpoints, retention and deletion controls | Cross-browser enrolment and restore exercise |
| 4 | Two-party ownership transfer, revocable successor nomination, review windows and delegated reporting roles | Demonstrate disputed transfer cancellation and continuity without an ownerless group |
| 5 | Accessible collaborative documents, version history, fine-grained permissions, recurring plans and private data portability | Restore earlier revisions and export a member's own information |
| 6 | Threat-model encrypted sharing, key recovery, remote hosting, room moderation and abuse reporting | Independent design review before any sensitive pilot |
| 7 | Multi-room group chat, private messaging across devices and conference pilots with audio-only fallback | Measure delivery and call stability on constrained connections |
| 8 | Noise suppression, captions, background blur and custom backgrounds with device capability checks | Compare speech clarity, CPU use and accessibility on entry-level devices |
| 9 | Community Studio, editable brand kits, avatars, Canva integration subject to approval, slides and templates | Demonstrate export without requiring a paid design account |
| 10 | Optional open-model Comm Guide, sourced research, guided onboarding, permission-limited agent with previews, explicit approval and action history | Test citations, consent, cost limits and unauthorised action refusal |
| 11 | Scheduled Acti-Roll, accessible story reels, optional goal analytics decks, reviewer notification and privacy-preserving live metrics | Validate totals with participants and test withheld results |
| 12 | Community pilots, independent security and accessibility assessment, documentation, sustainability and release | Publish anonymised findings, known limitations and maintenance commitments |

Measure outcomes with participating groups. Track successful onboarding, time to revoke access, ability to understand audit records, reporting effort and completion of self-selected goals. Avoid ranking individuals by message volume. Confirm the specific Mozilla call's eligibility, licensing, budget and evaluation requirements before submission.
