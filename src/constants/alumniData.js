export const ALUMNI_TABS = [
  { id: 'directory', label: 'Alumni Directory', icon: 'people-outline' },
  { id: 'notable', label: 'Notable Alumni', icon: 'ribbon-outline' },
  { id: 'shining', label: 'Shining Alumni', icon: 'school-outline' },
  { id: 'award', label: 'Award Alumni', icon: 'trophy-outline' },
  { id: 'global', label: 'Around the World', icon: 'globe-outline' },
  { id: 'horticulture', label: 'College of Horticulture', icon: 'leaf-outline' },
  { id: 'agriculture', label: 'College of Agriculture', icon: 'nutrition-outline' },
  { id: 'forestry', label: 'College of Forestry', icon: 'trail-sign-outline' },
];

export const NOTABLE_ALUMNI_DATA = {
  badge1: 'ALUMNI COMMUNITY',
  badge2: 'DISTINGUISHED HONORS',
  title: 'Notable Alumni',
  subtitle:
    'Honoring our distinguished graduates and pioneering alumni whose leadership, scientific achievements, and social impact bring enduring pride to VCSG UUHF.',
  breadcrumb: 'Home / Alumni / Notable Alumni',
  sections: [
    {
      category: 'Industry',
      icon: 'star',
      featuredCount: '1 Featured',
      alumni: [
        {
          id: 'notable-1',
          name: 'Rajnish Rai',
          batch: 'Batch of 2013',
          tag: 'Industry',
          description:
            'Executive R & D North - 1, Karnal, Haryana in Bharat Certis Agriscience Ltd',
          image: require('../../assets/images/alumni/rajnish_rai.jpg'),
          college: 'College of Horticulture',
        },
      ],
    },
    {
      category: 'Entrepreneur/Start up',
      icon: 'star',
      featuredCount: '1 Featured',
      alumni: [
        {
          id: 'notable-2',
          name: 'Ruchin Negi',
          batch: 'Batch of 2014',
          tag: 'Entrepreneur/Start up',
          description: 'Founder of Garden Galaxy',
          image: require('../../assets/images/alumni/ruchin_negi.jpg'),
          college: 'College of Forestry',
        },
      ],
    },
  ],
};

export const SHINING_ALUMNI_DATA = {
  badge1: 'ALUMNI COMMUNITY',
  badge2: 'EMERGING LEADERS',
  title: 'Shining Alumni',
  subtitle:
    'Celebrating the dynamism, passion, and rapid professional strides of our recent graduates and young alumni creating breakthroughs across industries.',
  breadcrumb: 'Home / Alumni / Shining Alumni',
  sections: [
    {
      category: 'Government Service',
      icon: 'flash',
      featuredCount: '1 Recognized',
      alumni: [
        {
          id: 'shining-1',
          name: 'Tribhuwan Singh Negi',
          batch: 'Batch of 2022',
          tag: 'Government Service',
          description:
            'District Horticulture Officer, Directorate of Horticulture, Panchkula, Haryana',
          image: require('../../assets/images/alumni/tribhuwan_negi.jpg'),
          college: 'College of Horticulture',
        },
      ],
    },
  ],
};

