// Opportunities & Job Posts Data Models (Synced with Laravel JobPostController & Database)

export const OPPORTUNITY_CATEGORIES = [
  { id: 'Placement', label: 'Placement', title: 'Placement', icon: 'business-outline' },
  { id: 'Internship', label: 'Internship', title: 'Internship', icon: 'school-outline' },
  { id: 'Industrial-Visit', label: 'Industrial Visit', title: 'Industrial Visit', icon: 'trail-sign-outline' },
  { id: 'Any other relevant opportunities', label: 'Other Opportunities', title: 'Other Opportunities', icon: 'layers-outline' },
];

export const EMPLOYEE_STATUS_OPTIONS = [
  'Full Time',
  'Part Time',
  'Contractual',
  'Internship',
  'Remote',
];

export const mapJobCategory = (category, jobCategory) => {
  if (typeof category === 'string' && category.trim() && category !== 'Career Placement' && isNaN(Number(category))) {
    return category;
  }
  if (category?.name) return category.name;
  const num = Number(jobCategory !== undefined && jobCategory !== null ? jobCategory : category);
  switch (num) {
    case 1: return 'Placement';
    case 2: return 'Internship';
    case 3: return 'Industrial Visit';
    case 4: return 'Other Opportunities';
    default: return 'Placement';
  }
};

export const mapEmployeeStatus = (status) => {
  if (typeof status === 'string' && isNaN(Number(status))) {
    return status;
  }
  const num = Number(status);
  switch (num) {
    case 1: return 'Full Time';
    case 2: return 'Part Time';
    case 3: return 'Contractual';
    case 4: return 'Internship';
    case 5: return 'Remote';
    default: return 'Full Time';
  }
};

export const formatDeadlineDate = (dateStr) => {
  if (!dateStr || dateStr === 'Open') return 'Open';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
};

export const ALL_SHARE_OPPORTUNITIES = [
  {
    id: 'job-3',
    title: 'Internship to Haldiram',
    slug: 'Internship-to-Haldiram',
    company: 'Haldiram Snacks Pvt Ltd',
    companyLogo: require('../../assets/images/university_logo.png'),
    category: 'Internship',
    employeeStatus: 'Full Time',
    salary: 'Rs 25,000',
    compensation: 'Free Food & Transportation Allowance',
    applicationDeadline: 'Friday, April 11, 2025',
    deadlineDate: '2025-04-11',
    location: 'Rudrapur, Udham Singh Nagar',
    postLink: 'https://www.haldirams.com/careers',
    status: 'Approved',
    jobContext: 'Internship for M.Sc. (PHM) / Horticulture students to gain practical industrial processing experience at Rudrapur plant.',
    jobResponsibility: 'Checking of food samples for quality, documentation of processing stages, monitoring storage conditions, and hygiene auditing.',
    educationalRequirements: 'Completed or pursuing M.Sc. in Post Harvest Management (PHM) or Horticulture from VCSG UUHF.',
    additionalRequirements: 'Basic knowledge of FSSAI food quality protocols and willingness to work on-site in Rudrapur facility.',
    postedBy: 'Taru Negi',
    createdDate: '31st Mar, 2025',
  },
  {
    id: 'job-1',
    title: 'NABARD Student Internship Scheme',
    slug: 'NABARD-student-internship-scheme',
    company: 'NABARD Regional Office',
    companyLogo: require('../../assets/images/university_logo.png'),
    category: 'Internship',
    employeeStatus: 'Full Time',
    salary: 'Rs 15,000',
    compensation: 'As per Internship Guidelines of NABARD',
    applicationDeadline: 'Sunday, March 30, 2025',
    deadlineDate: '2025-03-30',
    location: 'Dehradun & Field Offices',
    postLink: 'https://www.nabard.org/studentinternship/register.aspx',
    status: 'Approved',
    jobContext: 'NABARD Student Internship scheme offers hands-on rural exposure and agricultural credit survey projects.',
    jobResponsibility: 'Conduct field-level studies on agricultural finance, micro-irrigation, and farmer producer organizations (FPOs).',
    educationalRequirements: 'Post Graduate First Year students in Agriculture, Horticulture, or Agro-forestry from VCSG UUHF.',
    additionalRequirements: 'Strong communication skills and familiarity with Garhwal & Kumaon rural geography.',
    postedBy: 'Dr. Pankaj Lal',
    createdDate: '30th Mar, 2025',
  },
];

export const PENDING_SHARE_OPPORTUNITIES = [
  {
    id: 'job-pend-1',
    title: 'Horticulture Research Assistant',
    slug: 'horticulture-research-assistant',
    company: 'Himalayan Organic Bio-Tech',
    companyLogo: require('../../assets/images/university_logo.png'),
    category: 'Placement',
    employeeStatus: 'Full Time',
    salary: 'Rs 35,000',
    compensation: 'Medical insurance & field travel allowance',
    applicationDeadline: 'Tuesday, November 25, 2026',
    deadlineDate: '2026-11-25',
    location: 'Srinagar Garhwal',
    postLink: 'https://himalayanorganic.org/careers',
    status: 'Pending',
    jobContext: 'Opportunity to participate in high-density apple orchard field trials across Tehri and Pauri districts.',
    jobResponsibility: 'Monitor rootstock development, record disease incidence, and interface with progressive orchardists.',
    educationalRequirements: 'B.Sc. / M.Sc. Horticulture from VCSG UUHF with minimum 6.5 OGPA.',
    additionalRequirements: 'Valid driving license for hill topography and field survey capability.',
    postedBy: 'Vikramaditya Rawat',
    createdDate: '10th Nov, 2026',
  },
];

export const MY_SHARE_OPPORTUNITIES = [
  {
    id: 'job-my-1',
    title: 'Internship to Haldiram',
    slug: 'Internship-to-Haldiram',
    company: 'Haldiram Snacks Pvt Ltd',
    companyLogo: require('../../assets/images/university_logo.png'),
    category: 'Internship',
    employeeStatus: 'Full Time',
    salary: 'Rs 25,000',
    compensation: 'Free Food & Accommodation Allowance',
    applicationDeadline: 'Friday, April 11, 2025',
    deadlineDate: '2025-04-11',
    location: 'Rudrapur',
    postLink: 'https://www.haldirams.com/careers',
    status: 'Approved',
    jobContext: 'Internship for M.Sc. (PHM) students.',
    jobResponsibility: 'Checking of food samples for quality and monitoring processing line.',
    educationalRequirements: 'Completed M.Sc. (PHM) from VCSG UUHF.',
    additionalRequirements: 'Punctuality and adherence to food safety norms.',
    postedBy: 'Administrator Alumni',
    createdDate: '31st Mar, 2025',
  },
];
