// Admin Panel Data Models (Synced with Laravel Controllers in Controllers/Admin)

export const ALUMNI_SIDEBAR_NAV = {
  portalLinks: [
    { id: 'home', title: 'Home', icon: 'home-outline', route: '/admin' },
    {
      id: 'my-event',
      title: 'My Event',
      icon: 'calendar-outline',
      subItems: [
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
        { id: 'my-story', title: 'My Story', route: '/my-stories' },
        { id: 'all-story', title: 'All Story', route: '/all-stories' },
      ],
    },
    { id: 'alumni', title: 'Alumni', icon: 'people-outline', route: '/alumni-directory' },
    { id: 'my-batchmates', title: 'My BatchMates', icon: 'school-outline', route: '/all-batchmates' },
    { id: 'nearby', title: 'Alumni Near By', icon: 'location-outline', route: '/alumni-nearby' },
    {
      id: 'be-a-mentor',
      title: 'Be a Mentor',
      icon: 'ribbon-outline',
      subItems: [
        { id: 'mentor-create-pending', title: 'Create/Pending', route: '/admin/mentor-pending' },
        { id: 'mentor-approved', title: 'Approved', route: '/admin/mentor-approved' },
        { id: 'mentor-rejected', title: 'Rejected', route: '/admin/mentor-rejected' },
      ],
    },
    {
      id: 'transcript',
      title: 'Transcript',
      icon: 'document-text-outline',
      subItems: [
        { id: 'transcript-pending', title: 'Create/Pending', route: '/admin/transcript-pending' },
        { id: 'transcript-approved', title: 'Approved', route: '/admin/transcript-approved' },
        { id: 'transcript-rejected', title: 'Rejected', route: '/admin/transcript-rejected' },
      ],
    },
    {
      id: 'guest-house',
      title: 'Book the Guest House',
      icon: 'business-outline',
      subItems: [
        { id: 'guest-house-pending', title: 'Create/Pending', route: '/admin/guest-house-pending' },
        { id: 'guest-house-approved', title: 'Approved', route: '/admin/guest-house-approved' },
        { id: 'guest-house-rejected', title: 'Rejected', route: '/admin/guest-house-rejected' },
      ],
    },
    {
      id: 'guest-lecture',
      title: 'Guest Lecture',
      icon: 'mic-outline',
      subItems: [
        { id: 'guest-lecture-pending', title: 'Create/Pending', route: '/admin/guest-lecture-pending' },
        { id: 'guest-lecture-approved', title: 'Approved', route: '/admin/guest-lecture-approved' },
        { id: 'guest-lecture-rejected', title: 'Rejected', route: '/admin/guest-lecture-rejected' },
      ],
    },
    {
      id: 'share-achievements',
      title: 'Share Achievements',
      icon: 'trophy-outline',
      subItems: [
        { id: 'share-achievement-pending', title: 'Create/Pending', route: '/admin/share-achievement-pending' },
        { id: 'share-achievement-approved', title: 'Approved', route: '/admin/share-achievement-approved' },
        { id: 'share-achievement-rejected', title: 'Rejected', route: '/admin/share-achievement-rejected' },
      ],
    },
    {
      id: 'visit-campus',
      title: 'Visit the Campus',
      icon: 'map-outline',
      subItems: [
        { id: 'visit-campus-pending', title: 'Create/Pending', route: '/admin/visit-campus-pending' },
        { id: 'visit-campus-approved', title: 'Approved', route: '/admin/visit-campus-approved' },
        { id: 'visit-campus-rejected', title: 'Rejected', route: '/admin/visit-campus-rejected' },
      ],
    },
    { id: 'membership', title: 'Membership', icon: 'card-outline', route: '/membership-package' },
    /*
    // Temporarily hidden for Alumni panel as not present on web portal
    {
      id: 'donations',
      title: 'Donations & Giving',
      icon: 'heart-outline',
      subItems: [
        { id: 'all-campaigns', title: 'Fundraising Campaigns', route: '/campaigns' },
        { id: 'my-donations', title: 'My Giving History', route: '/my-donations' },
      ],
    },
    {
      id: 'elections',
      title: 'Committee Elections',
      icon: 'checkbox-outline',
      subItems: [
        { id: 'all-elections', title: 'Live & Upcoming Elections', route: '/elections' },
        { id: 'board-members', title: 'Executive Board Members', route: '/elections?tab=board' },
        { id: 'my-votes', title: 'My Voting Receipts', route: '/elections?tab=my-votes' },
      ],
    },
    */
    { id: 'messages', title: 'Messages', icon: 'chatbubbles-outline', route: '/messages' },
    { id: 'transactions', title: 'Transaction List', icon: 'receipt-outline', route: '/transactions' },
    { id: 'profile', title: 'Profile', icon: 'person-outline', route: '/profile' },
    { id: 'settings', title: 'Settings', icon: 'settings-outline', route: '/settings' },
  ],
  managementAccordions: [],
};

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
    {
      id: 'transcript',
      title: 'Transcript',
      icon: 'document-text-outline',
      subItems: [
        { id: 'transcript-pending', title: 'Pending', route: '/admin/transcript-pending' },
        { id: 'transcript-approved', title: 'Approved', route: '/admin/transcript-approved' },
        { id: 'transcript-rejected', title: 'Rejected', route: '/admin/transcript-rejected' },
      ],
    },
    {
      id: 'guest-house',
      title: 'Book the Guest House',
      icon: 'business-outline',
      subItems: [
        { id: 'guest-house-pending', title: 'Create/Pending', route: '/admin/guest-house-pending' },
        { id: 'guest-house-approved', title: 'Approved', route: '/admin/guest-house-approved' },
        { id: 'guest-house-rejected', title: 'Rejected', route: '/admin/guest-house-rejected' },
      ],
    },
    {
      id: 'guest-lecture',
      title: 'Guest Lecture',
      icon: 'mic-outline',
      subItems: [
        { id: 'guest-lecture-pending', title: 'Create/Pending', route: '/admin/guest-lecture-pending' },
        { id: 'guest-lecture-approved', title: 'Approved', route: '/admin/guest-lecture-approved' },
        { id: 'guest-lecture-rejected', title: 'Rejected', route: '/admin/guest-lecture-rejected' },
      ],
    },
    {
      id: 'share-achievements',
      title: 'Share Achievements',
      icon: 'trophy-outline',
      subItems: [
        { id: 'share-achievement-pending', title: 'Create/Pending', route: '/admin/share-achievement-pending' },
        { id: 'share-achievement-approved', title: 'Approved', route: '/admin/share-achievement-approved' },
        { id: 'share-achievement-rejected', title: 'Rejected', route: '/admin/share-achievement-rejected' },
      ],
    },
    {
      id: 'visit-campus',
      title: 'Visit the Campus',
      icon: 'map-outline',
      subItems: [
        { id: 'visit-campus-pending', title: 'Create/Pending', route: '/admin/visit-campus-pending' },
        { id: 'visit-campus-approved', title: 'Approved', route: '/admin/visit-campus-approved' },
        { id: 'visit-campus-rejected', title: 'Rejected', route: '/admin/visit-campus-rejected' },
      ],
    },
    { id: 'membership', title: 'Membership', icon: 'card-outline', route: '/admin/membership' },
    { id: 'messages', title: 'Messages', icon: 'chatbubbles-outline', route: '/messages' },
    { id: 'transactions', title: 'Transaction List', icon: 'receipt-outline', route: '/transactions' },
    { id: 'profile', title: 'Profile', icon: 'person-outline', route: '/profile' },
    { id: 'settings', title: 'Settings', icon: 'settings-outline', route: '/settings' },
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
        { id: 'membership-plan', title: 'Membership Plan', route: '/admin/manage-membership-plans' },
        { id: 'membership-list', title: 'Member List', route: '/admin/manage-membership-list' },
        { id: 'membership-guideline', title: 'Membership Guideline', route: '/admin/manage-membership-guidelines' },
      ],
    },
    {
      id: 'manage-notice',
      title: 'Manage Notice',
      icon: 'notifications',
      subItems: [
        { id: 'all-notices', title: 'Notice List', route: '/admin/manage-notice' },
        { id: 'notice-categories', title: 'Notice Categories', route: '/admin/manage-notice-categories' },
      ],
    },
    {
      id: 'manage-news',
      title: 'Manage News',
      icon: 'newspaper',
      subItems: [
        { id: 'all-news', title: 'News Articles', route: '/admin/manage-news' },
        { id: 'news-categories', title: 'News Categories', route: '/admin/manage-news-categories' },
        { id: 'news-tags', title: 'News Tags', route: '/admin/manage-news-tags' },
      ],
    },
    {
      id: 'manage-transaction',
      title: 'Manage Transaction',
      icon: 'receipt',
      subItems: [
        { id: 'transactions-all', title: 'All Transactions', route: '/admin/transactions-all' },
        { id: 'transactions-pending', title: 'Pending Transactions', route: '/admin/transactions-pending' },
        { id: 'transactions-event', title: 'Event Transactions', route: '/admin/transactions-event' },
        { id: 'transactions-membership', title: 'Membership Transactions', route: '/admin/transactions-membership' },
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
        { id: 'donations-category', title: 'Donation Categories', route: '/admin/manage-donations-categories' },
        { id: 'donations-list', title: 'Donations Overview', route: '/admin/manage-donations' },
      ],
    },
    {
      id: 'manage-management',
      title: 'Manage Management',
      icon: 'briefcase',
      subItems: [
        { id: 'management-list', title: 'Management Team', route: '/admin/manage-management' },
        { id: 'executive-committee', title: 'Executive Committee', route: '/admin/manage-management' },
      ],
    },
    {
      id: 'manage-notable',
      title: 'Manage Notable Alumni',
      icon: 'star',
      subItems: [
        { id: 'notable-list', title: 'Notable Profiles', route: '/admin/manage-notable-alumni' },
        { id: 'notable-hall-of-fame', title: 'Hall of Fame', route: '/admin/manage-notable-alumni' },
      ],
    },
    {
      id: 'manage-awards',
      title: 'Manage Awards',
      icon: 'trophy',
      subItems: [
        { id: 'awards-list', title: 'Awards Alumni', route: '/admin/manage-awards' },
        { id: 'awards-recognition', title: 'Recognition & Merit', route: '/admin/manage-awards' },
      ],
    },
    {
      id: 'manage-shining',
      title: 'Manage Shining Alumni',
      icon: 'sparkles',
      subItems: [
        { id: 'shining-list', title: 'Shining Alumni List', route: '/admin/manage-shining-alumni' },
        { id: 'shining-stars', title: 'Stars of UUHF', route: '/admin/manage-shining-alumni' },
      ],
    },
    {
      id: 'manage-moderator',
      title: 'Manage Moderator',
      icon: 'shield-checkmark',
      subItems: [
        { id: 'moderator-list', title: 'Moderator', route: '/admin/manage-moderators' },
        { id: 'roles-list', title: 'Roles', route: '/admin/manage-roles' },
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
      route: '/admin/manage-website-settings',
      subItems: [
        { id: 'common-setting', title: 'Common Setting', route: '/admin/manage-website-settings?tab=common' },
        { id: 'sliders', title: 'Slider Setting', route: '/admin/manage-website-settings?tab=slider' },
        { id: 'why-join', title: 'Why Join With Us', route: '/admin/manage-website-settings?tab=why_join' },
        { id: 'about-us', title: 'About Us', route: '/admin/manage-website-settings?tab=about_us' },
        { id: 'galleries', title: 'Photo Gallery Category', route: '/admin/manage-website-settings?tab=gallery_categories' },
      ],
    },
    {
      id: 'subscription-newsletter',
      title: 'Subscription Newsletter',
      icon: 'mail',
      route: '/admin/manage-subscribers',
      subItems: [
        { id: 'subscribers', title: 'Subscriber Email', route: '/admin/manage-subscribers' },
        { id: 'email-templates', title: 'Email Subscription Template', route: '/admin/manage-email-templates' },
        { id: 'send-mail', title: 'Subscription Email Send', route: '/admin/send-subscription-email' },
      ],
    },
    {
      id: 'application-settings',
      title: 'Application Settings',
      icon: 'options',
      subItems: [
        { id: 'general-settings', title: 'General Settings', route: '/admin/manage-general-settings' },
        { id: 'configurations-settings', title: 'Configurations Settings', route: '/admin/manage-configurations-settings' },
        { id: 'registration-form-setting', title: 'Registration Form Setting', route: '/admin/manage-registration-form-settings' },
        { id: 'currency-settings', title: 'Currency Settings', route: '/admin/manage-currency-settings' },
        { id: 'payment-gateways', title: 'Payment Gateways', route: '/admin/manage-payment-gateways' },
        { id: 'language-settings', title: 'Language Settings', route: '/admin/manage-language-settings' },
        { id: 'batch-setting', title: 'Batch Setting', route: '/admin/manage-batch-settings' },
        { id: 'discipline-setting', title: 'Discipline Setting', route: '/admin/manage-discipline-settings' },
        { id: 'course-degree-setting', title: 'Course/Degree Setting', route: '/admin/manage-course-settings' },
        { id: 'passing-year', title: 'Passing Year', route: '/admin/manage-passing-year-settings' },
        { id: 'colleges', title: 'Colleges', route: '/admin/manage-college-settings' },
        { id: 'email-template', title: 'Email Template', route: '/admin/manage-application-email-templates' },
      ],
    },
  ],
};