export const AWARD_ALUMNI_DATA = {
  badge1: 'ALUMNI COMMUNITY',
  badge2: 'HONORS & AWARDS',
  title: 'Alumni Awards & Honors',
  subtitle:
    'Celebrating the extraordinary milestones, breakthrough research, public leadership, and selfless service that uphold the heritage and global standing of VCSG UUHF.',
  breadcrumb: 'Home / Alumni / Awards',
  sections: [
    {
      category: 'VCSG UUHF Alumni Award for Alumni Recognition Award',
      icon: 'medal',
      featuredCount: '2 Laureates',
      alumni: [
        {
          id: 'award-1',
          name: 'Ruchin Negi',
          batch: 'Batch of 2014',
          tag: 'Founder of Garden Galaxy',
          tagIcon: 'ribbon-outline',
          description: 'Start Up',
          isHonoree: true,
          citationUrl: 'https://alumni.nccfdemo.com/all-award-alumni',
          image: require('../../assets/images/alumni/ruchin_award.jpg'),
          college: 'College of Forestry',
        },
        {
          id: 'award-2',
          name: 'Dr. Purnita Raturi',
          batch: 'Batch of 2013',
          tag: 'Alumni Honor',
          tagIcon: 'ribbon-outline',
          description: 'Assistant Horticulture',
          isHonoree: true,
          citationUrl: 'https://alumni.nccfdemo.com/all-award-alumni',
          image: require('../../assets/images/alumni/purnita_raturi.jpg'),
          college: 'College of Horticulture',
        },
      ],
    },
    {
      category: 'VCSG UUHF Alumni Award for Merit Award',
      icon: 'medal',
      featuredCount: '1 Laureates',
      alumni: [
        {
          id: 'award-3',
          name: 'Dr. Baishali Mishra',
          batch: 'Batch of 2012',
          tag: 'Alumni Honor',
          tagIcon: 'ribbon-outline',
          description: 'Assistant professor',
          isHonoree: true,
          citationUrl: 'https://alumni.nccfdemo.com/all-award-alumni',
          image: require('../../assets/images/alumni/baishali_mishra.jpg'),
          college: 'College of Horticulture',
        },
      ],
    },
  ],
};

export const GLOBAL_ALUMNI_DATA = {
  badge1: 'ALUMNI COMMUNITY',
  badge2: 'GLOBAL NETWORK',
  title: 'Alumni Around the World',
  subtitle:
    'Explore the worldwide geographic dispersion of VCSG UUHF graduates. Zoom into nations, states, and cities to discover alumni active in your region.',
  breadcrumb: 'Home / Alumni / Around the World',
  stats: [
    {
      id: 'stat-1',
      icon: 'globe-outline',
      value: '1+',
      label: 'Countries Represented',
    },
    {
      id: 'stat-2',
      icon: 'people-outline',
      value: '100+',
      label: 'Mapped Alumni Network',
    },
    {
      id: 'stat-3',
      icon: 'radio-outline',
      value: 'Live',
      label: 'Interactive City Nodes',
    },
    {
      id: 'stat-4',
      icon: 'compass-outline',
      value: '360°',
      label: 'Global Reach & Impact',
    },
  ],
  mapTitle: 'Interactive Worldwide Network Map',
  legend: [
    { label: 'Country Nodes', color: '#EF4444' },
    { label: 'State Chapters', color: '#F59E0B' },
    { label: 'City Alumni', color: '#3B82F6' },
  ],
  statesData: [
    {
      state: 'Uttarakhand',
      count: 11,
      cities: [
        { name: 'Pauri', count: 5 },
        { name: 'Tehri', count: 3 },
        { name: 'Dehradun', count: 1 },
        { name: 'Kashipur', count: 1 },
        { name: 'Chakrata', count: 1 },
      ],
    },
    {
      state: 'Uttar Pradesh',
      count: 3,
      cities: [
        { name: 'Mirzapur', count: 2 },
        { name: 'Kanpur', count: 1 },
      ],
    },
    {
      state: 'Himachal Pradesh',
      count: 1,
      cities: [
        { name: 'Rampur', count: 1 },
      ],
    },
    {
      state: 'Haryana',
      count: 1,
      cities: [
        { name: 'Panchkula', count: 1 },
      ],
    },
  ],
  chapters: [
    {
      region: 'India & South Asia',
      count: '8,400+ Alumni',
      hubs: 'Uttarakhand (Pauri, Tehri, Dehradun), Uttar Pradesh, Haryana, Himachal',
      icon: 'earth',
    },
    {
      region: 'Global Diaspora',
      count: '100+ Network Nodes',
      hubs: 'Agricultural institutes, state horticulture directorates & research labs',
      icon: 'globe',
    },
  ],
};

