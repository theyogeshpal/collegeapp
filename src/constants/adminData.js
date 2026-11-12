// Admin Panel Data Models (Synced with Laravel Controllers in Controllers/Admin)

export const ADMIN_SIDEBAR_NAV = {
  portalLinks: [
    { id: 'dashboard', title: 'Dashboard', icon: 'speedometer-outline', route: '/admin/dashboard' },
    { id: 'home', title: 'Home', icon: 'home-outline', route: '/admin' },
    {
      id: 'my-event',
      title: 'My Event',
      icon: 'calendar-outline',
      subItems: [
        { id: 'event-category', title: 'Event Category', route: '/admin/event-category' },
        { id: 'pending-event', title: 'Pending Event', route: '/admin/event-pending' },
        { id: 'create-event', title: 'Create Event', route: '/create-event' },
        { id: 'my-events-list', title: 'My Event', route: '/my-events' },
        { id: 'all-event', title: 'All Event', route: '/all-events' },
        { id: 'my-ticket', title: 'My Ticket', route: '/my-tickets' },
      ],
    },
    {
      id: 'opportunities',
      title: 'Share Opportunities',
      icon: 'briefcase-outline',
      subItems: [
        { id: 'create-opportunity', title: 'Create Share Opportunities', route: '/create-share-opportunity' },
        { id: 'pending-opportunity', title: 'Pending Share Opportunities', route: '/admin/opportunity-pending' },
        { id: 'my-opportunity', title: 'My Sharing Opportunities', route: '/my-share-opportunities' },
        { id: 'all-opportunity', title: 'All Sharing Opportunities', route: '/all-share-opportunities' },
      ],
    },
    {
      id: 'stories',
      title: 'Stories',
      icon: 'book-outline',
      subItems: [
        { id: 'create-story', title: 'Create Story', route: '/create-story' },
        { id: 'pending-story', title: 'Pending Story', route: '/admin/story-pending' },
        { id: 'my-story', title: 'My Story', route: '/my-stories' },
        { id: 'all-story', title: 'All Story', route: '/all-stories' },
      ],
    },
    { id: 'alumni', title: 'Alumni', icon: 'people-outline', route: '/alumni-directory' },
    { id: 'nearby', title: 'Alumni Near By', icon: 'location-outline', route: '/alumni-nearby' },
    { id: 'recruit', title: 'Recruit Campus', icon: 'reader-outline', route: '/admin/recruit-campus' },
    {
      id: 'csr',
      title: 'CSR',
      icon: 'calendar-outline',
      subItems: [
        { id: 'csr-verticals', title: 'Fund Raising Verticals', route: '/admin/csr-fundraising-verticals' },
        { id: 'csr-details', title: 'CSR Details', route: '/admin/csr-details' },
      ],
    },
    {
      id: 'be-a-mentor',
      title: 'Be a Mentor',
      icon: 'calendar-outline',
      subItems: [
        { id: 'mentor-pending', title: 'Pending', route: '/admin/mentor-pending' },
        { id: 'mentor-approved', title: 'Approved', route: '/admin/mentor-approved' },
        { id: 'mentor-rejected', title: 'Rejected', route: '/admin/mentor-rejected' },
      ],
    },
    { id: 'reach-out', title: 'Reach Out', icon: 'paper-plane-outline', route: '/contact-us' },
    { id: 'transcript', title: 'Transcript', icon: 'document-text-outline', route: '/contact-us' },
    { id: 'guest-house', title: 'Book the Guest House', icon: 'business-outline', route: '/contact-us' },
    { id: 'guest-lecture', title: 'Guest Lecture', icon: 'mic-outline', route: '/contact-us' },
    { id: 'achievements', title: 'Share Achievements', icon: 'trophy-outline', route: '/contact-us' },
    { id: 'visit-campus', title: 'Visit the Campus', icon: 'map-outline', route: '/contact-us' },
    { id: 'membership', title: 'Membership', icon: 'card-outline', route: '/(tabs)/profile' },
    { id: 'messages', title: 'Messages', icon: 'chatbubbles-outline', route: '/chat' },
    { id: 'transactions', title: 'Transaction List', icon: 'receipt-outline', route: '/(tabs)/profile' },
    { id: 'profile', title: 'Profile', icon: 'person-outline', route: '/(tabs)/profile' },
    { id: 'settings', title: 'Settings', icon: 'settings-outline', route: '/(tabs)/profile' },
  ],

  managementAccordions: [
    {
      id: 'manage-alumni',
      title: 'Manage Alumni',
      icon: 'people',
      subItems: [
        { id: 'all-alumni', title: 'All List', route: '/admin/manage-alumni' },
        { id: 'pending-alumni', title: 'Pending List', route: '/admin/manage-alumni-pending' },
      ],
    },
    {
      id: 'manage-membership',
      title: 'Manage Membership',
      icon: 'card',
      subItems: [
        { id: 'membership-list', title: 'Members List', route: '/admin/manage-membership' },
        { id: 'membership-guidelines', title: 'Membership Guidelines', route: '/admin/manage-membership/guidelines' },
      ],
    },
    {
      id: 'manage-notice',
      title: 'Manage Notice',
      icon: 'notifications',
      subItems: [
        { id: 'all-notices', title: 'Notice List', route: '/admin/manage-notice' },
        { id: 'notice-categories', title: 'Notice Categories', route: '/admin/manage-notice/categories' },
      ],
    },
    {
      id: 'manage-news',
      title: 'Manage News',
      icon: 'newspaper',
      subItems: [
        { id: 'all-news', title: 'News Articles', route: '/admin/manage-news' },
        { id: 'news-categories', title: 'News Categories', route: '/admin/manage-news/categories' },
        { id: 'news-tags', title: 'News Tags', route: '/admin/manage-news/tags' },
      ],
    },
    {
      id: 'manage-transaction',
      title: 'Manage Transaction',
      icon: 'receipt',
      subItems: [
        { id: 'transactions-all', title: 'All Transactions', route: '/admin/manage-transaction' },
        { id: 'gateway-settings', title: 'Payment Gateways', route: '/admin/manage-transaction/gateways' },
      ],
    },
    {
      id: 'manage-whatsapp',
      title: 'Manage Whatsapp Group',
      icon: 'logo-whatsapp',
      subItems: [
        { id: 'whatsapp-groups', title: 'Community Groups', route: '/admin/manage-whatsapp' },
      ],
    },
    {
      id: 'manage-donations',
      title: 'Manage Donations',
      icon: 'gift',
      subItems: [
        { id: 'donations-list', title: 'Donations Overview', route: '/admin/manage-donations' },
        { id: 'donations-category', title: 'Donation Categories', route: '/admin/manage-donations/categories' },
      ],
    },
    {
      id: 'manage-management',
      title: 'Manage Management',
      icon: 'briefcase',
      subItems: [
        { id: 'executive-committee', title: 'Executive Committee', route: '/admin/manage-management' },
      ],
    },
    {
      id: 'manage-notable',
      title: 'Manage Notable Alumni',
      icon: 'star',
      subItems: [
        { id: 'notable-list', title: 'Notable Profiles', route: '/admin/manage-notable-alumni' },
      ],
    },
    {
      id: 'manage-awards',
      title: 'Manage Awards',
      icon: 'trophy',
      subItems: [
        { id: 'awards-list', title: 'Alumni Awards', route: '/admin/manage-awards' },
      ],
    },
    {
      id: 'manage-shining',
      title: 'Manage Shining Alumni',
      icon: 'sparkles',
      subItems: [
        { id: 'shining-list', title: 'Shining Alumni List', route: '/admin/manage-shining-alumni' },
      ],
    },
    {
      id: 'manage-webstory',
      title: 'Manage Webstory',
      icon: 'images',
      subItems: [
        { id: 'stories-list', title: 'All Web Stories', route: '/admin/manage-webstory' },
      ],
    },
    {
      id: 'website-settings',
      title: 'Website Settings',
      icon: 'globe',
      subItems: [
        { id: 'sliders', title: 'Home Sliders', route: '/admin/website/sliders' },
        { id: 'galleries', title: 'Image Galleries', route: '/admin/website/galleries' },
        { id: 'web-settings', title: 'General Settings', route: '/admin/website/settings' },
      ],
    },
    {
      id: 'subscription-newsletter',
      title: 'Subscription Newsletter',
      icon: 'mail',
      subItems: [
        { id: 'subscribers', title: 'Subscriber List', route: '/admin/newsletter/subscribers' },
        { id: 'email-templates', title: 'Email Templates', route: '/admin/newsletter/templates' },
      ],
    },
    {
      id: 'application-settings',
      title: 'Application Settings',
      icon: 'options',
      subItems: [
        { id: 'system-settings', title: 'System Configurations', route: '/admin/settings/system' },
        { id: 'roles-permissions', title: 'Roles & Permissions', route: '/admin/settings/roles' },
        { id: 'colleges-departments', title: 'Colleges & Departments', route: '/admin/settings/academic' },
      ],
    },
  ],
};

