
export const APPLICATION_SETTINGS_TABS = [
  { id: 'app', label: 'Application Setting', icon: 'settings-outline' },
  { id: 'storage', label: 'Storage Setting', icon: 'cloud-upload-outline' },
  { id: 'color', label: 'Color & Custom Code', icon: 'color-palette-outline' },
  { id: 'logo', label: 'Logo Setting', icon: 'image-outline' },
  { id: 'maintenance', label: 'Maintenance Mode', icon: 'construct-outline' },
  { id: 'cache', label: 'Cache Settings', icon: 'flash-outline' },
];

export const INITIAL_APPLICATION_SETTING = {
  appName: 'The Official Alumni Network of VCSG Uttarakhand University of Horticulture and Forestry, Bharsar',
  appUrl: 'https://alumni.nccfdemo.com',
  appEmail: 'alumniuuhf@gmail.com',
  appContact: '01348-297808',
  appLocation: 'Bharsar, Pauri Garhwal Uttarakhand, India',
  appCopyright: 'ALL Right Reserved UTTARAKHAND UNIVERSITY OF HORTICULTURE AND FORESTRY',
  developedBy: 'NCCF',
  timezone: 'Asia/Kolkata',
};

export const TIMEZONE_OPTIONS = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'Europe/London',
  'Asia/Dubai',
  'Asia/Singapore',
  'Australia/Sydney',
];

export const INITIAL_STORAGE_SETTING = {
  driver: 'Public',
};

export const INITIAL_COLOR_SETTING = {
  systemColor: 'Default',
  customCss: '/*css code here*/',
  customJs: '// js code here',
};

export const SYSTEM_COLOR_OPTIONS = ['Default', 'Green', 'Blue', 'Purple', 'Orange'];

export const INITIAL_LOGO_SETTING = {
  appPreloader: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=300',
  logoBlack: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=300',
  logoWhite: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=300',
  appFavIcon: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=100',
  loginLeftImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400',
};

export const INITIAL_MAINTENANCE_SETTING = {
  mode: 'Live',
  secretKey: '',
  url: 'https://alumni.nccfdemo.com/',
};

export const CACHE_SETTINGS_ITEMS = [
  { id: 'view', label: 'Clear View Cache' },
  { id: 'route', label: 'Clear Route Cache' },
  { id: 'config', label: 'Clear Config Cache' },
  { id: 'app', label: 'Application Clear Cache' },
  { id: 'storage', label: 'Storage Link' },
];

