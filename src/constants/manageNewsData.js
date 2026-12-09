
export const DEFAULT_NEWS_CATEGORIES = [
  {
    id: 'cat-1',
    name: 'Research and Innovation',
    status: 'Active',
    createdAt: '2024-01-12',
  },
];

export const DEFAULT_NEWS_TAGS = [
  { id: 'tag-1', name: 'Horticulture', createdAt: '2024-01-10' },
  { id: 'tag-2', name: 'Technology', createdAt: '2024-01-10' },
  { id: 'tag-3', name: 'Education', createdAt: '2024-01-10' },
];

export const DEFAULT_NEWS_ARTICLES = [
  {
    id: 'news-1',
    title: 'VCSG UUHF and NIFTEM-T sign MoU for collaborative research',
    category: 'Research and Innovation',
    status: 'Published',
    author: 'Administrator Alumni',
    date: '4th, April, 2025',
    image:
      'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?w=900',
    description:
      'Veer Chandra Singh Garhwali Uttarakhand University of Horticulture and Forestry, Bharsar, Pauri Garhwal has signed an MoU with NIFTEM - Thanjavur on 26th June 2024.\n\nThe landmark agreement focuses on joint research in post-harvest technology, cold-chain logistics for mountain horticulture, and value addition to high-altitude temperate fruits cultivated across the Garhwal and Kumaon Himalayan belts.\n\nUnder this bilateral partnership, students, researchers, and alumni entrepreneurs will gain direct access to advanced food testing laboratories, pilot processing plants, and incubation support. Faculty exchange programmes and collaborative central research grant submissions will also commence this academic cycle.\n\nUniversity leadership highlighted that empowering local growers and agro-startups with cutting-edge post-harvest processing is crucial for economic resilience and preventing farm distress in Uttarakhand’s hill districts.',
    createdAt: '2025-04-04',
  },
];

export const NEWS_STATUS_OPTIONS = ['Published', 'Draft', 'Unpublish'];
export const CATEGORY_STATUS_OPTIONS = ['Active', 'Inactive'];
