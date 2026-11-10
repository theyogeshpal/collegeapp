export const COMMUNITY_CATEGORIES = [
  { id: 'community', label: 'COMMUNITY', icon: 'people-outline', count: 3 },
  { id: 'management', label: 'MANAGEMENT', icon: 'business-outline', count: 3 },
];

export const COMMUNITY_SUB_PAGES = [
  {
    id: 'get-membership',
    categoryId: 'community',
    label: 'Get Membership',
    subtitle: 'Community membership',
    icon: 'card-outline',
  },
  {
    id: 'alumni-groups',
    categoryId: 'community',
    label: 'Join Alumni Groups',
    subtitle: 'Connect with alumni',
    icon: 'logo-whatsapp',
  },
  {
    id: 'batchmates',
    categoryId: 'community',
    label: 'Batchmates',
    subtitle: 'Find your batchmates',
    icon: 'people-outline',
  },
  {
    id: 'horticulture',
    categoryId: 'management',
    label: 'College of Horticulture',
    subtitle: 'Explore management',
    icon: 'leaf-outline',
  },
  {
    id: 'agriculture',
    categoryId: 'management',
    label: 'College of Agriculture',
    subtitle: 'Explore management',
    icon: 'nutrition-outline',
  },
  {
    id: 'forestry',
    categoryId: 'management',
    label: 'College of Forestry',
    subtitle: 'Explore management',
    icon: 'trail-sign-outline',
  },
];

export const MEMBERSHIP_PAGE_DATA = {
  hero: {
    breadcrumb: 'Home / Community / Get Membership',
    badge: 'VCSG UUHF ALUMNI ASSOCIATION',
    title: 'Stay Connected.',
    titleHighlight: 'Stay a Part of the Legacy.',
    lead: 'Continue your connection with VCSG UUHF through alumni membership, community access, and lifelong engagement.',
  },
  digitalCard: {
    university: 'VCSG UUHF ALUMNI',
    badge: 'OFFICIAL',
    title: 'Alumni Credential',
    subtitle: 'Verified University Pass',
    status: 'Status: OFFICIAL',
    campusNote: 'Valid across all campuses',
  },
  tierSection: {
    pillBadge: 'MEMBERSHIP TIERS',
    title: 'Choose Your Alumni Membership',
    subtitle:
      'Select an official membership credential to strengthen your lifelong connection with Veer Chandra Singh Garhwali Uttarakhand University of Horticulture and Forestry.',
  },
  membershipTier: {
    sealText: 'LIFE MEMBER',
    title: 'VCSG UUHF Alumni Association Life Membership',
    price: '₹5000.00',
    priceNote: 'Official University Alumni Credential',
    features: [
      'Official Digital Membership Credential',
      'Full Directory & Batchmate Access',
      'Invitations to Reunions & Seminars',
      'Guest House & Campus Visit Eligibility',
    ],
    buttonText: 'Get Membership',
  },
  valueCards: [
    {
      num: '01',
      title: 'Community Access',
      desc: 'Gain direct access to thousands of verified alumni across batches, disciplines, and global locations.',
    },
    {
      num: '02',
      title: 'University Connection',
      desc: 'Participate in university governance initiatives, alumni talks, research sessions, and campus guest stays.',
    },
    {
      num: '03',
      title: 'Lifelong Legacy',
      desc: 'Mentor future agricultural and horticultural leaders, nominate awards, and keep the Bharsar spirit vibrant.',
    },
  ],
  ctaBanner: {
    title: 'Keep Your University Connection Alive',
    lead: 'Join the prestigious circle of active VCSG UUHF alumni members and empower the next generation of graduates.',
    buttonText: 'Get Membership Now',
  },
};