export const DEFAULT_CONFIG_TOGGLES = [
  {
    key: 'disable_registration',
    label: 'Disable Registration',
    category: 'User Access & Registration',
    description: 'Disable public registration so new users cannot register',
    helpText: 'If enabled, the public registration link and form will be disabled. Only administrators will be able to register or import alumni accounts.',
    value: false,
    hasConfigure: false,
  },
  {
    key: 'registration_approval',
    label: 'Registration Approval',
    category: 'User Access & Registration',
    description: 'Require admin approval before newly registered users can log in',
    helpText: 'When enabled, new users who register will have their accounts placed in pending state until an administrator approves them from Manage Alumni.',
    value: false,
    hasConfigure: false,
  },
  {
    key: 'email_verification_status',
    label: 'Email Verification',
    category: 'User Access & Registration',
    description: 'Send verification link/OTP to user email upon registration',
    helpText: 'When enabled, users must verify their email address before accessing their alumni profile and dashboard.',
    value: false,
    hasConfigure: true,
    configureKey: 'smtpMail',
  },
  {
    key: 'app_mail_status',
    label: 'Mail Configuration',
    category: 'Services & Communication',
    description: 'Enable system outgoing emails via SMTP server',
    helpText: 'Configure your SMTP mail server credentials (host, port, username, password) to deliver system transactional emails and OTPs.',
    value: true,
    hasConfigure: true,
    configureKey: 'smtpMail',
  },
  {
    key: 'app_sms_status',
    label: 'SMS Configuration',
    category: 'Services & Communication',
    description: 'Enable SMS gateway for sending OTPs and mobile alerts',
    helpText: 'Set up your SMS provider API credentials (Twilio, Vonage, etc.) to deliver SMS notifications to alumni phone numbers.',
    value: false,
    hasConfigure: true,
    configureKey: 'sms',
  },
  {
    key: 'pusher_status',
    label: 'Pusher Notification / Realtime',
    category: 'Services & Communication',
    description: 'Enable real-time broadcasting, push notifications, and live chat',
    helpText: 'Configure Pusher App ID, Key, Secret, and Cluster for real-time messaging, instant notifications, and event updates.',
    value: false,
    hasConfigure: true,
    configureKey: 'pusher',
  },
  {
    key: 'google_login_status',
    label: 'Google Social Login',
    category: 'Social Authentication',
    description: 'Allow alumni to sign in using their Google account',
    helpText: 'Create OAuth credentials in Google Cloud Console with authorized redirect URI: https://alumni.nccfdemo.com/auth/google/callback.',
    value: false,
    hasConfigure: true,
    configureKey: 'googleLogin',
  },
  {
    key: 'facebook_login_status',
    label: 'Facebook Social Login',
    category: 'Social Authentication',
    description: 'Allow alumni to sign in using their Facebook account',
    helpText: 'Create a Meta Developer app and set authorized OAuth redirect URL to: https://alumni.nccfdemo.com/auth/facebook/callback.',
    value: false,
    hasConfigure: true,
    configureKey: 'facebookLogin',
  },
  {
    key: 'google_recaptcha_status',
    label: 'Google reCAPTCHA',
    category: 'Security & Spam Protection',
    description: 'Protect login and registration forms from automated bot attacks',
    helpText: 'Generate reCAPTCHA v2/v3 Site Key and Secret Key from Google Admin Console to secure your forms against bots.',
    value: false,
    hasConfigure: true,
    configureKey: 'googleRecaptcha',
  },
  {
    key: 'google_analytics_status',
    label: 'Google Analytics',
    category: 'Analytics & Tracking',
    description: 'Track portal visitor statistics, user journeys, and page views',
    helpText: 'Enter your Google Analytics Measurement ID (G-XXXXXXXXXX) to monitor portal traffic metrics.',
    value: false,
    hasConfigure: true,
    configureKey: 'googleAnalytics',
  },
  {
    key: 'cookie_status',
    label: 'Cookie Consent Banner',
    category: 'Compliance & Legal',
    description: 'Display GDPR compliant cookie notice banner to visitors',
    helpText: 'Shows a customizable cookie consent notice banner to first-time visitors with an agreement button.',
    value: true,
    hasConfigure: true,
    configureKey: 'cookieConsent',
  },
  {
    key: 'two_factor_googleauth_status',
    label: 'Google 2FA (Two-Factor Auth)',
    category: 'Security & Spam Protection',
    description: 'Require Google Authenticator 6-digit OTP for admin logins',
    helpText: 'Enforces two-step authentication using Google Authenticator app for enhanced account security.',
    value: false,
    hasConfigure: false,
  },
  {
    key: 'app_preloader_status',
    label: 'Preloader Animation',
    category: 'System & Performance',
    description: 'Display loading spinner animation while page contents load',
    helpText: 'Shows a university branded animated preloader icon when transitioning between pages.',
    value: true,
    hasConfigure: false,
  },
  {
    key: 'show_language_switcher',
    label: 'Show Language Switcher',
    category: 'System & Performance',
    description: 'Display language selector dropdown on navigation bar',
    helpText: 'Enables the language dropdown in top navbar allowing users to switch between supported languages.',
    value: true,
    hasConfigure: false,
  },
  {
    key: 'app_debug',
    label: 'App Debug Mode',
    category: 'System & Performance',
    description: 'Show detailed error stack traces (disable in production)',
    helpText: 'When active, detailed PHP/Laravel stack traces are displayed upon exceptions. Must remain disabled in live production.',
    value: false,
    hasConfigure: false,
  },
  {
    key: 'force_ssl',
    label: 'Force SSL / HTTPS',
    category: 'Security & Spam Protection',
    description: 'Automatically redirect all HTTP traffic to secure HTTPS',
    helpText: 'Forces all incoming web connections to use encrypted HTTPS protocol.',
    value: true,
    hasConfigure: false,
  },
];

