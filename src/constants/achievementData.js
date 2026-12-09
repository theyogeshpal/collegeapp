/**
 * Share Achievements Data Constants
 * VCSG UUHF Alumni Portal
 */

export const INITIAL_ACHIEVEMENTS_PENDING = [
  {
    id: 'ach-pen-1',
    createdBy: 'Pooja Sharma',
    typeOfAchievement: 'Award / Honor',
    other: '',
    titleOfAchievement: 'National Forestry Fellow',
    description: 'Awarded fellowship for excellence in Himalayan high-altitude agro-forestry research.',
    dateOfAchievement: '10-04-2025',
    supportingLink: 'https://vcsguuhf.ac.in/fellows/pooja',
    uploadDocument: 'fellowship_certificate.pdf',
    status: 'Pending',
  },
];

export const INITIAL_ACHIEVEMENTS_APPROVED = [
  {
    id: 'ach-app-1',
    createdBy: 'Dr. Pankaj Lal',
    typeOfAchievement: 'Promotion/Career Milestone',
    other: '',
    titleOfAchievement: 'Promoted',
    description: 'Promoted',
    dateOfAchievement: '20-03-2025',
    supportingLink: 'aaa',
    uploadDocument: 'pankaj_lal_promotion.pdf',
    status: 'Approved',
  },
];

export const INITIAL_ACHIEVEMENTS_REJECTED = [
  {
    id: 'ach-rej-1',
    createdBy: 'Rohan Rawat',
    typeOfAchievement: 'Other',
    other: 'Independent Startup',
    titleOfAchievement: 'Eco Agri Venture',
    description: 'Launched hill agri-tech initiative.',
    dateOfAchievement: '15-02-2025',
    supportingLink: 'https://startup.in/ecoagri',
    uploadDocument: 'startup_incorporation.pdf',
    reason: 'Supporting verification documentation was incomplete.',
    status: 'Rejected',
  },
];