export const COLLEGES_DATA = [
  {
    id: 'horticulture',
    name: 'College of Horticulture',
    campus: 'Bharsar Main Campus',
    district: 'Pauri Garhwal, Uttarakhand (Alt: 1,900 m)',
    departments: 'Fruit Science, Vegetable Science, Floriculture, Post-Harvest Tech',
    alumniCount: '4,800+ Graduates',
    image: require('../../assets/images/campus_orchards.jpg'),
  },
  {
    id: 'forestry',
    name: 'College of Forestry',
    campus: 'Ranichauri Hill Campus',
    district: 'Tehri Garhwal, Uttarakhand (Alt: 2,100 m)',
    departments: 'Silviculture, Forest Products, Tree Improvement, Agroforestry',
    alumniCount: '3,200+ Graduates',
    image: require('../../assets/images/campus_ranichauri.jpg'),
  },
  {
    id: 'agriculture',
    name: 'College of Agriculture',
    campus: 'Bharsar Campus',
    district: 'Pauri Garhwal, Uttarakhand',
    departments: 'Agronomy, Soil Science, Genetics & Plant Breeding, Entomology',
    alumniCount: '2,000+ Graduates',
    image: require('../../assets/images/slider/slide2.jpeg'),
  },
];

export const HORTICULTURE_COLLEGE_DATA = {
  badge1: 'ALUMNI COMMUNITY',
  badge2: 'COLLEGE OF HORTICULTURE',
  badge2Color: '#16A34A',
  title: 'College of Horticulture Alumni',
  subtitle:
    'Connect with distinguished graduates, researchers, and professionals who studied at college, contributing across the nation and globe.',
  breadcrumb: 'Home / Alumni / College of Horticulture',
  memberCount: '3 Alumni Members',
  rightIcon: 'leaf',
  rightTag: 'HORTICULTURE',
  orbiting1: 'Flora & Pomology',
  orbiting2: 'Citrus Innovation',
  alumni: [
    {
      id: 'hort-1',
      name: 'Vishal kumar maurya',
      batch: 'Batch 2020',
      initials: 'VK',
      college: 'College of Horticulture',
      image: null,
    },
    {
      id: 'hort-2',
      name: 'Divit Marconi',
      batch: 'Batch 2021',
      initials: 'DM',
      college: 'College of Horticulture',
      image: null,
    },
    {
      id: 'hort-3',
      name: 'Dr. Manuj Awasthi',
      batch: 'Batch 2014',
      college: 'College of Horticulture',
      image: require('../../assets/images/alumni/manuj_awasthi.jpg'),
    },
  ],
};

export const AGRICULTURE_COLLEGE_DATA = {
  badge1: 'ALUMNI COMMUNITY',
  badge2: 'COLLEGE OF AGRICULTURE',
  badge2Color: '#D97706',
  title: 'College of Agriculture Alumni',
  subtitle:
    'Connect with distinguished graduates, researchers, and professionals who studied at college, contributing across the nation and globe.',
  breadcrumb: 'Home / Alumni / College of Agriculture',
  memberCount: '0 Alumni Members',
  rightIcon: 'nutrition',
  rightTag: 'AGRICULTURE',
  orbiting1: 'Agronomy Science',
  orbiting2: 'Crop Innovation',
  emptyHeading: 'No Alumni Records Found',
  emptySubtitle:
    'There are currently no verified alumni profiles listed under college. Please check back soon or explore other colleges.',
  emptyActionText: 'Explore All Directory',
  alumni: [],
};

export const FORESTRY_COLLEGE_DATA = {
  badge1: 'ALUMNI COMMUNITY',
  badge2: 'COLLEGE OF FORESTRY',
  badge2Color: '#059669',
  title: 'College of Forestry Alumni',
  subtitle:
    'Connect with distinguished graduates, researchers, and professionals who studied at college, contributing across the nation and globe.',
  breadcrumb: 'Home / Alumni / College of Forestry',
  memberCount: '3 Alumni Members',
  rightIcon: 'trail-sign',
  rightTag: 'FORESTRY',
  orbiting1: 'Forest Ecology',
  orbiting2: 'Wildlife & Nature',
  alumni: [
    {
      id: 'for-1',
      name: 'SHWETA',
      batch: 'Batch 2015',
      initials: 'S',
      college: 'College of Forestry',
      image: null,
    },
    {
      id: 'for-2',
      name: 'Dr Uday Bhanu Pratap',
      batch: 'Batch 2021',
      college: 'College of Forestry',
      image: require('../../assets/images/alumni/uday_bhanu.jpg'),
    },
    {
      id: 'for-3',
      name: 'Dr. Pankaj Lal',
      batch: 'Batch 2020',
      college: 'College of Forestry',
      image: require('../../assets/images/alumni/pankaj_lal.jpeg'),
    },
  ],
};