export const DEFAULT_INTEGRATION_CONFIGS = {
  smtpMail: {
    driver: 'smtp',
    host: 'smtp.gmail.com',
    port: '587',
    username: 'vm6715115@gmail.com',
    password: 'lgporrnrogvkqjfg',
    encryption: 'tls',
    fromAddress: 'vm6715115@gmail.com',
    fromName: 'UUHFALUMNI',
  },
  sms: {
    driver: 'Twilio',
    accountSid: 'AC9283748291029384758291029384758',
    authToken: 'auth_token_vcsg_secure_sms',
    fromNumber: '+1234567890',
  },
  pusher: {
    appId: '1689201',
    key: 'd92a017281bc8910a721',
    secret: 'e8192a091823bb19028a',
    cluster: 'ap2',
  },
  googleLogin: {
    clientId: '782910384729-vcsg-alumni.apps.googleusercontent.com',
    clientSecret: 'GOCSPX-vcsg********************',
    callbackUrl: 'https://alumni.nccfdemo.com/auth/google/callback',
  },
  facebookLogin: {
    appId: '109283746591029',
    appSecret: 'fb_sec_********************',
    callbackUrl: 'https://alumni.nccfdemo.com/auth/facebook/callback',
  },
  googleRecaptcha: {
    siteKey: '6Ld_vcsg_recaptcha_site_key_alumni_network',
    secretKey: '6Ld_vcsg_recaptcha_secret_key_alumni_network',
  },
  googleAnalytics: {
    measurementId: 'G-VCSG7291084',
  },
  cookieConsent: {
    title: 'We value your privacy',
    description: 'We use cookies to enhance your experience and analyze our website traffic.',
    agreeText: 'Accept All',
  },
};

export const INITIAL_REGISTRATION_FORM_SETTINGS = {
  selectBatch: true,
  selectDepartment: false,
  selectCourse: true,
  selectDiscipline: true,
  selectPassingYear: true,
  inputRoleNumber: true,
  attachment: true,
  dateOfBirth: true,
  gender: true,
};

export const REGISTRATION_FIELD_DEFINITIONS = [
  {
    key: 'selectBatch',
    label: 'Select Batch',
    description: '(Those options will come from the batch settings.)',
  },
  {
    key: 'selectDepartment',
    label: 'Select Department',
    description: '(Those options will come from the department settings.)',
  },
  {
    key: 'selectCourse',
    label: 'Select Course',
    description: '(Those options will come from the course settings.)',
  },
  {
    key: 'selectDiscipline',
    label: 'Select Discipline',
    description: '(Those options will come from the discipline settings.)',
  },
  {
    key: 'selectPassingYear',
    label: 'Select Passing Year',
    description: '(Those options will come from the passing year settings.)',
  },
  {
    key: 'inputRoleNumber',
    label: 'Input Role Number',
    description: '(A input field to take the alumni role number?)',
  },
  {
    key: 'attachment',
    label: 'Attachment',
    description: '(A attachment filed to take any required attachment.)',
  },
  {
    key: 'dateOfBirth',
    label: 'Date Of Birth',
    description: '(A date field to take date of birth input.)',
  },
  {
    key: 'gender',
    label: 'Gender',
    description: '(Those options will show the gender list)',
  },
];

