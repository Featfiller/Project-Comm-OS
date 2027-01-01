import type { Topic } from './schema.ts';

// Only one answer to each of these questions is visible for a given role.
const inviteQuestions = [
  'How do I invite someone?', 'How do I add a new member?', 'Can I invite a teammate by email?',
  'Where is the invite member button?', 'How do I send an invitation?', 'Who can invite people?',
  'How do I add a friend to the group?', 'How do I invite somebody?'
];
const pendingQuestions = [
  'How do I withdraw a pending invitation?', 'Can I cancel an invite?', 'Where are sent invitations?',
  'How can I change the role on a pending invite?', 'Can I resend an invitation?', 'Where can I see pending invitations?'
];
const roleQuestions = [
  'How do I change a member’s role?', 'Can I promote a viewer to editor?', 'Who can appoint an administrator?',
  'How do I demote an admin?', 'Can I give someone editing permissions?', 'How do I change member permissions?',
  'How do I make somebody an admin?'
];
const createQuestions = [
  'How do I create a resource?', 'Can I add a document?', 'Where is New resource?',
  'How do I write a shared note?', 'How much text can a resource hold?'
];
const editQuestions = [
  'How can I edit a shared resource?', 'Why can’t I save changes?', 'Who can edit documents?',
  'How do I rename a resource?', 'Can I update a note?', 'What is Try restricted save?'
];
const shareQuestions = [
  'How do I share a note?', 'How can I share a resource?', 'Can I grant document access?',
  'Why is the Share button missing?', 'How do I give someone read access?', 'Can an editor share a document?',
  'How do I share a doc?'
];
const vaultQuestions = [
  'How do I check history?', 'Where can I see the audit log?', 'Who can inspect the audit trail?',
  'How can I verify the audit chain?', 'Who edited a resource?', 'How does Security Vault work?',
  'Where can I see who viewed a note?'
];

