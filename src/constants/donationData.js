

export const DEFAULT_DONATION_CATEGORIES = [
  {
    id: 'dcat-1',
    name: 'Environmental Conservation',
    slug: 'environmental-conservation',
    status: 'Active',
    campaignsCount: 3,
    createdAt: '2024-01-10',
  },
  {
    id: 'dcat-2',
    name: 'Education Access',
    slug: 'education-access',
    status: 'Active',
    campaignsCount: 2,
    createdAt: '2024-01-12',
  },
  {
    id: 'dcat-3',
    name: 'Community Funding',
    slug: 'community-funding',
    status: 'Active',
    campaignsCount: 4,
    createdAt: '2024-01-15',
  },
];

export const DEFAULT_CAMPAIGN_DONATIONS = [
  {
    id: 'camp-1',
    title: 'Himalayan Temperate Fruit Gene-Bank Endowment',
    category: 'Environmental Conservation',
    goalAmount: '₹10,00,000',
    raisedAmount: '₹6,40,000',
    progress: 64,
    status: 'Active',
    donorsCount: 48,
    createdAt: '2024-02-01',
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600',
  },
  {
    id: 'camp-2',
    title: 'Bharsar Girls Hostel Digital Learning Lab',
    category: 'Education Access',
    goalAmount: '₹5,00,000',
    raisedAmount: '₹4,10,000',
    progress: 82,
    status: 'Active',
    donorsCount: 35,
    createdAt: '2024-02-15',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600',
  },
  {
    id: 'camp-3',
    title: 'Garhwal Hill Farmers Winter Cold-Chain Fund',
    category: 'Community Funding',
    goalAmount: '₹8,00,000',
    raisedAmount: '₹5,20,000',
    progress: 65,
    status: 'Active',
    donorsCount: 42,
    createdAt: '2024-03-01',
    image: 'https://images.unsplash.com/photo-1592417817098-8f3d6910985c?w=600',
  },
];

export const DONATION_STATUS_OPTIONS = ['Active', 'Inactive'];
