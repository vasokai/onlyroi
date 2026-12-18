export const HOW_STORAGE_WORKS = {
  open: 'How local storage works',
  title: 'How your results stay with you',
  intro:
    'Think of Only ROI as a notebook that lives inside your browser. It writes your results down for you, and the notebook never leaves your computer.',
  close: 'Close',
  done: 'Got it',
  stepLabel: (step: number) => `Step ${step}`,
  steps: [
    {
      title: 'You open your prop firm',
      body: 'You sign in on the firm’s own website, the way you always do. Only ROI never sees your password.',
    },
    {
      title: 'Only ROI reads the page for you',
      body: 'It copies down your fees, payouts and trades. These are the same numbers you could read off the screen yourself.',
    },
    {
      title: 'They are saved on your computer',
      body: 'The numbers go into your browser’s own storage, like a file saved on your computer. They are not uploaded anywhere.',
    },
    {
      title: 'We never receive them',
      body: 'There is no account, and no Only ROI database with your results in it. We could not look at them even if we wanted to.',
    },
  ],
  yours: {
    title: 'So everything is yours',
    points: [
      'Only you can see your results, on this computer.',
      'You can save all of it as one spreadsheet file, to keep as a backup or open in Excel.',
      'Because we hold no copy, your history lives in this browser. Save a backup before you clear your browser’s data or move to a new computer.',
    ],
  },
} as const;