export const EXTRA_FIELD_TYPES = [
  { id: 'text', label: 'Text Field', icon: 'text-outline' },
  { id: 'number', label: 'Number', icon: 'calculator-outline' },
  { id: 'select', label: 'Select', icon: 'list-outline' },
  { id: 'checkbox', label: 'Checkbox Group', icon: 'checkbox-outline' },
  { id: 'radio', label: 'Radio Group', icon: 'radio-button-on-outline' },
  { id: 'textarea', label: 'Text Area', icon: 'document-text-outline' },
];

export const DEFAULT_EXTRA_FIELDS = [
  { id: 'ef-1', type: 'text', label: 'Alternative Contact Number', placeholder: 'Enter secondary phone', required: false },
  { id: 'ef-2', type: 'select', label: 'Current Employment Status', placeholder: 'Select status', required: false },
];

export const DEFAULT_CURRENCIES = [
  { id: 'cur-1', sl: 1, code: 'SAR', symbol: 'SR', placement: 'before' },
  { id: 'cur-2', sl: 2, code: 'MXN', symbol: '$', placement: 'before' },
  { id: 'cur-3', sl: 3, code: 'GBP', symbol: '£', placement: 'after' },
  { id: 'cur-4', sl: 4, code: 'INR (Current Currency)', symbol: '₹', placement: 'before', isCurrent: true },
  { id: 'cur-5', sl: 5, code: 'BDT', symbol: '৳', placement: 'before' },
  { id: 'cur-6', sl: 6, code: 'USD', symbol: '$', placement: 'before' },
];

export const DEFAULT_GATEWAYS = [
  {
    id: 'gw-1',
    sl: 1,
    title: 'Paypal',
    slug: 'paypal',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg',
    status: 'Active',
    mode: 'Sandbox',
    clientId: 'sb-client-paypal-demo-key-123',
    secretKey: 'sb-secret-paypal-demo-secret-456',
  },
  {
    id: 'gw-2',
    sl: 2,
    title: 'Stripe',
    slug: 'stripe',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg',
    status: 'Active',
    mode: 'Sandbox',
    clientId: 'pk_test_stripe_demo_key_123',
    secretKey: 'sk_test_stripe_demo_secret_456',
  },
  {
    id: 'gw-3',
    sl: 3,
    title: 'Razorpay',
    slug: 'razorpay',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg',
    status: 'Active',
    mode: 'Sandbox',
    clientId: 'rzp_test_vcsg_demo_123',
    secretKey: 'rzp_sec_vcsg_demo_456',
  },
  {
    id: 'gw-4',
    sl: 4,
    title: 'Instamojo',
    slug: 'instamojo',
    logo: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150',
    status: 'Active',
    mode: 'Sandbox',
    clientId: 'test_instamojo_client_123',
    secretKey: 'test_instamojo_sec_456',
  },
  {
    id: 'gw-5',
    sl: 5,
    title: 'Mollie',
    slug: 'mollie',
    logo: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150',
    status: 'Active',
    mode: 'Sandbox',
    clientId: 'test_mollie_live_demo',
    secretKey: 'test_mollie_sec_demo',
  },
  {
    id: 'gw-6',
    sl: 6,
    title: 'Paystack',
    slug: 'paystack',
    logo: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150',
    status: 'Active',
    mode: 'Sandbox',
    clientId: 'pk_test_paystack_demo',
    secretKey: 'sk_test_paystack_demo',
  },
  {
    id: 'gw-7',
    sl: 7,
    title: 'Sslcommerz',
    slug: 'sslcommerz',
    logo: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150',
    status: 'Active',
    mode: 'Sandbox',
    clientId: 'ssl_store_id_demo',
    secretKey: 'ssl_store_password_demo',
  },
  {
    id: 'gw-8',
    sl: 8,
    title: 'Flutterwave',
    slug: 'flutterwave',
    logo: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150',
    status: 'Active',
    mode: 'Sandbox',
    clientId: 'FLWPUBK_TEST-demo',
    secretKey: 'FLWSECK_TEST-demo',
  },
];

