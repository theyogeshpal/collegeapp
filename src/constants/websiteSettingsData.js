
export const WEBSITE_SETTING_TABS = [
  { id: 'common', label: 'Common Setting', icon: 'settings-outline' },
  { id: 'slider', label: 'Slider Setting', icon: 'images-outline' },
  { id: 'why_join', label: 'Why Join With Us', icon: 'people-outline' },
  { id: 'about_us', label: 'About Us', icon: 'information-circle-outline' },
  { id: 'gallery_categories', label: 'Image Gallery Categories', icon: 'albums-outline' },
  { id: 'gallery', label: 'Image Gallery', icon: 'image-outline' },
  { id: 'youtube_videos', label: 'YouTube Videos Gallery', icon: 'logo-youtube' },
  { id: 'other_videos', label: 'Other Videos Gallery', icon: 'videocam-outline' },
  { id: 'privacy_policy', label: 'Privacy Policy', icon: 'shield-checkmark-outline' },
  { id: 'cookie_policy', label: 'Cookie Policy', icon: 'finger-print-outline' },
  { id: 'terms', label: 'Terms And Condition', icon: 'document-text-outline' },
  { id: 'refund_policy', label: 'Refund Policy', icon: 'cash-outline' },
  { id: 'feedback', label: 'Feedback', icon: 'chatbubbles-outline' },
  { id: 'welcome_speech', label: 'Welcome Speech', icon: 'megaphone-outline' },
];

export const INITIAL_COMMON_SETTING = {
  siteFacebookUrl: 'https://www.facebook.com/vcsguuhfbharsar/',
  siteLinkedinUrl: '',
  siteTwitterUrl: 'https://x.com/vcsguuhf/',
  siteInstagramUrl: 'https://www.instagram.com/vcsguuhfbharsar/www.google.com/',
  authPageTitle: 'Welcome Back',
  joinOurCommunityTitle: 'Join Our Community Now',
  authPageSubtitle:
    'Register now to see people who have attended or graduated from a particular school, college or university.',
  joinOurCommunityText: '',
  footerLeftText:
    "The alumni of VCSG UUHF are an integral part of our institution's legacy, carrying forward its values, knowledge, and excellence into diverse fields across the globe.",
  pageBreadcrumbBg:
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop',
  upcomingEventsBg:
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop',
};

export const INITIAL_SLIDER_SETTING = {
  title:
    'We are the proud student of VCSG Uttarakhand University of Horticulture & Forestry forever',
  description:
    'This portal helps alumni easily connect and manage their activities. Alumni can sign up and get approved by submitting necessary documents, which allows them to join the alumni community',
  bannerBreadcrumbBg:
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop',
};

export const DEFAULT_SLIDER_IMAGES = [
  {
    id: 'slide-1',
    sl: 1,
    photo:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=600&auto=format&fit=crop',
    status: 'Active',
  },
  {
    id: 'slide-2',
    sl: 2,
    photo:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=600&auto=format&fit=crop',
    status: 'Active',
  },
  {
    id: 'slide-3',
    sl: 3,
    photo:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop',
    status: 'Active',
  },
];

export const INITIAL_WHY_JOIN_SETTING = {
  joinUsLeftTitle: 'Attend Events',
  joinUsLeftDescription:
    "Stay connected with your alma mater by participating in exclusive alumni events! Whether it's reunions, webinars, career fairs, guest lectures, or social gatherings, these events help strengthen the alumni community and foster professional growth. Don't miss the chance to relive memories, share experiences, and contribute to the institution's success. Join us and stay engaged with your alumni network!",
  joinUsLeftIcon:
    'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?q=80&w=400&auto=format&fit=crop',

  joinUsMiddleTitle: 'Advance Your Career',
  joinUsMiddleDescription:
    "Stay ahead in your professional journey with our alumni network! This section provides valuable resources to help you grow, whether you're looking for job opportunities, mentorship, skill development, or networking events. Leverage the power of our alumni community to take the next step in your career with confidence.",
  joinUsMiddleIcon:
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=400&auto=format&fit=crop',

  joinUsRightTitle: 'Reconnect your Friend',
  joinUsRightDescription:
    'Stay connected with your batchmates and long-lost friends through our alumni network. Whether you lost touch after graduation or want to organize a reunion, this platform helps you bridge the gap. Reconnect today and relive the cherished moments of your academic journey!',
  joinUsRightIcon:
    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=400&auto=format&fit=crop',
};

