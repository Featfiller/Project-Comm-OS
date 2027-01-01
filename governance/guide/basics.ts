import type { Topic } from './schema.ts';

export const basics: Topic[] = [
  {
    id: 'start', page: 'Organisations', title: 'Get started with Community OS',
    text: 'Start with an organisation. It brings your group’s members, goals, messages and shared work together. Use sample data in this local prototype.',
    steps: [
      'For an existing group, open Organisations and accept its invitation. To lead a new group, create an organisation instead.',
      'Select your organisation to open Home. Your role determines what you can change.',
      'Try a personal goal, send a message or open Resources to see work you have access to.'
    ],
    questions: ['Where should I start?', 'What is Community OS?', 'I am new here', 'How does Comm OS work?', 'How do I use Comm OS?', 'Give me a tour', 'Set up my workspace'],
    next: 'create-org'
  },
  {
    id: 'create-org', page: 'Organisations', title: 'Create an organisation',
    text: 'Under Organisations, enter a name in Create an organisation and select Create organisation. A name can have up to 100 characters. You become that group’s Owner.',
    steps: ['Check the selected organisation before adding people.', 'Ask each person to register on this same installation. Then invite them from Members.'],
    questions: ['How do I create an organisation?', 'How do I start a community?', 'Create a group', 'How can I set up a new workspace?', 'Can I own multiple organizations?'],
    next: 'invite'
  },
  {
    id: 'join', page: 'Organisations', title: 'Join a group or decline an invitation',
    text: 'Invitations appear inside Community OS. The local prototype does not send email.',
    steps: ['Register on the same installation and give the group’s Owner or Administrator the test email you used.',
      'Open Organisations and choose Refresh. Check the group name and role under Invitations.',
      'Select Accept to join, then open the group. Decline removes this invitation. A manager can invite you again.'],
    questions: ['How do I join an organisation?', 'Where are my invitations?', 'How do I accept an invite?', 'I did not get an invitation email', 'Decline a pending invite', 'Why can’t I see my group?'],
    next: 'switch'
  },
  {
    id: 'switch', page: 'Organisations', title: 'Switch communities',
    text: 'Use Switch organisation above the navigation or open a group from Your organisations. This takes you to its Home. Save unfinished edits first. Roles, resources, messages and goals can differ between groups. Your diary follows your account.',
    questions: ['How do I switch organisations?', 'Change community', 'Where are my teams?', 'Open another group', 'Move between workspaces', 'How do I see my groups?']
  },
  {
    id: 'profile', page: 'Account', title: 'Update your profile',
    text: 'Select your name in the header to open Account. Enter a display name of up to 80 characters and select Save profile. Your account number and sign-in email are shown here. Email changes are unavailable in this version.',
    questions: ['How do I change my name?', 'Edit my profile', 'Where is my account number?', 'Update my email address', 'Where are my settings?'],
    next: 'appearance'
  },
  {
    id: 'appearance', page: 'Account', title: 'Adjust appearance and reading size',
    text: 'Open your name → Account → Appearance. Lighting offers System, Light and Dark. You can also change Typeface, Reading size, Accent and the colour of your initial avatar. Custom logo uploads are unavailable. Settings are saved for this account in this browser.',
    questions: ['How do I turn on dark mode?', 'Change my theme', 'Make the text bigger', 'Can I change the font?', 'Change avatar colour', 'Adjust appearance', 'Where is lighting?', 'How can I add my own logo?']
  },
  {
    id: 'sign-in', page: 'Account', title: 'Sign in and switch accounts',
    text: 'Use Sign out in the header to end this session. At the welcome screen, sign in with your test email and password or choose Create account. Each test user needs a different email. Sessions expire after eight hours.',
    steps: ['For two simultaneous test accounts, use separate browser profiles connected to the same local installation.', 'If another tab changed accounts, refresh and check the account name before continuing.'],
    questions: ['How do I log out?', 'How do I create an account?', 'Why was I signed out?', 'Switch accounts', 'How long does a session last?', 'How do I sign in?', 'Account changed error']
  },
  {
    id: 'password', page: 'Account', title: 'Password and sign-in limits',
    text: 'Use a unique test password of 12 to 128 characters. This prototype has no password reset, identity verification, passkeys or two-factor sign-in. Check the address you registered and the installation you opened. Never paste a password or verification code here.',
    questions: ['I forgot my password', 'Change my password', 'Do you support MFA?', 'Where is email verification?', 'Set up two factor authentication', 'Why is my login failing?', 'How do I reset my password?']
  },
  {
    id: 'storage', page: 'Account', title: 'How local data is stored',
    text: 'The app runs on one computer. Data stays in a local SQLite database. The database file is unencrypted, and its operator can inspect stored content. Use fictional test data. For a backup, the operator should stop the server and copy the private data folder before upgrading.',
    questions: ['Where is my data stored?', 'Is my data encrypted?', 'How do I back up Comm OS?', 'Is it safe to use real information?', 'Does this sync with the cloud?', 'Is my data private?']
  },
  {
    id: 'close-account', page: 'Account', title: 'Sign out and account removal',
    text: 'Sign out ends the current session. Community OS has no self-service account deletion or account export in this version. A manager removing you from one organisation does not delete your account or your personal diary. Ask the local operator about stored information.',
    questions: ['Can I delete my account?', 'How do I close my profile?', 'Can I download all my data?', 'Does signing out delete my data?', 'Can I erase my account?'],
    next: 'storage'
  },
  {
    id: 'guide', page: 'Comm Guide', title: 'What the guide can do',
    text: 'Ask about a screen or a task. I can explain permissions, check visible counts and find resource titles in your selected organisation. Use an Open button to continue in the app. I cannot make changes, search private conversations or read diary entries.',
    steps: ['Try “How many members do we have?” or “Find resource: meeting notes”.', 'Try “What next?” for a related step. Clear chat removes the on-screen conversation.'],
    questions: ['What can you do?', 'Who are you?', 'How do I use Comm Guide?', 'What is OmniGuide?', 'Can you perform actions for me?', 'What do you know about me?', 'Where can I get help?']
  },
  {
    id: 'limits', page: 'Comm Guide', title: 'Features outside this release',
    text: 'This local release has no voice or video calls, Canva integration, marketplace, cloud file sync or autonomous agents. Use Messages for text conversations, Resources for shared text and Acti-Roll for an in-app recap. The app cannot export a video or generate a slide deck.',
    questions: ['Can I make video calls?', 'How do I connect Canva?', 'Can I export a video?', 'Is there a marketplace?', 'Can I connect Google Drive?', 'Can I set up a conference call?', 'Can you generate slides?']
  },
  {
    id: 'ownership', page: 'Members', title: 'Ownership and leaving an organisation',
    text: 'The creator remains the Owner. This release does not support ownership transfer, successor selection, deleting an organisation or a self-service Leave button. Other members can ask an authorised manager for removal. Their resources pass to the Owner.',
    questions: ['Can I transfer ownership?', 'How do I leave a community?', 'Who can replace the owner?', 'How do I delete an organisation?', 'Can I nominate a successor?', 'Can I promote someone to owner?']
  }
];
