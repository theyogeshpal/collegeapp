// ========================================================
// VCSG UUHF - BE A MENTOR DATASETS
// Synced 1:1 with Laravel Backend BeMentorController.php
// and Screenshots 3, 4, 5:
// - alumni/be_mentor/index (Pending)
// - alumni/be_mentor/Approved (Approved)
// - alumni/be_mentor/Rejected (Rejected)
// ========================================================

export const INITIAL_APPROVED_MENTORS = [
  {
    id: 'mentor-1',
    createdById: 7,
    createdBy: 'Baishali Mishra',
    areasOfMentoring: 'Research',
    anyOther: '',
    menteeLevel: 'Postgraduate Students, PhD Scholars',
    availability: '16-10-2025 12:02 PM',
    modeOfCommunication: 'Video Calls',
    additionalInformation: 'It will be informative',
    status: 'Approved',
    reason: '',
  },
  {
    id: 'mentor-2',
    createdById: 8,
    createdBy: 'TARU NEGI',
    areasOfMentoring: 'Research',
    anyOther: '',
    menteeLevel: 'Undergraduate Students, Postgraduate Students, PhD Scholars',
    availability: '22-09-2025 03:11 PM',
    modeOfCommunication: 'Video Calls',
    additionalInformation: 'research',
    status: 'Approved',
    reason: '',
  },
  {
    id: 'mentor-3',
    createdById: 7,
    createdBy: 'Baishali Mishra',
    areasOfMentoring: 'Industrial Insights',
    anyOther: '',
    menteeLevel: 'Undergraduate Students, Postgraduate Students, PhD Scholars',
    availability: '10-04-2025 09:10 AM',
    modeOfCommunication: 'Video Calls',
    additionalInformation: 'Industrial Insights for students',
    status: 'Approved',
    reason: '',
  },
  {
    id: 'mentor-4',
    createdById: 8,
    createdBy: 'TARU NEGI',
    areasOfMentoring: 'Research',
    anyOther: '',
    menteeLevel: 'Postgraduate Students, PhD Scholars',
    availability: '11-04-2025',
    modeOfCommunication: 'Video Calls',
    additionalInformation: 'Talk on research',
    status: 'Approved',
    reason: '',
  },
];

export const INITIAL_PENDING_MENTORS = [];

export const INITIAL_REJECTED_MENTORS = [];