/**
 * Universal Administrator Role Detector
 * Returns true if the user has admin role by flag, role ID (Laravel role=1), role name, or email.
 */
export function isUserAdmin(user) {
  if (!user) return false;
  if (user.isAdmin === true) return true;
  if (user.role === 1 || user.role === '1') return true;
  if (
    typeof user.role === 'string' &&
    (user.role.toLowerCase().includes('admin') ||
      user.role.toLowerCase().includes('director') ||
      user.role.toLowerCase().includes('super'))
  ) {
    return true;
  }
  if (
    typeof user.role_name === 'string' &&
    (user.role_name.toLowerCase().includes('admin') ||
      user.role_name.toLowerCase().includes('director'))
  ) {
    return true;
  }
  if (
    typeof user.email === 'string' &&
    (user.email.toLowerCase().includes('admin') ||
      user.email.toLowerCase().includes('director'))
  ) {
    return true;
  }
  return false;
}

export function getSidebarNav(user) {
  if (isUserAdmin(user)) {
    return ADMIN_SIDEBAR_NAV;
  }
  return ALUMNI_SIDEBAR_NAV;
}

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

export const DEFAULT_EVENT_CATEGORIES = [
  { id: '1', name: 'Games', eventCount: 1 },
  { id: '2', name: 'Webinors', eventCount: 2 },
  { id: '3', name: 'Reunions', eventCount: 3 },
  { id: '4', name: 'All', eventCount: 6 },
];
