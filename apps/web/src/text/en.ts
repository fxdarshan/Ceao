// All words the app shows. Another language is another file with the same shape.
export const en = {
  home: {
    title: 'Ceao is awake',
    intro: 'This is the empty app. Accounts, circles and the daily question come next.',
    checking: 'Checking…',
    server: 'Server', database: 'Database', jobs: 'Background jobs',
    ok: 'Working', down: 'Not working',
    again: 'Check again',
    unreachable: 'We can’t reach Ceao',
    unreachableHelp: 'Check that it’s still running, then try again.',
  },
  notFound: { title: 'This page isn’t here', help: 'It may have moved, or said ciao.', home: 'Go to the start' },
};
export type Text = typeof en;