export const DEFAULT_LANGUAGES = [
  {
    id: 'lang-1',
    sl: 1,
    name: 'English',
    isDefault: true,
    isoCode: 'en',
    rtl: 'No',
    font: 'No',
    flag: 'https://flagcdn.com/w80/gb.png',
  },
];

export const ISO_CODE_OPTIONS = [
  { code: 'en', name: 'English (en)' },
  { code: 'hi', name: 'Hindi (hi)' },
  { code: 'es', name: 'Spanish (es)' },
  { code: 'fr', name: 'French (fr)' },
  { code: 'ar', name: 'Arabic (ar)' },
  { code: 'de', name: 'German (de)' },
  { code: 'ru', name: 'Russian (ru)' },
  { code: 'zh', name: 'Chinese (zh)' },
  { code: 'ja', name: 'Japanese (ja)' },
];

export const SAMPLE_TRANSLATION_KEYS = [
  { key: 'dashboard', value: 'Dashboard' },
  { key: 'welcome_back', value: 'Welcome Back' },
  { key: 'alumni_network', value: 'Alumni Network' },
  { key: 'events', value: 'Events' },
  { key: 'gallery', value: 'Photo Gallery' },
  { key: 'contact_us', value: 'Contact Us' },
];

export const DEFAULT_BATCHES = [
  { id: 'batch-1', sl: 1, name: '2025' },
  { id: 'batch-2', sl: 2, name: '2024' },
  { id: 'batch-3', sl: 3, name: '2023' },
  { id: 'batch-4', sl: 4, name: '2022' },
  { id: 'batch-5', sl: 5, name: '2021' },
  { id: 'batch-6', sl: 6, name: '2020' },
  { id: 'batch-7', sl: 7, name: '2019' },
  { id: 'batch-8', sl: 8, name: '2018' },
  { id: 'batch-9', sl: 9, name: '2017' },
  { id: 'batch-10', sl: 10, name: '2016' },
];

export const DEFAULT_COURSES = [
  { id: 'course-1', sl: 1, name: 'Doctor of Philosophy (Ph.D.)' },
  { id: 'course-2', sl: 2, name: 'Masters of Science (M.Sc.)' },
  { id: 'course-3', sl: 3, name: 'Bachelors of Science (B.Sc.)/ B.Sc. (Hons.)' },
];

export const DEFAULT_DISCIPLINES = [
  { id: 'disc-1', sl: 1, name: 'Sivi And Agro', shortName: 'SAF', courseDegree: 'Doctor of Philosophy (Ph.D.)' },
  { id: 'disc-2', sl: 2, name: 'Agronomy', shortName: 'Agronomy', courseDegree: 'Masters of Science (M.Sc.)' },
  { id: 'disc-3', sl: 3, name: 'Extension Education', shortName: 'Extension Education', courseDegree: 'Masters of Science (M.Sc.)' },
  { id: 'disc-4', sl: 4, name: 'Environmental Sciences', shortName: 'ES', courseDegree: 'Masters of Science (M.Sc.)' },
  { id: 'disc-5', sl: 5, name: 'Forest Products and Utilization', shortName: 'Forest Products and Utilization', courseDegree: 'Masters of Science (M.Sc.)' },
  { id: 'disc-6', sl: 6, name: 'Forest Biology and Tree Improvement', shortName: 'Forest Biology and Tree Improvement', courseDegree: 'Masters of Science (M.Sc.)' },
];

