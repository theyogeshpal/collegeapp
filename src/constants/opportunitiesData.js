export const OPPORTUNITY_CATEGORIES = [
  {
    id: 'Placement',
    label: 'Placement',
    slug: 'Placement',
    title: 'Placement',
    breadcrumb: 'Home / Placement',
    icon: 'business-outline',
  },
  {
    id: 'Internship',
    label: 'Internship',
    slug: 'Internship',
    title: 'Internship',
    breadcrumb: 'Home / Internship',
    icon: 'school-outline',
  },
  {
    id: 'Industrial-Visit',
    label: 'Industrial Visit',
    slug: 'Industrial-Visit',
    title: 'Industrial Visit',
    breadcrumb: 'Home / Industrial Visit',
    icon: 'trail-sign-outline',
  },
  {
    id: 'Any other relevant opportunities',
    label: 'Other Opportunities',
    slug: 'Any other relevant opportunities',
    title: 'Any other relevant opportunities',
    breadcrumb: 'Home / Any other relevant opportunities',
    icon: 'layers-outline',
  },
];

export const OPPORTUNITIES_DATA = {
  Internship: [
    {
      id: 'job-1',
      title: 'Internship to Haldiram',
      slug: 'internship-to-haldiram',
      company: 'Haldiram Snacks Pvt. Ltd.',
      companyLogo: null,
      date: 'Friday, April 11, 2025',
      deadline: 'April 11, 2025',
      category: 'Internship',
      categorySlug: 'Internship',
      description: 'Internship for M.Sc. (PHM) students',
      jobContext:
        'Haldiram Snacks Pvt. Ltd. invites applications for a 6-month industrial internship at its Rudrapur plant for postgraduate students of VCSG Uttarakhand University of Horticulture & Forestry. Selected interns will gain comprehensive exposure to post-harvest management, supply chain, and high-altitude produce processing.',
      jobResponsibility: [
        'Assist the Quality Assurance team in inspecting fresh fruit and vegetable lots.',
        'Document batch processing, hygiene adherence, and storage protocols.',
        'Observe temperature-controlled warehousing and packaging lines.',
        'Prepare weekly compliance reports for the plant supervisor.',
      ],
      educationalRequirements:
        'M.Sc. in Post Harvest Management (PHM), Food Technology, or Horticulture from VCSG UUHF.',
      additionalRequirements: [
        'Good understanding of food safety standards (FSSAI/HACCP).',
        'Strong observational skills and punctual work ethic.',
        'Willingness to work on-site at Rudrapur facility.',
      ],
      employeeStatus: 'Full Time',
      location: 'Rudrapur',
      salary: 'Rs 25,000',
      contactPerson: 'Alumni Placement Coordinator / Haldiram HR',
      contactNumber: '01348-297808',
      applyEmail: 'placement@uuhf.ac.in',
      status: 'active',
    },
  ],
  Placement: [],
  'Industrial-Visit': [],
  'Any other relevant opportunities': [],
};
