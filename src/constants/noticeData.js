
export const DEFAULT_NOTICE_CATEGORIES = [
  {
    id: 'cat-1',
    name: 'Information',
    status: 'Active',
    createdAt: '2024-01-10',
  },
];

export const DEFAULT_NOTICES = [
  {
    id: 'notice-1',
    title: 'Alumni Networking',
    category: 'Information',
    status: 'Published',
    description:
      'Join fellow alumni for networking, career mentoring, and cross-batch collaboration sessions. Connect with peers across multiple disciplines and industries.',
    image: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=600',
    files: [
      {
        id: 'file-1',
        name: 'networking-session-agenda.pdf',
        size: '1.2 MB',
        type: 'application/pdf',
      },
    ],
    createdAt: '2024-02-10',
  },
  {
    id: 'notice-2',
    title: 'Alumni Meet Registration Deadline',
    category: 'Information',
    status: 'Published',
    description:
      'This is the final notice regarding registrations for the Annual Alumni Reunion at the VCSG Campus. Kindly submit your confirmation and delegate registration before the closing date.',
    image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=600',
    files: [
      {
        id: 'file-2',
        name: 'annual-reunion-guide.pdf',
        size: '2.4 MB',
        type: 'application/pdf',
      },
    ],
    createdAt: '2024-02-15',
  },
];

export const NOTICE_STATUS_OPTIONS = ['Published', 'Draft', 'Unpublish'];
export const CATEGORY_STATUS_OPTIONS = ['Active', 'Inactive'];