export const DEFAULT_PASSING_YEARS = [
  { id: 'py-1', sl: 1, year: '2026' },
  { id: 'py-2', sl: 2, year: '2025' },
  { id: 'py-3', sl: 3, year: '2024' },
  { id: 'py-4', sl: 4, year: '2023' },
  { id: 'py-5', sl: 5, year: '2022' },
  { id: 'py-6', sl: 6, year: '2021' },
  { id: 'py-7', sl: 7, year: '2020' },
  { id: 'py-8', sl: 8, year: '2019' },
  { id: 'py-9', sl: 9, year: '2018' },
  { id: 'py-10', sl: 10, year: '2017' },
];

export const DEFAULT_COLLEGES = [
  { id: 'col-1', sl: 1, name: 'College of Forestry' },
  { id: 'col-2', sl: 2, name: 'College of Agriculture' },
  { id: 'col-3', sl: 3, name: 'College of Horticulture' },
];

export const DEFAULT_APPLICATION_EMAIL_TEMPLATES = [
  {
    id: 'email-tpl-1',
    category: 'Email Verification',
    subject: 'Verify Your Account',
    body: "Hello, {{username}} Thank you for creating an account with us. We're excited to have you as a part of our community! Before you can start using your account, we need to verify your email address. Please click on the link below to complete the verification process: Your Otp is: {{otp}}",
    tags: ['{{username}}', '{{otp}}'],
  },
  {
    id: 'email-tpl-2',
    category: 'Password Reset',
    subject: 'Reset your password',
    body: "We're sending you this email because you requested a password reset. Please use the OTP code below to create a new password: OTP Code: {{otp}} If you didn't request a password reset, you can safely ignore this email. Your password will not be changed. Thank you!",
    tags: ['{{otp}}'],
  },
  {
    id: 'email-tpl-3',
    category: 'Account Approval',
    subject: 'Your Account Approved',
    body: 'We are pleased to inform you that your account application has been approved and your account is now active. Thank you!',
    tags: [],
  },
  {
    id: 'email-tpl-4',
    category: 'Account Reject',
    subject: 'Your Account Rejected',
    body: 'We are pleased to inform you that your account application has been rejected and your account is now inactive. Please contact with admin Thank you!',
    tags: [],
  },
  {
    id: 'email-tpl-5',
    category: 'Ticket Reservation',
    subject: 'Ticket Reservation',
    body: 'Hi {{username}}, Thank you for reserving your tickets with us. Your booking has been confirmed with the following details: Ticket No: {{ticket_number}} Please keep this confirmation email for your records. If you have any questions or need further assistance, please feel free to contact us at: Phone: {{app_contact_number}} Email: {{app_email}} We look forward to welcoming you to the event! Regards, {{app_name}} Click here to more view your Ticket Reservation details. {{link}}',
    tags: ['{{username}}', '{{ticket_number}}', '{{app_contact_number}}', '{{app_email}}', '{{app_name}}', '{{link}}'],
  },
  {
    id: 'email-tpl-6',
    category: 'Membership Apply Application',
    subject: 'Membership Apply Application',
    body: 'Hi {{username}}, Thank you for applying for membership with us. We have received your membership application and will review it shortly. We will notify you once your application has been processed. If you have any questions or need further assistance, please feel free to contact us at: Phone: {{app_contact_number}} Email: {{app_email}} Regards, {{app_name}} Click here to more view your Membership Apply Application details. {{link}}',
    tags: ['{{username}}', '{{app_contact_number}}', '{{app_email}}', '{{app_name}}', '{{link}}'],
  },
  {
    id: 'email-tpl-7',
    category: 'Event Purchase',
    subject: 'Event Purchase',
    body: 'Hi {{username}}, Thank you for your purchase. Your order with the following details has been confirmed: Order No: {{transaction_no}} If you have any questions or need assistance, please feel free to contact us at: Phone: {{app_contact_number}} Email: {{app_email}} We look forward to seeing you at the event! Regards, {{app_name}} Click here to more view your Event Purchase details. {{link}}',
    tags: ['{{username}}', '{{transaction_no}}', '{{app_contact_number}}', '{{app_email}}', '{{app_name}}', '{{link}}'],
  },
];

