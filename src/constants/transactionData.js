

// All Completed / General Transactions
export const DEFAULT_ALL_TRANSACTIONS = [
  {
    id: 'txn-1',
    user: 'Abhishek',
    userEmail: 'uniyalabhi39@gmail.com',
    purpose: 'VCSG UUHF Alumni Association Life Membership',
    type: 'Membership',
    transactionId: 'TXN-9021849102',
    paymentMethod: 'Online UPI (SBI e-Pay)',
    dateAndTime: '20-03-2025 12:45 PM',
    amount: '₹5000.00',
    invoiceNumber: 'INV-2025-0842',
    status: 'Success',
  },
  {
    id: 'txn-2',
    user: 'Akash Kumar',
    userEmail: 'akashchourasiyaabr@gmail.com',
    purpose: 'Annual Alumni Reunion 2025 Delegate Pass',
    type: 'Event',
    transactionId: 'TXN-8192047192',
    paymentMethod: 'Net Banking',
    dateAndTime: '12-04-2025 03:15 PM',
    amount: '₹1200.00',
    invoiceNumber: 'INV-2025-0914',
    status: 'Success',
  },
  {
    id: 'txn-3',
    user: 'Dr. Pankaj Lal',
    userEmail: 'pankaj.forestry@vcsguuhf.ac.in',
    purpose: 'Horticulture Conclave 2025 Registration',
    type: 'Event',
    transactionId: 'TXN-7491028491',
    paymentMethod: 'Debit Card',
    dateAndTime: '02-05-2025 10:20 AM',
    amount: '₹1500.00',
    invoiceNumber: 'INV-2025-1021',
    status: 'Success',
  },
];

// Pending Transactions (Awaiting Admin Offline/Bank Transfer Clearance)
export const DEFAULT_PENDING_TRANSACTIONS = [
  {
    id: 'ptxn-1',
    user: 'Rahul Singh',
    userEmail: 'rahul.hort2018@gmail.com',
    type: 'Membership',
    amount: '₹5000.00',
    createdAt: '12-05-2025 02:15 PM',
    status: 'Pending',
    transactionInfo: 'SBI NEFT UTR: SBIN24910284910 • Bharsar Branch',
    purpose: 'VCSG UUHF Alumni Association Life Membership',
    referenceSlip: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500',
  },
  {
    id: 'ptxn-2',
    user: 'Pooja Sharma',
    userEmail: 'pooja.forestry@gmail.com',
    type: 'Event',
    amount: '₹1200.00',
    createdAt: '14-05-2025 05:40 PM',
    status: 'Pending',
    transactionInfo: 'UPI Ref: 419204810294 • Google Pay',
    purpose: 'Annual Alumni Reunion 2025 Delegate Pass',
    referenceSlip: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500',
  },
];

// Event Transactions
export const DEFAULT_EVENT_TRANSACTIONS = [
  {
    id: 'etxn-1',
    user: 'Akash Kumar',
    userEmail: 'akashchourasiyaabr@gmail.com',
    purpose: 'Annual Alumni Reunion 2025 Delegate Pass',
    transactionId: 'TXN-8192047192',
    paymentMethod: 'Net Banking',
    dateAndTime: '12-04-2025 03:15 PM',
    amount: '₹1200.00',
    invoiceNumber: 'INV-2025-0914',
    status: 'Success',
  },
  {
    id: 'etxn-2',
    user: 'Dr. Pankaj Lal',
    userEmail: 'pankaj.forestry@vcsguuhf.ac.in',
    purpose: 'Horticulture Conclave 2025 Registration',
    transactionId: 'TXN-7491028491',
    paymentMethod: 'Debit Card',
    dateAndTime: '02-05-2025 10:20 AM',
    amount: '₹1500.00',
    invoiceNumber: 'INV-2025-1021',
    status: 'Success',
  },
];

// Membership Transactions
export const DEFAULT_MEMBERSHIP_TRANSACTIONS = [
  {
    id: 'mtxn-1',
    user: 'Abhishek',
    userEmail: 'uniyalabhi39@gmail.com',
    purpose: 'VCSG UUHF Alumni Association Life Membership',
    transactionId: 'TXN-9021849102',
    paymentMethod: 'Online UPI (SBI e-Pay)',
    dateAndTime: '20-03-2025 12:45 PM',
    amount: '₹5000.00',
    invoiceNumber: 'INV-2025-0842',
    status: 'Success',
  },
];

// Legacy backward-compatibility alias
export const INITIAL_TRANSACTIONS = DEFAULT_ALL_TRANSACTIONS;