// Feed Posts Data (1:1 with Screenshot alumni.vcsguuhf.ac.in/home)
export const ADMIN_FEED_POSTS = [
  {
    id: 'post-1',
    author: 'Ankit Koloti',
    role: 'Alumni Member',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    timeAgo: '1 year ago',
    content: 'Just want to check the working of portal',
    likesCount: 0,
    commentsCount: 0,
    isLiked: false,
  },
  {
    id: 'post-2',
    author: 'Anil Diman',
    role: 'Alumni Member',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
    timeAgo: '1 year ago',
    content: 'College of Forestry',
    likesCount: 0,
    commentsCount: 0,
    isLiked: false,
  },
];

// Jobs/Internships Widget (1:1 with Screenshot)
export const ADMIN_WIDGET_JOBS = [
  {
    id: 'job-1',
    title: 'Internship to Haldiram',
    company: 'Haldiram',
    date: 'Friday, April 11, 2025',
    type: 'Full Time',
    location: 'Rudrapur',
    stipend: 'Rs 25,000',
    target: 'Internship for M.Sc. (PHM) students',
  },
];

// Notices Widget (1:1 with Screenshot)
export const ADMIN_WIDGET_NOTICES = [
  {
    id: 'notice-1',
    title: 'Alumni Networking',
    date: 'Mar 31, 2025',
    description: 'Alumni networking Importance',
    badge: 'Notice',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400',
  },
  {
    id: 'notice-2',
    title: 'Alumni Meet Registration Deadline',
    date: 'Mar 31, 2025',
    description: 'Deadline for alumni registration is on 2nd April, 2025',
    badge: 'Deadline',
    image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=400',
  },
];

// Latest News Widget (1:1 with Screenshot)
export const ADMIN_WIDGET_NEWS = [
  {
    id: 'news-1',
    title: 'VCSG UUHF and NIFTEM-T sign MoU for collaborative research',
    date: 'Apr 04, 2025',
    category: 'Institutional MoU',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400',
  },
];

// Dashboard Metric Summary
export const ADMIN_DASHBOARD_METRICS = {
  totalAlumni: 1240,
  currentMembers: 486,
  upcomingEvents: 3,
  monthlyTransactions: '₹ 1,45,000',
  pendingApprovals: {
    alumni: 14,
    events: 2,
    opportunities: 4,
    guestHouse: 5,
    transcripts: 8,
  },
};

// Event Categories (1:1 with Screenshot alumni.vcsguuhf.ac.in/admin/event/category)
export const DEFAULT_EVENT_CATEGORIES = [
  { id: '1', name: 'Games', eventCount: 1 },
  { id: '2', name: 'Webinors', eventCount: 2 },
  { id: '3', name: 'Reunions', eventCount: 3 },
  { id: '4', name: 'All', eventCount: 6 },
];
