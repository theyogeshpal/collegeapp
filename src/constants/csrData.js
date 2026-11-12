// ========================================================
// VCSG UUHF - CSR & RECRUIT CAMPUS DATA
// Synced 1:1 with Laravel Backend & Admin Panel Screenshots
// - recruit_campus/index (Screenshot 2)
// - admin/csr_images/index (Screenshot 4 & 5)
// - admin/csr_details/index (CSRDetails Model)
// ========================================================

export const INITIAL_RECRUIT_CAMPUS_LEADS = [
  {
    id: 'rc-1',
    batch: '2021',
    name: 'TARU NEGI',
    email: 'TARUNEGI12@GMAIL.COM',
    contactNo: '8894601523',
    message: 'Seeking talented graduates for Horticulture Research Associate & Agro-Extension Officer vacancies in Uttarakhand regional office.',
    date: '28-03-2025',
    status: 'Pending',
  },
  {
    id: 'rc-2',
    batch: '2019',
    name: 'Rohan Rawat',
    email: 'rohan.rawat@himalayanagri.com',
    contactNo: '9876543210',
    message: 'Campus hiring drive for B.Sc. Forestry & Food Processing specialists at Himalayan Agri-Tech Dehradun. 6 positions open.',
    date: '15-04-2025',
    status: 'In Review',
  },
  {
    id: 'rc-3',
    batch: '2022',
    name: 'Priyanka Semwal',
    email: 'priyanka.s@biofarms.in',
    contactNo: '9412098765',
    message: 'Invitation to collaborate on organic orchard cultivation & tissue culture laboratory internships with Pauri Garhwal farms.',
    date: '02-05-2025',
    status: 'Approved',
  },
];

export const INITIAL_CSR_VERTICALS = [
  {
    id: 'vert-1',
    slug: 'Students-Grants',
    title: 'Students Grants',
    status: 'Active',
    isBadge: true,
    badgeText: 'Student Grants >>',
    badgeColor: '#65A30D', // Olive/Green badge like screenshot 4 & 5
    image: null,
    description: 'Financial aid and scholarships for underprivileged and meritorious students of VCSG UUHF.',
  },
  {
    id: 'vert-2',
    slug: 'Green-Initiatives',
    title: 'Green Initiatives',
    status: 'Active',
    isBadge: false,
    image: require('../../assets/images/campus_orchards.jpg'),
    description: 'High-altitude ecological conservation, native Himalayan afforestation, and watershed management projects.',
  },
  {
    id: 'vert-3',
    slug: 'RD',
    title: 'R&D',
    status: 'Active',
    isBadge: false,
    image: require('../../assets/images/news/news1_niftem.jpg'),
    description: 'Advanced research in pomology, post-harvest technology, aromatic plants, and climate-resilient horticulture.',
  },
  {
    id: 'vert-4',
    slug: 'Infrastructure',
    title: 'Infrastructure',
    status: 'Active',
    isBadge: false,
    image: require('../../assets/images/campus_ranichauri.jpg'),
    description: 'Modernization of academic halls, hi-tech climate controlled polyhouses, and state-of-the-art laboratories.',
  },
];

export const CSR_DETAILS_CONFIG = {
  title: 'CORPORATE SOCIAL RESPONSIBILITY (CSR)',
  description:
    'VCSG UUHF Himalayan Education Center/Alumni Association invites partnerships with organizations and individuals interested in investing in the Institute’s mission. Your generous contributions would go a long way towards supporting our mission to foster innovative research and education initiatives that benefit society. We invite you to get in touch with us to identify and explore causes and projects that would benefit most from your support.\n\nAll contributions will be acknowledged appropriately and the necessary receipts and documents for tax purposes will be sent to the contributors within the deadlines for tax purposes as required. Periodic reports will also be sent to the contributors as required.',
  project: 'Projects',
  projectDescription:
    'The Institute has identified several areas and projects that could benefit greatly from corporate, alumni and philanthropic support. Many of these projects fall under the Corporate Social Responsibility categories listed in the CSR Rules 2014 (Schedule VII).',
  csrFunding: 'CSR Funding',
  csrFundingDescription:
    'We invite corporates to support projects under Corporate Social Responsibility (CSR Rules, 2014). We would be happy to discuss and explore these projects and partnerships in detail. VCSG UUHF Himalayan Education Center/Alumni Association will take responsibility for preparation and submission of necessary documents required by your organization’s CSR Committees. Get in touch with us at csr.df@uuhf.ac.in or 01348-297808.',
  title2: 'Corporates can contribute in general to VCSG UUHF in one of two ways',
  byChequeDd: 'By Cheque/DD',
  byChequeDdDescription:
    'Contributions can be made via cheque/DD with a covering letter/email stating the name and details of the project. Cheque/DD can be drawn in the name of “VCSG UUHF Himalayan Education Center/Alumni Association” and sent to: CEO, VCSG UUHF Himalayan Education Center/Alumni Association, Bharsar– 246123, Pauri, Uttrakhand, India.',
  byChequeDdMobile: '01348-297808',
  byChequeDdEmail: 'alumniuuhf@gmail.com',
  byBankTransfer: 'By Bank transfer',
  byBankTransferDescription:
    'Please get in touch with us at alumniuuhf@gmail.com for details of VCSG UUHF account for Bank transfers as and when appropriate. In the case of Bank transfer, a follow-up email stating the purpose, contact details, transaction reference number and any other necessary details in order would be required for administrative purposes.',
  byBankTransferMobile: '01348-297808',
  byBankTransferEmail: 'alumniuuhf@gmail.com',
};