export const INITIAL_ABOUT_US_SETTING = {
  title: 'About VCSG',
  description:
    "The alumni of VCSG UUHF are an integral part of our institution's legacy, carrying forward its values, knowledge, and excellence into diverse fields across the globe. Our alumni network serves as a bridge between the past and the future, fostering connections, mentorship, and opportunities for both graduates and current students. This platform is dedicated to celebrating the achievements of our esteemed alumni, strengthening professional and personal ties, and encouraging meaningful contributions to the university community. Whether through mentorship, networking, or sharing experiences, our alumni continue to inspire and uplift future generations. We invite all alumni to stay connected, contribute, and be a part of this vibrant community that thrives on shared success and lifelong learning.",
  aboutUsBreadcrumbBg:
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop',
};

export const DEFAULT_GALLERY_CATEGORIES = [
  {
    id: 'cat-1',
    sl: 1,
    name: 'Work-shop at Bharsar',
    photo:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=600&auto=format&fit=crop',
    status: 'Active',
  },
  {
    id: 'cat-2',
    sl: 2,
    name: 'Alumni Talk',
    photo:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=600&auto=format&fit=crop',
    status: 'Active',
  },
  {
    id: 'cat-3',
    sl: 3,
    name: 'Success Stories of Alumni',
    photo:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=600&auto=format&fit=crop',
    status: 'Active',
  },
  {
    id: 'cat-4',
    sl: 4,
    name: 'Second Convocation of Veer Chandra Singh Garhwali Uttarakhand University of Horticulture and Forestry, Bharsar',
    photo:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop',
    status: 'Active',
  },
  {
    id: 'cat-5',
    sl: 5,
    name: 'Honorable Agriculture Minister Visits 2025',
    photo:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=600&auto=format&fit=crop',
    status: 'Active',
  },
];

export const DEFAULT_PHOTO_GALLERY = [
  {
    id: 'pg-1',
    sl: 1,
    categoryName: 'Alumni Talk',
    photo:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'pg-2',
    sl: 2,
    categoryName: 'Alumni Talk',
    photo:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'pg-3',
    sl: 3,
    categoryName: 'Alumni Talk',
    photo:
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'pg-4',
    sl: 4,
    categoryName: 'Alumni Talk',
    photo:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'pg-5',
    sl: 5,
    categoryName: 'Honorable Agriculture Minister Visits 2025',
    photo:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'pg-6',
    sl: 6,
    categoryName: 'Honorable Agriculture Minister Visits 2025',
    photo:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'pg-7',
    sl: 7,
    categoryName: 'Honorable Agriculture Minister Visits 2025',
    photo:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'pg-8',
    sl: 8,
    categoryName:
      'Second Convocation of Veer Chandra Singh Garhwali Uttarakhand University of Horticulture and Forestry, Bharsar',
    photo:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'pg-9',
    sl: 9,
    categoryName:
      'Second Convocation of Veer Chandra Singh Garhwali Uttarakhand University of Horticulture and Forestry, Bharsar',
    photo:
      'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'pg-10',
    sl: 10,
    categoryName:
      'Second Convocation of Veer Chandra Singh Garhwali Uttarakhand University of Horticulture and Forestry, Bharsar',
    photo:
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=600&auto=format&fit=crop',
  },
];

