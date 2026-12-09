
export const DEFAULT_SUBSCRIBER_EMAILS = [
  {
    id: 1,
    email: 'alumni.member@gmail.com',
    date: '12 Nov 2026',
    status: 'Active',
  },
  {
    id: 2,
    email: 'scholar.horticulture@uuhf.ac.in',
    date: '10 Nov 2026',
    status: 'Active',
  },
  {
    id: 3,
    email: 'forestry.research@gmail.com',
    date: '08 Nov 2026',
    status: 'Active',
  },
];

export const DEFAULT_EMAIL_TEMPLATES = [
  {
    id: 1,
    name: 'abc',
    subject: 'abcd',
    body: 'Sample newsletter description and announcements for registered members.',
    file: null,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Event and reunion invitation',
    subject: 'Invitation',
    body: 'Dear Alumni, You are cordially invited to attend the Annual Alumni Meet and Reunion at VCSG UUHF campus.',
    file: null,
    status: 'Active',
  },
];

export const RECIPIENT_TYPES = [
  'All Alumni',
  'All Subscribers',
  'Both (Alumni & Subscribers)',
  'Active Members Only',
];
