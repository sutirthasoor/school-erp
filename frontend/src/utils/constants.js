// Module IDs
export const MODULES = {
  TEACHER: 'teachers',
  STUDENT: 'students',
  PARENT: 'parents',
  ADMIN: 'admin',
  OFFICE: 'office',
  ACCOUNTING: 'accounting',
  INVENTORY: 'inventory',
  TIMETABLE: 'timetable',
};

// User Roles
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  TEACHER: 'teacher',
  PARENT: 'parent',
  STUDENT: 'student',
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  CHANGE_PASSWORD: '/auth/change-password',

  // Teachers
  TEACHERS: '/teachers',
  TEACHER_STATS: '/teachers/stats',
  TEACHER_GENERATE_ID: '/teachers/generate-id',

  // Students
  STUDENTS: '/students',
  STUDENT_STATS: '/students/stats',
  STUDENT_GENERATE_ROLL: '/students/generate-roll',

  // Parents
  PARENTS: '/parents',
  PARENT_PTM_ATTENDANCE: '/parents/ptm-attendance',

  // Admin
  EXAMS: '/admin/exams',
  EXAM_RESULTS: '/admin/exam-results',
  REPORTS_STUDENT: '/admin/reports/student',
  REPORTS_CLASS: '/admin/reports/class',
  ALLOCATE_TEACHER: '/admin/allocate-teacher',
  TEACHER_ALLOCATIONS: '/admin/teacher-allocations',

  // Office
  FACILITIES: '/office/facilities',
  HOSTELS: '/office/hostels',
  HOSTEL_ROOMS: '/office/hostels/rooms',

  // Accounting
  ACCOUNTS: '/accounting/accounts',
  FINANCIAL_REPORT: '/accounting/financial-report',
  FEE_COLLECTIONS: '/accounting/fee-collections',
  BILLS: '/accounting/bills',
  VOUCHERS: '/accounting/vouchers',
  LEDGERS: '/accounting/ledgers',

  // Inventory
  INVENTORY: '/inventory',
  INVENTORY_STATS: '/inventory/stats',
  INVENTORY_LOW_STOCK: '/inventory/low-stock',
};

// Module Configuration
export const MODULE_CONFIG = {
  teachers: {
    title: 'Teacher Management',
    icon: 'Users',
    color: 'bg-blue-500',
    description: 'Manage teachers, classes, subjects, and allocations',
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  students: {
    title: 'Student Management',
    icon: 'GraduationCap',
    color: 'bg-emerald-500',
    description: 'Track students, academics, attendance, and performance',
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.TEACHER],
  },
  parents: {
    title: 'Parent Management',
    icon: 'BookUser',
    color: 'bg-purple-500',
    description: 'Parent profiles, communication, and PTM tracking',
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.TEACHER],
  },
  admin: {
    title: 'Admin Panel',
    icon: 'Shield',
    color: 'bg-red-500',
    description: 'Exam management, reports, and system configurations',
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  office: {
    title: 'Office Management',
    icon: 'Building2',
    color: 'bg-amber-500',
    description: 'Facilities, hostel, and administrative operations',
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  accounting: {
    title: 'Accounting',
    icon: 'IndianRupee',
    color: 'bg-green-500',
    description: 'Revenue, fees, bills, vouchers, and financial reports',
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  inventory: {
    title: 'Inventory Management',
    icon: 'Package',
    color: 'bg-indigo-500',
    description: 'Track school assets, supplies, and stock levels',
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  timetable: {
    title: 'Timetable & Scheduling',
    icon: 'CalendarCheck',
    color: 'bg-pink-500',
    description: 'Class schedules, exam timetables, and calendar',
    requiredRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.TEACHER],
    comingSoon: true,
  },
};

// Status Colors
export const STATUS_COLORS = {
  active: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-700',
  overdue: 'bg-red-100 text-red-700',
  paid: 'bg-green-100 text-green-700',
  unpaid: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  default: 'bg-gray-100 text-gray-700',
};

// Fee Types
export const FEE_TYPES = {
  TUITION: 'tuition',
  LATE: 'late',
  EXAM: 'exam',
  FINE: 'fine',
  INFRASTRUCTURE: 'infrastructure',
};

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
};

// School Sections
export const SCHOOL_SECTIONS = {
  PRIMARY: 'Primary',
  MIDDLE: 'Middle',
  HIGH: 'High',
  SENIOR_SECONDARY: 'Senior Secondary',
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Session expired. Please login again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'Resource not found.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  DUPLICATE_ENTRY: 'This record already exists.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  CREATED: 'Record created successfully!',
  UPDATED: 'Record updated successfully!',
  DELETED: 'Record deleted successfully!',
  SAVED: 'Changes saved successfully!',
  LOGIN: 'Welcome back! Login successful.',
  LOGOUT: 'Logged out successfully.',
};

// Pagination Defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'DD MMM YYYY',
  DISPLAY_WITH_TIME: 'DD MMM YYYY, HH:mm',
  API: 'YYYY-MM-DD',
  API_WITH_TIME: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
  TIME: 'HH:mm',
};

// File Upload
export const UPLOAD = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  ALLOWED_DOC_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
};

// Module Icons Mapping
export const MODULE_ICONS = {
  Users: 'Users',
  GraduationCap: 'GraduationCap',
  BookUser: 'BookUser',
  Shield: 'Shield',
  Building2: 'Building2',
  IndianRupee: 'IndianRupee',
  Package: 'Package',
  CalendarCheck: 'CalendarCheck',
};

// Quick Actions
export const QUICK_ACTIONS = [
  {
    id: 'add-student',
    label: 'Add Student',
    icon: 'GraduationCap',
    path: '/modules/students/add',
    roles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  {
    id: 'add-teacher',
    label: 'Add Teacher',
    icon: 'Users',
    path: '/modules/teachers/add',
    roles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  {
    id: 'create-exam',
    label: 'Create Exam',
    icon: 'CalendarCheck',
    path: '/modules/admin/exams/create',
    roles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  {
    id: 'collect-fee',
    label: 'Collect Fee',
    icon: 'IndianRupee',
    path: '/modules/accounting/fees/collect',
    roles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  {
    id: 'add-inventory',
    label: 'Add Inventory Item',
    icon: 'Package',
    path: '/modules/inventory/add',
    roles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
  {
    id: 'manage-facility',
    label: 'Manage Facility',
    icon: 'Building2',
    path: '/modules/office/facilities',
    roles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
  },
];