export const DEFAULT_YOUTUBE_VIDEOS = [
  {
    id: 'yt-1',
    sl: 1,
    title: 'Glimpse of Bharsar',
    link: 'https://www.facebook.com/bharsarthesilentvally/videos/heaven-on-earth-bharsarcollege-trip/583723286807845/',
    status: 'Active',
  },
  {
    id: 'yt-2',
    sl: 2,
    title: 'Success Story of Alumni (Dr. Purnita Raturi)',
    link: 'lSdwOdSYhsw',
    status: 'Active',
  },
  {
    id: 'yt-3',
    sl: 3,
    title: 'Success Story of Alumni (Tribhuwan Singh Negi)',
    link: 'xTRDOxUsxUA',
    status: 'Active',
  },
  {
    id: 'yt-4',
    sl: 4,
    title:
      'Veer Chandra Singh Garhwali Uttarakhand University of Horticulture and Forestry',
    link: 'FODnbBa8tfY',
    status: 'Active',
  },
  {
    id: 'yt-5',
    sl: 5,
    title:
      'Bharsar horticulture university Pauri Garhwal Uttarakhand, Bharsarfull information video',
    link: 'n6iiwgF8_VU',
    status: 'Active',
  },
  {
    id: 'yt-6',
    sl: 6,
    title:
      'Drone View | College of Forestry, Ranichauri, Tehri Garhwal| Beauty Of College',
    link: 'k8WY1l5kLO8',
    status: 'Active',
  },
];

export const DEFAULT_OTHER_VIDEOS = [
  {
    id: 'ov-1',
    sl: 1,
    title: 'Glimpse of Bharsar',
    link: 'https://www.facebook.com/bharsarthesilentvally/videos/heaven-on-earth-bharsarcollege-trip/583723286807845/',
    status: 'Active',
  },
];

export const INITIAL_PRIVACY_POLICY = {
  title: 'Privacy Policy',
  description:
    'Privacy commitment for UUHF Alumni Portal outlining standard data handling practices, cookie policies, data security guidelines, and user consent.',
};

export const INITIAL_COOKIE_POLICY = {
  title: 'Cookie Policy',
  description:
    'Information regarding cookie utilization to optimize user preferences, essential session security, and analytical performance metrics across the portal.',
};

export const INITIAL_TERMS_SETTING = {
  title: 'Terms & Condition',
  description:
    'Terms and Conditions for Alumni Portal users, covering usage guidelines, content rights, privacy adherence, and institutional policies.',
};

export const INITIAL_REFUND_SETTING = {
  title: 'Refund Policy Of Our Site',
  description:
    'Guidelines regarding service refund eligibility within 30 days of request, processing timeframes, and designated contact channels.',
};

export const DEFAULT_FEEDBACK_LIST = [
  {
    id: 'fb-1',
    name: 'Shweta',
    email: 'bhattshweta91@gmail.com',
    message: 'Website is working well',
  },
  {
    id: 'fb-2',
    name: 'Divit Marconi',
    email: 'divitmarconi@gmail.com',
    message: 'Unable to get approval for alumni registration',
  },
  {
    id: 'fb-3',
    name: 'Divit Marconi',
    email: 'divitmarconi@gmail.com',
    message: 'Unable to get approval for alumni registration',
  },
  {
    id: 'fb-4',
    name: 'TARU NEGI',
    email: 'TARUNEGI12@GMAIL.COM',
    message: 'I would like to visit Bharsar',
  },
  {
    id: 'fb-5',
    name: 'TARU NEGI',
    email: 'TARUNEGI12@GMAIL.COM',
    message: 'Nice website',
  },
];

export const INITIAL_WELCOME_SPEECH_SETTING = {
  title: 'From the Desk of Vice Chancellor',
  description:
    'Warm greetings to all alumni members of VCSG UUHF. This portal connects alumni across the globe, celebrating your contributions and fostering collaboration.',
  breadcrumbBg:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop',
};