export const access: Topic[] = [
  {
    id: 'role-list', page: 'Members', title: 'Compare member roles',
    text: 'Every member can message the group, keep a diary and set personal goals. The organisation role determines what you can change for other people.',
    steps: [
      'The Owner manages membership, resources, audit history, organisation goals and publication of reviewed reports.',
      'Administrators can manage Editors and Viewers, work with all resources and inspect audit history.',
      'Editors can create resources, manage access to their own items and edit items shared with them.',
      'Viewers can read items available to them. Ask a manager if you need editing rights.'
    ],
    questions: ['What roles are there?', 'What can each role do?', 'How are editors different from viewers?', 'What can an admin do?', 'What are the permission levels?', 'What rights do owners have?'],
    next: 'role-change'
  },
  {
    id: 'denied', page: 'Members', title: 'Troubleshoot an access denial',
    text: 'Check the account and selected organisation, then choose Refresh. A change in membership, role or sharing can affect access immediately.',
    steps: [
      'Open Members and find the row marked (you). Check your role and permissions.',
      'For a missing resource, ask its owner or an organisation manager to check your share.',
      'For other restricted tasks, use the Role filter to find the Owner or an Administrator. Contact them directly in Messages with the task and approximate time. Leave out sensitive details.'
    ],
    questions: ['Why was my access denied?', 'Permission denied', 'Why is a button missing?', 'How do I contact the administrator?', 'I lost access', 'Where can I get permission?'],
    next: 'role-list'
  },
  {
    id: 'resource-limits', page: 'Resources', title: 'Resource formats and deletion',
    text: 'Resources stores a title and plain text. This version has no file upload, PDF reader, folder tree, version recovery or Delete resource button. Use New resource to write or paste sample text if your role allows it.',
    steps: ['To stop sharing a resource with a particular person, check Resource access on that resource. Removing a share cannot recall a copy.', 'For sensitive content, contact the operator of this local installation.'],
    questions: ['Can I delete a document?', 'How do I upload a PDF?', 'Can I add a photo?', 'Can I attach a spreadsheet?', 'How do I restore a previous version?', 'Can I make folders?', 'How do I delete a resource?'],
    next: 'resource-access'
  },
  {
    id: 'members', page: 'Members', title: 'Find a member or an administrator',
    text: 'Members lists people in the selected organisation. Each row shows a name, account number, role and permission summary.',
    steps: [
      'Type part of the display name in Search members or choose a Role filter such as Owner.',
      'If someone is missing, clear the search, select All roles and choose Refresh. A person with a pending invitation only appears here after accepting.'
    ],
    questions: [
      'Where can I find my team members?', 'How do I search members by name?', 'Who is the owner?',
      'How can I find an administrator?', 'How do I filter people by role?', 'Why is a member missing?'
    ]
  },
  {
    id: 'invite', page: 'Members', title: 'Invite a member', roles: ['Owner', 'Administrator'],
    text: 'Ask the person to register on this local server first. Invitations appear inside Community OS. No email is sent.',
    steps: [
      'Confirm the registered address with the person. The prototype does not verify email ownership.',
      'Open Members, enter the address under Member email and choose Viewer or Editor. Only the Owner can also choose Administrator.',
      'Select Invite member. Ask the recipient to open Organisations, choose Refresh and accept the invitation.'
    ],
    questions: inviteQuestions, next: 'pending'
  },
  {
    id: 'invite-help', page: 'Members', title: 'Request an invitation for a teammate', roles: ['Editor', 'Viewer'],
    text: 'Only the Owner or an Administrator can invite people. Ask your teammate to register on this local server first. In Members, filter by Owner or Administrator and ask one of them to send the invitation. Your teammate can check Organisations for it.',
    questions: inviteQuestions, next: 'members'
  },
  {
    id: 'pending', page: 'Members', title: 'Manage pending invitations', roles: ['Owner', 'Administrator'],
    text: 'The Owner can review all pending invitations. Administrators can review and withdraw only the invitations they sent.',
    steps: [
      'Open Members and find the person and proposed role below the invitation form.',
      'To cancel, choose Withdraw and confirm. To correct the role, send a fresh invitation with the intended role.',
      'If the person has already accepted, find them in the member list to review their role instead.'
    ],
    questions: pendingQuestions, next: 'invite'
  },
  {
    id: 'pending-help', page: 'Members', title: 'Get help with a pending invitation', roles: ['Editor', 'Viewer'],
    text: 'Ask the Owner or the Administrator who invited the person to check or withdraw the pending invitation. You can find them using the Role filter on Members. To respond to an invitation addressed to you, open Organisations.',
    questions: pendingQuestions, next: 'members'
  },
  {
    id: 'invite-error', page: 'Members', title: 'Resolve an invitation error',
    text: 'Each organisation can have only one pending invitation for a given account. A duplicate attempt leaves the original invitation in place.',
    steps: [
      'If registration is required, check the spelling and confirm the person registered on the same server.',
      'If an invitation is already pending, ask the recipient to refresh Organisations. The Owner or the original sender can check it in Members.',
      'If the account is already a member, search Members for its display name and check its role.'
    ],
    questions: [
      'Why did my invitation fail?', 'An invitation is already pending', 'Why can’t I invite the same person twice?',
      'What does already a member mean?', 'Why does it say register first?', 'How do I fix a duplicate invite?'
    ],
    next: 'members'
  },
  {
    id: 'role-change', page: 'Members', title: 'Change a member’s role', roles: ['Owner', 'Administrator'],
    text: 'The Owner can manage Administrators, Editors and Viewers. Administrators can change Editors and Viewers only. The Owner role is fixed.',
    steps: [
      'Open Members and confirm the person’s account number. Changing the role selector saves immediately.',
      'Choose the new role beside the name. Ask the person to refresh.',
      'Review their resource access too. Existing shares and ownership survive a role change. Demoting an Administrator cancels their pending invitations.'
    ],
    questions: roleQuestions, next: 'resource-access'
  },
  {
    id: 'role-help', page: 'Members', title: 'Request a change of role', roles: ['Editor', 'Viewer'],
    text: 'You cannot change roles yourself. Use Members to find the Owner or an Administrator. Either can manage Editors and Viewers. Only the Owner can appoint or manage Administrators. After a change, choose Refresh to see the updated permissions.',
    questions: roleQuestions, next: 'members'
  },
  {
    id: 'remove-member', page: 'Members', title: 'Remove a member and check their resources',
    text: 'Removing someone clears their received shares, cancels invitations they sent and transfers their resources to the organisation Owner. It does not delete the account or erase copies they already have.',
    steps: [
      'Ask the Owner or an Administrator to handle removal. Only the Owner can remove an Administrator. The Owner cannot be removed.',
      'If authorised, open Members, check the account number, select Remove beside the person and confirm.'
    ],
    questions: [
      'How do I remove a member?', 'Can I kick someone out of the organisation?',
      'What happens to documents when a member is removed?', 'Can an administrator remove another admin?',
      'What happens to shares after removal?'
    ],
    next: 'resource-access'
  },
  {
    id: 'resource-find', page: 'Resources', title: 'Find a resource or request access',
    text: 'Resources lists items you can open in this organisation. Search checks the title and owner’s display name.',
    steps: [
      'Select All resources if a note is open. Save any changes first.',
      'Clear Search resources, check the selected organisation and choose Refresh. Try part of the title or owner’s name.',
      'Still missing? Ask the resource owner or an organisation manager to check sharing. Refresh after they grant access.'
    ],
    questions: [
      'How do I find a resource?', 'Why can’t I see a shared document?', 'Where are my saved notes?',
      'How do I search resources by owner?', 'Resource not available to this account', 'How do I request access to a file?'
    ],
    next: 'resource-access'
  },
  {
    id: 'resource-create', page: 'Resources', title: 'Create a text resource', roles: ['Owner', 'Administrator', 'Editor'],
    text: 'The organisation Owner and Administrators can open all resources. Use sample content and keep confidential details out of the prototype.',
    steps: [
      'Open Resources and choose New resource.',
      'Enter a title of up to 150 characters. Choose a template or write up to 20,000 characters in Content.',
      'Select Create resource. Open Resource access below the saved note to review sharing.'
    ],
    questions: createQuestions, next: 'share'
  },
  {
    id: 'resource-create-help', page: 'Resources', title: 'Request permission to create resources', roles: ['Viewer'],
    text: 'Viewers can open resources they own or receive. To create a text resource, ask the Owner or an Administrator for the Editor role. After the change, refresh Resources and look for New resource. A title can have 150 characters and the content can have 20,000.',
    questions: createQuestions, next: 'role-help'
  },
  {
    id: 'templates', page: 'Resources', title: 'Start with a template and preview text',
    text: 'When you have editing rights, the resource form offers Meeting notes, Fellowship brief, Community project, Weekly update and Story outline. Viewers need an Editor role to use the form.',
    steps: [
      'In a new or editable resource, use Start from a template. If your draft already has text, confirm only if you want to replace it.',
      'Edit Content, check the word and character counts, then select Preview text. Close preview to return to editing.',
      'Select Create resource or Save changes to keep your work.'
    ],
    questions: [
      'How do I use a resource template?', 'Where is the meeting notes template?', 'Can I preview my text?',
      'How do I check the word count?', 'Is there a weekly update or fellowship brief template?'
    ]
  },
  {
    id: 'resource-edit', page: 'Resources', title: 'Edit a resource and save changes', roles: ['Owner', 'Administrator', 'Editor'],
    text: 'Owners and Administrators can edit every resource in their organisation. Editors can edit their own and shared items. Try restricted save is a Viewer test that should be denied.',
    steps: [
      'Open Resources and select a title. Edit Title or Content, then choose Save changes before navigating or changing access.',
      'If a save fails, check for a blank title or more than 20,000 characters of content. If your access changed, ask the owner to check your permissions before refreshing.'
    ],
    questions: editQuestions, next: 'share'
  },
  {
    id: 'resource-edit-help', page: 'Resources', title: 'Why a Viewer cannot save edits', roles: ['Viewer'],
    text: 'Your Viewer role gives read access. Try restricted save tests the permission check with the same text. The server should reject it and leave the document unchanged. Ask the Owner or an Administrator about becoming an Editor if you need to make changes.',
    questions: editQuestions, next: 'role-help'
  },
  {
    id: 'resource-access', page: 'Resources', title: 'Check who can read a resource',
    text: 'The resource owner, organisation Owner and Administrators have automatic access. Other Editors and Viewers need an explicit share. Editors can edit a shared resource. Viewers can only read it.',
    steps: [
      'Open the document in Resources and check Owned by.',
      'Look under Resource access for Shared or No access beside eligible members. Someone with automatic access does not need a Share button.'
    ],
    questions: [
      'Who can see my resources?', 'Are my documents private?', 'Who has access to this note?',
      'Can an administrator read all resources?', 'Why does someone already have access?',
      'What is the difference between shared and no access?'
    ]
  },
  {
    id: 'share', page: 'Resources', title: 'Share a resource with a member', roles: ['Owner', 'Administrator', 'Editor'],
    text: 'Owners and Administrators can share any resource. Editors can share only resources they own. If you can edit a note but cannot share it, ask its owner or an organisation manager.',
    steps: [
      'Open the item in Resources and save any edits.',
      'In Resource access, find an Editor or Viewer by name and account number. Choose Share and check that the label changes to Shared.',
      'Ask the recipient to refresh Resources. Viewers can read the item and Editors can also change it.'
    ],
    questions: shareQuestions, next: 'revoke'
  },
  {
    id: 'share-help', page: 'Resources', title: 'Ask someone to share a resource', roles: ['Viewer'],
    text: 'Viewers cannot grant access. An Editor who owns the resource, the organisation Owner or an Administrator can share it. Find the owner on the note and ask them to check the recipient’s membership and role before sharing.',
    questions: shareQuestions, next: 'resource-access'
  },
  {
    id: 'revoke', page: 'Resources', title: 'Revoke a resource share',
    text: 'Revoking removes an explicit share. It cannot remove access granted by ownership or administration, or recall text someone already copied.',
    steps: [
      'The organisation Owner, an Administrator or the Editor who owns the resource can revoke a share. Other members can ask one of them to help.',
      'Open Resources, choose the document and save any edits. Under Resource access, select Revoke beside the intended account.',
      'Check for No access. An open tab can still show previously loaded content until refreshed.'
    ],
    questions: [
      'How do I revoke access?', 'How do I stop sharing a note?', 'Can I unshare a document?',
      'Why can someone still see a revoked resource?', 'How do I remove someone’s access to a file?',
      'How can I undo a share?'
    ],
    next: 'resource-access'
  },
  {
    id: 'vault', page: 'Security Vault', title: 'Verify organisation history', roles: ['Owner', 'Administrator'],
    text: 'Security Vault verifies the selected organisation’s audit history against its local checkpoint. The recent list shows up to 100 events. Verification covers the full chain.',
    steps: [
      'Open Security Vault. Read the verification result and checks. The modified, missing and reordered event tests use copies only.',
      'Use Recent events to check account numbers, actions, targets and outcomes. Select Verify again for a fresh snapshot.',
      'Viewing a valid report creates an event after the snapshot, so the count can increase on the next check.'
    ],
    questions: vaultQuestions, next: 'audit-filter'
  },
  {
    id: 'vault-help', page: 'Security Vault', title: 'Who can inspect the audit trail?', roles: ['Editor', 'Viewer'],
    text: 'Security Vault shows your organisation and permissions. Only the Owner and Administrators can verify the chain, inspect recent events or export a CSV. Ask one of them to review a specific action and approximate date. Leave private document text out of the request.',
    questions: [...vaultQuestions.slice(0, 4), 'How do I export audit events to CSV?', 'How do I filter denied events?', 'Who edited or viewed a resource?'],
    next: 'members'
  },
  {
    id: 'audit-filter', page: 'Security Vault', title: 'Filter recent audit events', roles: ['Owner', 'Administrator'],
    text: 'Filters apply to the latest 100 organisation events. The denied count above the filters describes the whole sample. Account events such as logins belong to a separate history.',
    steps: [
      'In Security Vault, scroll to Recent events. Search by member name, action or target.',
      'Choose success or denied in Outcome. Date uses UTC even if event times appear in local time.',
      'Clear the search and date and choose All outcomes to see the full sample again.'
    ],
    questions: [
      'How do I filter denied events?', 'Where are recent events?', 'Can I search the audit trail by date?',
      'Why are older events missing?', 'How do I find failed saves?', 'Why are login events missing?'
    ],
    next: 'audit-export'
  },
  {
    id: 'audit-export', page: 'Security Vault', title: 'Export matching events to CSV', roles: ['Owner', 'Administrator'],
    text: 'The export contains matching recent rows with sequence, UTC time, account ID, action, target and result. It can include sensitive account and activity information.',
    steps: [
      'Open Security Vault and filter Recent events as needed.',
      'Check the number of rows on the Export button. Select it to download recent-events.csv and keep the file private.'
    ],
    questions: [
      'How do I export audit events to CSV?', 'Can I download the audit log?', 'Where is the CSV export button?',
      'Does exporting include the full history?', 'What fields are in recent-events.csv?'
    ]
  },
  {
    id: 'audit-failure', page: 'Security Vault', title: 'Handle a failed audit check',
    text: 'A failed check means the stored history did not pass verification. The server pauses changes that need an entry in that chain. Even a passing check relies on the local database and its checkpoint.',
    steps: [
      'Stop trying to save changes. Notify the organisation Owner and the person who runs the server.',
      'Ask the operator to preserve the database for investigation. Do not delete or reset history to clear the warning.'
    ],
    questions: [
      'What does audit verification failed mean?', 'Why are changes paused?', 'What if the audit chain is damaged?',
      'What should I do if the checkpoint fails?', 'Why did verification fail?'
    ]
  }
];
