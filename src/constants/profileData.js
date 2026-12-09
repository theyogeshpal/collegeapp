export const INITIAL_PROFILE = {
  avatar: null,
  // Personal Info
  fullName: 'Administrator Alumni',
  nickName: '',
  bloodGroup: 'O-',
  birthDate: '12-11-2026',
  collegeName: 'College of Forestry, Ranichauri',
  aboutMe: '',

  // Contact Info
  phoneNumber: '8287205505',
  personalEmail: 'admin@gmail.com',
  linkedinUrl: '',
  facebookUrl: '',
  twitterUrl: '',
  instagramUrl: '',

  // Educational Info
  education: [
    {
      id: 'edu-1',
      degree: 'M.Tech',
      passingYear: '2005',
      institute: 'UTU',
    },
    {
      id: 'edu-2',
      degree: 'B.tech',
      passingYear: '2003',
      institute: 'UTU',
    },
  ],

  // Professional Info
  professional: {
    companyName: '',
    designation: '',
    officeAddress: '',
  },

  // Corresponding Address
  addressInfo: {
    country: 'India',
    state: 'Uttarakhand',
    city: 'Pauri Garhwal',
    pinCode: '',
    address: '',
  },
};

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const COLLEGES_LIST = [
  'College of Forestry, Ranichauri',
  'College of Horticulture, Bharsar',
  'College of Hill Agriculture, Chirbatiya',
  'Krishi Vigyan Kendra, Gaja',
  'Krishi Vigyan Kendra, Lohaghat',
  'VCSG Uttarakhand University of Horticulture & Forestry',
];

export const COUNTRIES_LIST = ['India', 'Nepal', 'United States', 'United Kingdom', 'Canada', 'Australia'];

export const INDIAN_STATES = [
  'Uttarakhand',
  'Uttar Pradesh',
  'Delhi',
  'Himachal Pradesh',
  'Punjab',
  'Haryana',
  'Rajasthan',
  'Maharashtra',
  'Madhya Pradesh',
  'Bihar',
  'West Bengal',
  'Karnataka',
  'Tamil Nadu',
];

export const CITIES_LIST = [
  'Pauri Garhwal',
  'Tehri Garhwal',
  'Dehradun',
  'Rishikesh',
  'Haridwar',
  'Ranichauri',
  'Bharsar',
  'Srinagar Garhwal',
  'Nainital',
  'Almora',
  'New Delhi',
];
