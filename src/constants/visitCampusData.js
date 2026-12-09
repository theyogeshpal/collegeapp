/**
 * Visit the Campus Data Constants
 * VCSG UUHF Alumni Portal
 */

export const INITIAL_VISIT_CAMPUS_PENDING = [
  {
    id: 'vc-pen-1',
    collegeName: 'College of Forestry, Ranichauri',
    createdBy: 'Vipin Chandola',
    purposeOfVisit: 'Department Interaction & Lab Tour',
    other: '',
    fromDate: '18-05-2025',
    toDate: '19-05-2025',
    additionalComments: 'Would like to interact with final year M.Sc. Forestry batch regarding career pathways.',
    status: 'Pending',
  },
];

export const INITIAL_VISIT_CAMPUS_APPROVED = [
  {
    id: 'vc-app-1',
    collegeName: 'College of Horticulture, Bharsar',
    createdBy: 'Dr. Alok Nautiyal',
    purposeOfVisit: 'Alumni Guest Interaction',
    other: '',
    fromDate: '22-04-2025',
    toDate: '23-04-2025',
    additionalComments: 'Approved by Dean Office. Coordinating accommodation and orchard visit.',
    status: 'Approved',
  },
];

export const INITIAL_VISIT_CAMPUS_REJECTED = [
  {
    id: 'vc-rej-1',
    collegeName: 'College of Hill Agriculture, Chirbatiya',
    createdBy: 'Deepak Joshi',
    purposeOfVisit: 'Other',
    other: 'Commercial Survey',
    fromDate: '10-03-2025',
    toDate: '11-03-2025',
    additionalComments: 'Requested visit to commercial high-density apple orchards.',
    reason: 'Commercial vendor survey is not permitted during academic exams.',
    status: 'Rejected',
  },
];
