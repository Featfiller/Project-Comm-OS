import type { Topic } from './schema.ts';

export const activity: Topic[] = [
  {
    id: 'home', page: 'Home', title: 'Read your dashboard',
    text: 'Home shows the selected organisation. Open a tile to see members, resources you can access, goals reached or the activity recap. Plan a goal and Write a reflection are shortcuts to Goals and Diary.',
    steps: [
      'Check the organisation name before comparing numbers.',
      'Select Refresh for updated member and resource counts. The activity chart checks for updates every 20 seconds while the page is visible.'
    ],
    questions: [
      'What can I do on Home?', 'What do the dashboard tiles show?', 'Where is the community overview?',
      'Why are my dashboard counts out of date?', 'How often does the Home screen refresh?', 'How do I refresh the member count?'
    ],
    next: 'activity-counts'
  },
  {
    id: 'activity-counts', page: 'Home', title: 'Understand recorded actions',
    text: 'Activity counts successful resource creations, edits, reads, shares and revocations, plus organisation creation, invitations and responses. This explains why the total can exceed the sum of reads, edits and creations. Repeat actions count separately.',
    steps: [
      'Read Activity this month by day in UTC. Peak is the largest daily count.',
      'Use Acti-Roll for another month or year. The totals exclude messages, diary entries and goal updates. They cannot tell you how many unique people visited.'
    ],
    questions: [
      'What counts as a recorded action?', 'Why do the activity numbers not add up?', 'What do the bars on Home mean?',
      'Does the dashboard track traffic or unique visitors?', 'Are messages included in activity totals?', 'What does Peak mean?'
    ],
    next: 'acti-roll'
  },
  {
    id: 'personal-goal', page: 'Goals', title: 'Set a personal goal',
    text: 'Every member can track personal goals. Only you can see yours through the app, within the organisation where you added them.',
    steps: [
      'Open Goals. Set Perspective to My activity and choose a month or year.',
      'Enter a Goal name of up to 150 characters. Pick Weekly, Monthly or Annual under Planning cycle.',
      'Set Target quantity to a whole number from 1 to 1 billion. Pick a Due date inside the selected period and choose Add goal.'
    ],
    questions: [
      'How do I track a goal?', 'How do I add a personal goal?', 'How do I create a goal?',
      'Can a viewer set goals?', 'Who can see my personal goals?', 'What is a target quantity?', 'How do I set goals?'
    ],
    next: 'progress'
  },
  {
    id: 'organisation-goal', page: 'Goals', title: 'Plan an organisation goal',
    text: 'Only the Owner can add or update organisation targets. Administrators, Editors and Viewers can switch to My activity to work on personal goals.',
    steps: [
      'As Owner, open Goals, set Perspective to Organisation and choose the period.',
      'Enter the goal name, planning cycle, target quantity and a due date in that period. Choose Add goal.',
      'Review the report again if you had already shared it. A new goal withdraws the affected monthly and annual releases.'
    ],
    questions: [
      'How do we set a team goal?', 'Who can manage organisation targets?', 'Can an administrator create community goals?',
      'Why is the Add goal button missing?', 'How do I create an organizational goal?', 'Who can update group targets?'
    ],
    next: 'progress'
  },
  {
    id: 'progress', page: 'Goals', title: 'Update goal progress',
    text: 'Record the total achieved so far. For example, if you had reached 3 and completed 2 more, enter 5. A goal counts as reached once the total meets or exceeds the target.',
    steps: [
      'In Goals choose the perspective and period for your goal. Only the Owner can update organisation progress.',
      'Enter a whole number from 0 to 1 billion under Achieved and select Update progress. You can correct the value the same way.',
      'If the goal changed or became unavailable, refresh and check the latest value before trying again. The app offers no control to rename or delete a goal.'
    ],
    questions: [
      'How do I update progress on a goal?', 'Should I enter my total or just the increase?', 'How can I correct the achieved quantity?',
      'How do I mark a goal complete?', 'Why does it say goal changed or unavailable?', 'Can I edit or delete a goal?', 'What counts as a goal reached?'
    ],
    next: 'acti-roll'
  },
  {
    id: 'goal-period', page: 'Goals', title: 'Match the due date to the period',
    text: 'Goals are grouped by due date. Planning cycle labels a weekly, monthly or annual target. Each goal is entered manually and does not repeat automatically.',
    steps: [
      'Choose Period, then Monthly and a month, or Annual and a year.',
      'Choose a due date in that period. A weekly goal due next month belongs in next month’s view.'
    ],
    questions: [
      'How do I set up weekly goals?', 'Why is my due date rejected?', 'Do goals repeat automatically?',
      'Can I set recurring targets?', 'What is the difference between planning cycle and period?', 'How do I change the month or year for goals?'
    ],
    next: 'personal-goal'
  },
  {
    id: 'missing-goals', page: 'Goals', title: 'Find missing or incomplete goals',
    text: 'Before an Owner shares the full report, other members see only completed organisation goals for that period. A blank list can mean there are no completed goals to display.',
    steps: [
      'Check the organisation, then choose My activity for personal goals or Organisation for team goals.',
      'Select the month or year containing the due date. Refresh after changes. Ask the Owner whether the report for that period has been shared.'
    ],
    questions: [
      'Why can I only see completed goals?', 'Where did my goals go?', 'Why are team targets hidden?',
      'I cannot see unfinished goals', 'Why does it say no goals to display?', 'Why are my goals missing?'
    ],
    next: 'goal-period'
  },
  {
    id: 'diary', page: 'Diary', title: 'Write a diary entry',
    text: 'Open Diary or choose Write a reflection on Home. Entries are listed by entry date, most recent first.',
    steps: [
      'Select an Entry date and type a Reflection of up to 4,000 characters. Keep it to sample information.',
      'Choose Save entry. Look for Entry saved and check the date in the list below.'
    ],
    questions: [
      'How do I write a diary entry?', 'Where do I save a reflection?', 'How do I create a journal entry?',
      'Can I record a reflection for another date?', 'What is the character limit for diary entries?', 'How do I find an old diary note?'
    ],
    next: 'diary-privacy'
  },
  {
    id: 'diary-privacy', page: 'Diary', title: 'Who can see your diary',
    text: 'Your diary follows your account across organisations. Switching organisations keeps the same entries visible to you. Other members, including Owners, cannot open them through the app. Acti-Roll excludes diary text. The local database is unencrypted, so avoid confidential details.',
    questions: [
      'Who can read my diary?', 'Are my journal entries private?', 'Why do I see my diary in another organisation?',
      'Can the owner see my reflections?', 'Is my diary included in Acti-Roll?', 'Are my diary notes encrypted?'
    ]
  },
  {
    id: 'delete-entry', page: 'Diary', title: 'Delete or correct a diary entry',
    text: 'The app offers permanent deletion with a confirmation prompt. There is no undo or in-place edit.',
    steps: [
      'To correct an entry, first save a replacement with the desired date and text.',
      'Find the original in Diary, check the text and date, then choose Delete entry. Confirm only if you want to remove it permanently.'
    ],
    questions: [
      'How can I delete a diary entry?', 'Can I edit a reflection?', 'Can I restore a deleted journal entry?',
      'How do I remove a diary note?', 'How do I fix a typo in my diary?'
    ]
  },
  {
    id: 'room', page: 'Messages', title: 'Send a message to everyone',
    text: 'Each organisation has a shared room. Current members and people who join later can read earlier room messages.',
    steps: [
      'Open Messages and select Everyone in your organisation under Conversation.',
      'Check the audience, type up to 2,000 characters into Room message and choose Send message. Keep confidential details out of the room.'
    ],
    questions: [
      'How do I send a group message?', 'Where is the common room?', 'Can I chat with the whole community?',
      'How do I post a room message?', 'How do I switch back to everyone?', 'Can new members see older room messages?'
    ],
    next: 'direct-message'
  },
  {
    id: 'direct-message', page: 'Messages', title: 'Send a direct message',
    text: 'Direct conversations are between two current members of the same organisation.',
    steps: [
      'Open Messages. Under Conversation choose Direct beside the member’s name. Check the account number if names look alike.',
      'Confirm the field reads Direct message. Enter up to 2,000 characters and select Send message.'
    ],
    questions: [
      'How do I send a direct message?', 'How do I DM someone?', 'Where do I start a private chat?',
      'Can I message just one person?', 'How do I select a recipient?', 'Can I send a message to someone in another organisation?'
    ],
    next: 'message-privacy'
  },
  {
    id: 'message-privacy', page: 'Messages', title: 'Check message privacy',
    text: 'The room is visible to current and future organisation members. In the app, only the two participants can open a direct thread while both are members. A database operator can read stored messages. There is no end-to-end encryption.',
    steps: [
      'Check Conversation before sending. Choose Direct for one person or Everyone for the room.',
      'Keep sensitive information out of both. Removing a member leaves the messages in storage. Rejoining can restore access to earlier conversations.'
    ],
    questions: [
      'Who can see my messages?', 'Can an administrator read my DMs?', 'Are private chats encrypted?',
      'Does removing a member erase their messages?', 'Who can read a direct conversation?', 'Are DMs private?'
    ]
  },
  {
    id: 'missing-messages', page: 'Messages', title: 'Find a missing conversation',
    text: 'Messages shows the latest 80 messages in the selected conversation. There is no older-history control. While this page is visible, it checks for updates every four seconds.',
    steps: [
      'Check the selected organisation and Conversation. Switch between Everyone and the correct Direct thread.',
      'If a recipient is missing, select Refresh and check Members. A direct thread requires both people to be current members.'
    ],
    questions: [
      'Why are older messages missing?', 'How do I load chat history?', 'Why is my DM recipient missing?',
      'How often do messages refresh?', 'Why is chat not updating?', 'Why does it say select another current member?', 'Can I scroll past 80 messages?'
    ]
  },
  {
    id: 'message-limits', page: 'Messages', title: 'What chat supports',
    text: 'You can send text in one shared room per organisation or in one-to-one threads. Each message needs 1 to 2,000 characters and cannot consist only of spaces. The prototype has no attachments, additional rooms, calls, message editing or deletion. Messages do not expire automatically.',
    questions: [
      'Can I attach a file to a message?', 'How long can a chat message be?', 'Can I make video or voice calls?',
      'Can I create another chat room?', 'Can I edit or delete a sent message?', 'Do messages expire?', 'Can I start a conference call?'
    ],
    next: 'room'
  },
  {
    id: 'acti-roll', page: 'Acti-Roll', title: 'Play a monthly or annual Acti-Roll',
    text: 'Acti-Roll is a four-slide story about activity and goals. You can play it in the browser or move through it yourself. Monthly and annual reports are available. The app has no quarterly or custom periods, scheduled playback or video download.',
    steps: [
      'Choose Perspective. Organisation shows group activity, while My activity focuses on your work in this organisation.',
      'Set Period to Monthly or Annual and select the month or year.',
      'Choose Play story, Pause, Back or Next. On the last slide choose Explore analytics for details.'
    ],
    questions: [
      'How do I review our month?', 'What is Acti-Roll?', 'How do I play my annual recap?',
      'Can I make a quarterly or custom report?', 'Can I download the story as a video?', 'How do I replay ActiRoll?', 'Where is my personal activity summary?'
    ],
    next: 'analytics'
  },
  {
    id: 'analytics', page: 'Acti-Roll', title: 'Explore Acti-Roll analytics',
    text: 'On the fourth slide choose Explore analytics. The story highlights up to three completed goals. The detailed review shows all goals you can see for that period. The recap excludes diary and message text.',
    steps: [
      'Choose Targets to compare planned and achieved quantities. Progress uses the latest values, including later corrections.',
      'Choose Activity for daily totals in a monthly review or monthly totals in an annual review. Dates use UTC.',
      'Select Next steps for follow-up ideas or Close review to return to the story.'
    ],
    questions: [
      'Where do I find Explore analytics?', 'How do I compare planned and achieved quantities?', 'Why does the story show only three goals?',
      'Where can I see the monthly activity breakdown?', 'What do the Acti-Roll charts mean?', 'Does the recap include diary or chat text?'
    ],
    next: 'next-steps'
  },
  {
    id: 'next-steps', page: 'Acti-Roll', title: 'Plan for missed targets',
    text: 'A goal is overdue when its due date has passed in UTC and the achieved quantity is below target. The detailed review shows the remaining amount. Only the Owner sees incomplete organisation goals until a report is shared.',
    steps: [
      'On the last Acti-Roll slide choose Explore analytics, then Next steps. Review any shortfalls.',
      'For the first missed goal, the suggestion divides the remainder across four weeks or twelve months and rounds up. Select Open planner to enter a new goal manually.'
    ],
    questions: [
      'How do I follow up on missed targets?', 'What makes a goal overdue?', 'How does Acti-Roll calculate the suggested weekly amount?',
      'Will unfinished goals carry over automatically?', 'Where is Open planner?', 'How do I see what is left to achieve?'
    ]
  },
  {
    id: 'report-sharing', page: 'Acti-Roll', title: 'Share a reviewed goal report',
    text: 'Only the Owner can share an organisation report. Sharing reveals every goal title, quantity and deadline in the period to members, including shortfalls. An annual report includes goals from the whole year. Personal reports cannot be published.',
    steps: [
      'In Acti-Roll choose Organisation and a month or year with at least one goal.',
      'On slide four select Explore analytics. Review the targets and check that the group agrees to disclosure.',
      'Select Share reviewed report and confirm. Members can refresh to see the details.'
    ],
    questions: [
      'How do I share the reviewed report?', 'Who can publish Acti-Roll?', 'Why is the share report button missing?',
      'Can I release my personal report?', 'What is visible when I share an annual review?', 'Can an administrator publish the goal report?'
    ],
    next: 'report-changes'
  },
  {
    id: 'report-changes', page: 'Acti-Roll', title: 'Review a report after a change',
    text: 'Adding an organisation goal or updating its progress withdraws the affected monthly and annual reports on the next read. This cannot recall details members have already viewed or copied.',
    steps: [
      'If the plan changed, refresh and reselect the organisation and period.',
      'The Owner can check the new figures in Explore analytics and share each affected period again when ready.'
    ],
    questions: [
      'Why did the shared report disappear?', 'What does the plan changed error mean?', 'Do I need to share again after updating a goal?',
      'Why was the annual review withdrawn?', 'Can I recall a report that members already saw?'
    ]
  }
];