export const ALUMNI_GROUPS_DATA = {
  hero: {
    breadcrumb: 'Home / Community / Join Alumni Groups',
    badge: 'VCSG UUHF ALUMNI COMMUNITY HUBS',
    title: 'Join the Alumni Community',
    lead: 'Connect with fellow VCSG UUHF alumni, batchmates, departmental colleagues, and regional chapters across the country and worldwide.',
    networkNodes: [
      { id: 'whatsapp', label: 'WhatsApp Hubs', icon: 'logo-whatsapp', color: '#25D366' },
      { id: 'batchmates', label: 'Batchmates', icon: 'school', color: '#F7D58B' },
      { id: 'colleges', label: 'Colleges', icon: 'business', color: '#60A5FA' },
      { id: 'global', label: 'Global Chapters', icon: 'globe-outline', color: '#38BDF8' },
    ],
  },
  section: {
    pillBadge: 'SOCIAL HUBS',
    title: 'Official Alumni Community Groups',
    subtitle:
      'Stay in close touch with batchmates, receive university announcements, share job opportunities, and engage in meaningful alumni discussions.',
  },
  officialGroup: {
    badge: 'Verified Group',
    title: 'Alumni Group',
    description:
      'Official communication channel for verified VCSG UUHF alumni members, students, and university associates.',
    buttonText: 'Join Group',
    whatsappLink: 'https://chat.whatsapp.com/vcsg-official-alumni',
  },
  guidelines: [
    {
      id: 'verified',
      icon: 'shield-checkmark',
      iconColor: '#2563EB',
      iconBg: '#EFF6FF',
      title: 'Verified Members',
      desc: 'Only verified alumni, faculty and registered students are welcomed in our official university group channels.',
    },
    {
      id: 'career',
      icon: 'briefcase',
      iconColor: '#059669',
      iconBg: '#ECFDF5',
      title: 'Career Opportunities',
      desc: 'Discover job openings, internships, academic fellowships, and research collaborations directly from senior alumni.',
    },
    {
      id: 'respect',
      icon: 'people',
      iconColor: '#D97706',
      iconBg: '#FFFBEB',
      title: 'Mutual Respect',
      desc: 'All groups adhere to academic decorum, professional support, and uplifting the reputation of VCSG UUHF.',
    },
  ],
};

export const BATCHMATES_PAGE_DATA = {
  hero: {
    breadcrumb: 'Home / Community / Batchmates',
    badge: 'VCSG UUHF GRADUATION ARCHIVE',
    title: 'Reconnect With Your Batchmates',
    lead: 'Find and reconnect with classmates, department peers, and alumni from your graduating batch across all colleges and campuses of VCSG UUHF.',
    featuredBadges: ['2012 BATCH', '2016 BATCH', '2020 REUNION', '2024 BATCH'],
  },
  section: {
    pillBadge: 'GRADUATION BATCHES',
    title: 'Browse Alumni By Graduation Year',
    subtitle:
      'Select your graduation year to view verified batch members, professional updates, and connect directly with your college batch.',
    placeholder: 'Type graduating year to filter (e.g. 2022, 2018)...',
  },
  batches: [
    { year: '2022', label: 'Batch of 2022', count: '2 Alumni Members', campus: 'Bharsar & Ranichauri' },
    { year: '2021', label: 'Batch of 2021', count: '14 Alumni Members', campus: 'Bharsar & Ranichauri' },
    { year: '2020', label: 'Batch of 2020', count: '2 Alumni Members', campus: 'Bharsar & Ranichauri' },
    { year: '2019', label: 'Batch of 2019', count: '3 Alumni Members', campus: 'Bharsar & Ranichauri' },
    { year: '2018', label: 'Batch of 2018', count: '1 Alumni Members', campus: 'Bharsar Campus' },
    { year: '2015', label: 'Batch of 2015', count: '2 Alumni Members', campus: 'Bharsar Campus' },
    { year: '2024', label: 'Batch of 2024', count: '14 Alumni Members', campus: 'Bharsar & Ranichauri' },
    { year: '2023', label: 'Batch of 2023', count: '8 Alumni Members', campus: 'Bharsar & Ranichauri' },
    { year: '2016', label: 'Batch of 2016', count: '6 Alumni Members', campus: 'Ranichauri Campus' },
    { year: '2014', label: 'Batch of 2014', count: '3 Alumni Members', campus: 'Bharsar & Ranichauri' },
    { year: '2012', label: 'Batch of 2012', count: '2 Alumni Members', campus: 'Ranichauri Campus' },
  ],
};

export const COUNCIL_BODIES = [
  { id: 'life-member', label: 'Life Member', icon: 'briefcase' },
  { id: 'governing-body', label: 'Governing Body', icon: 'business' },
  { id: 'administration', label: 'Administration', icon: 'construct' },
  { id: 'general-body', label: 'General Body', icon: 'people' },
  { id: 'executive-body', label: 'Executive Body', icon: 'person' },
  { id: 'management-body', label: 'Management Body', icon: 'git-network' },
];

export const MANAGEMENT_COLLEGES_DATA = {
  horticulture: {
    id: 'horticulture',
    name: 'College of Horticulture',
    campus: 'Bharsar Campus, Pauri Garhwal',
    breadcrumb: 'Home / More / Management',
    tagPill: 'Horticulture & Allied Sciences',
    tagIcon: 'leaf',
    tagBg: '#DCFCE7',
    tagColor: '#15803D',
    adminSubtitle: 'VCSG UUHF • UNIVERSITY ADMINISTRATION',
    hero: {
      title: 'College of Horticulture',
      titleHighlight: 'Leadership & Council',
      lead: 'Official administrative directory, academic governing bodies, executive council members, and distinguished life alumni representatives steering the university forward.',
    },
    membersByBody: {
      'life-member': [], // Empty state matches web screenshot: "No Life Member Records Found"
      'governing-body': [
        {
          id: 'gov-1',
          name: 'Prof. (Dr.) Manmohan Singh Chauhan',
          designation: 'Patron & Vice Chancellor',
          department: 'Executive Council Head',
          role: 'Patron-in-Chief',
          image: require('../../assets/images/vc_actual.jpeg'),
        },
        {
          id: 'gov-2',
          name: 'Prof. V. K. Rao',
          designation: 'Dean, College of Horticulture',
          department: 'Department of Fruit Science & Pomology',
          role: 'Academic Dean',
          image: null,
        },
      ],
      administration: [
        {
          id: 'adm-1',
          name: 'Dr. C. P. Singh',
          designation: 'Director of Research',
          department: 'Directorate of Research & Consultancy',
          role: 'Administrative Lead',
          image: null,
        },
        {
          id: 'adm-2',
          name: 'Dr. R. K. Bhatt',
          designation: 'Director of Extension Education',
          department: 'Agricultural & Horticultural Extension',
          role: 'Outreach Coordinator',
          image: null,
        },
      ],
      'general-body': [
        {
          id: 'gen-1',
          name: 'Dr. Uday Bhanu',
          designation: 'Senior Horticulture Alumni Representative',
          department: 'Agri-Business Consultant (Batch 2012)',
          role: 'Active Representative',
          image: require('../../assets/images/alumni/uday_bhanu.jpg'),
        },
        {
          id: 'gen-2',
          name: 'Dr. Baishali Mishra',
          designation: 'Women Alumni Council Lead',
          department: 'Horticultural Scientist',
          role: 'Council Lead',
          image: require('../../assets/images/alumni/baishali_mishra.jpg'),
        },
      ],
      'executive-body': [
        {
          id: 'exe-1',
          name: 'Er. Ruchin Negi',
          designation: 'President, Central Alumni Association',
          department: 'Founder, Garden Galaxy (Batch 2014)',
          role: 'Alumni President',
          image: require('../../assets/images/alumni/ruchin_negi.jpg'),
        },
        {
          id: 'exe-2',
          name: 'Dr. Manuj Awasthi',
          designation: 'General Secretary',
          department: 'Horticulture Specialist (Batch 2014)',
          role: 'Executive Secretary',
          image: require('../../assets/images/alumni/manuj_awasthi.jpg'),
        },
      ],
      'management-body': [
        {
          id: 'mgmt-1',
          name: 'Finance Controller',
          designation: 'Chief Accounts Officer',
          department: 'University Finance & Accounts Wing',
          role: 'Finance Oversight',
          image: null,
        },
        {
          id: 'mgmt-2',
          name: 'Estate Officer',
          designation: 'Campus Infrastructure Head',
          department: 'Bharsar Estate & Reserves',
          role: 'Estate Manager',
          image: null,
        },
      ],
    },
  },
  agriculture: {
    id: 'agriculture',
    name: 'College of Agriculture',
    campus: 'Ranichauri Campus, Tehri Garhwal',
    breadcrumb: 'Home / More / Management',
    tagPill: 'Agriculture & Agronomy Sciences',
    tagIcon: 'nutrition',
    tagBg: '#FEF3C7',
    tagColor: '#B45309',
    adminSubtitle: 'VCSG UUHF • UNIVERSITY ADMINISTRATION',
    hero: {
      title: 'College of Agriculture',
      titleHighlight: 'Leadership & Council',
      lead: 'Official administrative directory, academic governing bodies, executive council members, and distinguished life alumni representatives steering the university forward.',
    },
    membersByBody: {
      'life-member': [], // Empty state matches web screenshot: "No Life Member Records Found"
      'governing-body': [
        {
          id: 'gov-agri-1',
          name: 'Prof. (Dr.) Manmohan Singh Chauhan',
          designation: 'Patron & Vice Chancellor',
          department: 'Executive Council Head',
          role: 'Patron-in-Chief',
          image: require('../../assets/images/vc_actual.jpeg'),
        },
        {
          id: 'gov-agri-2',
          name: 'Dr. S. K. Sharma',
          designation: 'Registrar',
          department: 'University Administration',
          role: 'Member Secretary',
          image: null,
        },
      ],
      administration: [
        {
          id: 'adm-agri-1',
          name: 'Dr. S. K. Tripathi',
          designation: 'Dean, College of Agriculture',
          department: 'Department of Agronomy & Crop Physiology',
          role: 'College Dean',
          image: null,
        },
      ],
      'general-body': [],
      'executive-body': [
        {
          id: 'exe-agri-1',
          name: 'Dr. Pankaj Lal',
          designation: 'Global Relations Liaison',
          department: 'International Faculty Fellow',
          role: 'Executive Member',
          image: require('../../assets/images/alumni/pankaj_lal.jpeg'),
        },
      ],
      'management-body': [],
    },
  },
  forestry: {
    id: 'forestry',
    name: 'College of Forestry',
    campus: 'Ranichauri Campus, Tehri Garhwal',
    breadcrumb: 'Home / More / Management',
    tagPill: 'Forestry & Hill Agriculture',
    tagIcon: 'trail-sign',
    tagBg: '#DCFCE7',
    tagColor: '#15803D',
    adminSubtitle: 'VCSG UUHF • UNIVERSITY ADMINISTRATION',
    hero: {
      title: 'College of Forestry',
      titleHighlight: 'Leadership & Council',
      lead: 'Official administrative directory, academic governing bodies, executive council members, and distinguished life alumni representatives steering the university forward.',
    },
    membersByBody: {
      // EXACT RECORD FROM USER SCREENSHOT media_1794209419592_0721376f.png:
      'life-member': [
        {
          id: 'life-for-1',
          name: 'Dr Uday Bhanu Pratap',
          designation: 'Assistant Professor',
          batch: 'Batch of 2015',
          department: 'Department of Forestry & Hill Agriculture',
          role: 'Life Member',
          image: require('../../assets/images/alumni/uday_bhanu.jpg'),
        },
      ],
      'governing-body': [
        {
          id: 'gov-for-1',
          name: 'Prof. (Dr.) Manmohan Singh Chauhan',
          designation: 'Patron & Vice Chancellor',
          department: 'Executive Council Head',
          role: 'Patron-in-Chief',
          image: require('../../assets/images/vc_actual.jpeg'),
        },
      ],
      administration: [
        {
          id: 'adm-for-1',
          name: 'Dr. Arvind Bijalwan',
          designation: 'Dean, College of Forestry',
          department: 'Silviculture & Agroforestry Sciences',
          role: 'Dean of Forestry',
          image: null,
        },
      ],
      'general-body': [],
      'executive-body': [],
      'management-body': [],
    },
  },
};
