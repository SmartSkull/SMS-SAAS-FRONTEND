import axios, { type AxiosRequestConfig } from 'axios';
import { auth } from './auth';

// Client always uses /api (proxied by Next.js rewrites to the backend)
// Server-side uses the backend URL directly via BACKEND_URL (no NEXT_PUBLIC_ = build-time safe)
const BASE_URL = typeof window !== 'undefined'
  ? '/api'
  : (process.env.BACKEND_URL ?? 'http://localhost:8080');

const UPLOADS_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8080'}/uploads`;

export function getImageUrl(filename?: string | null): string | null {
  if (!filename || filename === 'null' || filename === 'image.png') return null;
  if (filename.startsWith('http')) return filename;
  // Route through /api/uploads proxy which adds ngrok-skip-browser-warning header
  return `/api/uploads/${filename}`;
}

/** Stored filenames that stand in for "no photo": the backend's own default,
 *  plus the placeholder the legacy data import left behind. */
const PLACEHOLDER_IMAGES = new Set(['image.png', 'default.png', 'null', '']);

/**
 * A profile photo URL, or null when the record only holds a placeholder — so
 * callers can fall back to initials or an icon rather than a generic avatar.
 */
export function getProfileImageUrl(filename?: string | null): string | null {
  if (!filename || PLACEHOLDER_IMAGES.has(filename)) return null;
  return getImageUrl(filename);
}

const client = axios.create({
  baseURL: BASE_URL,
  headers: { 'ngrok-skip-browser-warning': '1' },
});

// Attach token
client.interceptors.request.use((config) => {
  const token = auth.getToken();
  if (token) config.headers['Authorization'] = `Bearer ${token}`;
  return config;
});

// Handle 401 → refresh → retry once
client.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    const isLoginEndpoint = original.url?.includes('/auth/') && original.url?.includes('/login');

    // Detect network errors
    if (!error.response || error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('api-network-error'));
      }
    }

    if (error.response?.status === 401 && !isLoginEndpoint && !original._retry) {
      original._retry = true;
      const refreshToken = auth.getRefreshToken();
      if (refreshToken) {
        try {
          const { data } = await axios.post(`/api/auth/refresh`, { refresh_token: refreshToken });
          auth.setSession(
            data.data.token,
            data.data.refresh_token,
            auth.getUser()!,
            auth.getRole()!,
          );
          original.headers = { ...original.headers, 'Authorization': `Bearer ${data.data.token}` };
          return client(original);
        } catch {
          // fall through to logout
        }
      }
      auth.clear();
      if (typeof window !== 'undefined') window.location.href = '/login';
    }
    return Promise.reject(error.response?.data ?? error);
  },
);

// ── Proactive silent refresh ─────────────────────────────────────────────────
// Fires on page focus and every 30 min. If the access token expires within
// 30 minutes, silently exchange the refresh token for a new one so long
// typing/entry sessions never hit a surprise 401.
async function silentRefreshIfNeeded() {
  if (typeof window === 'undefined') return;
  const token = auth.getToken();
  const refreshToken = auth.getRefreshToken();
  if (!token || !refreshToken) return;

  try {
    // Decode the JWT payload (base64) to read exp — no library needed
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiresIn = (payload.exp ?? 0) * 1000 - Date.now(); // ms until expiry
    if (expiresIn > 30 * 60 * 1000) return; // more than 30 min left — nothing to do
  } catch { return; } // malformed token — let the 401 interceptor handle it

  try {
    const { data } = await axios.post(`/api/auth/refresh`, { refresh_token: refreshToken });
    auth.setSession(
      data.data.token,
      data.data.refresh_token,
      auth.getUser()!,
      auth.getRole()!,
    );
  } catch { /* will be caught by 401 interceptor on next request */ }
}

if (typeof window !== 'undefined') {
  // Refresh on tab focus (covers coming back after a long break)
  window.addEventListener('focus', silentRefreshIfNeeded);
  // Also check every 15 minutes while the tab is open
  setInterval(silentRefreshIfNeeded, 15 * 60 * 1000);
}

export const api = {
  get: <T>(url: string, params?: Record<string, unknown>) =>
    client.get<T>(url, { params }).then((r) => r.data),

  post: <T>(url: string, data?: unknown) =>
    client.post<T>(url, data).then((r) => r.data),

  put: <T>(url: string, data?: unknown) =>
    client.put<T>(url, data).then((r) => r.data),

  patch: <T>(url: string, data?: unknown) =>
    client.patch<T>(url, data).then((r) => r.data),

  delete: <T>(url: string, data?: unknown) =>
    client.delete<T>(url, { data }).then((r) => r.data),

  upload: <T>(url: string, formData: FormData, method: 'POST' | 'PUT' = 'POST') =>
    client.request<T>({ method, url, data: formData }).then((r) => r.data),
};

export const endpoints = {
  auth: {
    studentLogin: '/auth/student/login',
    staffLogin: '/auth/staff/login',
    adminLogin: '/auth/admin/login',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    refresh: '/auth/refresh',
    me: '/auth/me',
    logout: '/auth/logout',
    webPushKey: '/auth/web-push-key',
    webPushSubscription: '/auth/web-push-subscription',
  },
  student: {
    dashboard: '/student/dashboard',
    profile: '/student/profile',
    results: '/student/results',
    assignments: '/student/assignments',
    assignmentSubmit: (id: string | number) => `/student/assignments/${id}/submit`,
    library: '/student/library',
    books: '/student/books',
    myBorrows: '/student/books/my-borrows',
    classTimetable: '/student/timetable/class',
    examTimetable: '/student/timetable/exam',
    notifications: '/student/notifications',
    notificationsRead: '/student/notifications/read',
    payments: '/student/payments',
    paymentsInit: '/student/payments/initialize',
    scratchCards: '/student/scratch-cards',
    cbtTests: '/student/cbt/tests',
    cbtStart: (course: string) => `/student/cbt/start/${encodeURIComponent(course)}`,
    cbtAnswer: '/student/cbt/answer',
    cbtSubmit: '/student/cbt/submit',
    cbtResults: '/student/cbt/results',
    messages: '/student/messages',
    messagesUpload: '/student/messages/upload',
    messagesUnread: '/student/messages/unread/count',
    users: '/student/users',
    posts: '/student/posts',
    bookgameUpload: '/student/bookgame/upload',
    bookgameGenerate: '/student/bookgame/generate',
    bookgameCheck: '/student/bookgame/check',
    quizGameUpload: '/student/quiz-game/upload-and-generate',
    quizGameGenerate: '/student/quiz-game/generate',
    schoolFees: '/student/school-fees',
    schoolFeesInit: '/student/school-fees/initialize',
    schoolFeesVerify: (ref: string) => `/student/school-fees/verify/${ref}`,
    schoolFeesHistory: '/student/school-fees/history',
    onlineClasses: '/student/online-classes',
    transportBusFee: '/student/transport/bus-fee',
    transportBusFeeInit: '/student/transport/bus-fee/initialize',
    transportBusFeeVerify: (ref: string) => `/student/transport/bus-fee/verify/${ref}`,
    transportRouteChat: (routeId: string) => `/student/transport/routes/${routeId}/chat`,
    transportRouteBroadcasts: (routeId: string) => `/student/transport/routes/${routeId}/broadcasts`,
    transportParentTrackingLink: (studentUniqueId: string) => `/student/transport/parent/tracking-link/${studentUniqueId}`,
    changePassword: '/student/profile/change-password',
    attendanceClockIn: '/attendance/student/clock-in',
    attendanceClockOut: '/attendance/student/clock-out',
    attendanceToday: '/attendance/student/today',
    attendanceHistory: '/attendance/student/history',
    attendanceFaceClockIn: '/attendance/student/face-clock-in',
    attendanceFaceEnroll: '/attendance/student/face-enroll',
  },
  staff: {
    dashboard: '/staff/dashboard',
    profile: '/staff/profile',
    students: '/staff/students',
    registerStudent: '/staff/students',
    student: (id: string) => `/staff/students/${encodeURIComponent(id)}`,
    results: '/staff/results',
    resultsDelete: '/staff/results/delete-by-id',
    resultsUploadCsv: '/staff/results/upload-csv',
    resultsBulkDelete: '/staff/results/bulk-delete',
    attendance: '/staff/attendance',
    comment: '/staff/comment',
    assignments: '/staff/assignments',
    assignment: (id: number) => `/staff/assignments/${id}`,
    assignmentSubmissions: (id: number) => `/staff/assignments/${id}/submissions`,
    assignmentGradeSubmission: (assignmentId: number, submissionId: string) => `/staff/assignments/${assignmentId}/submissions/${submissionId}/grade`,
    library: '/staff/library',
    libraryItem: (id: number) => `/staff/library/${id}`,
    books: '/staff/books',
    bookBorrows: '/staff/books/borrows',
    bookBorrow: (id: string) => `/staff/books/borrows/${id}`,
    bookReturn: (id: string) => `/staff/books/borrows/${id}/return`,
    bookFinePaid: (id: string) => `/staff/books/borrows/${id}/fine-paid`,
    classes: '/staff/classes',
    courses: '/staff/courses',
    cbt: '/staff/cbt',
    cbtTestSchedule: (id: string) => `/staff/cbt/tests/${id}/schedule`,
    cbtTest: (id: string) => `/staff/cbt/tests/${id}`,
    cbtQuestions: '/staff/cbt/questions',
    cbtQuestion: (id: string) => `/staff/cbt/questions/${id}`,
    cbtBulkDeleteQuestions: '/staff/cbt/questions/bulk',
    cbtResults: '/staff/cbt/results',
    cbtResult: (id: string) => `/staff/cbt/results/${id}`,
    cbtResultsManual: '/staff/cbt/results/manual',
    cbtExtract: '/staff/cbt/extract-questions',
    cbtBulkCreate: '/staff/cbt/bulk-create',
    cbtUploadImage: '/staff/cbt/upload-image',
    changePassword: '/staff/profile/change-password',
    messages: '/staff/messages',
    messagesUpload: '/staff/messages/upload',
    messagesUnread: '/staff/messages/unread/count',
    users: '/staff/users',
    posts: '/staff/posts',
    schoolDays: '/staff/school-days',
    cbtSetup: '/staff/cbt-setup',
    notifications: '/staff/notifications',
    notificationsRead: '/staff/notifications/read',
    classTimetable: '/staff/timetable/class',
    examTimetable: '/staff/timetable/exam',
    timetableSchedulerConfig: '/staff/timetable/scheduler-config',
    timetableGenerate: '/staff/timetable/generate',
    curriculumTopics: '/staff/curriculum/topics',
    curriculumLessonPlans: '/staff/curriculum/lesson-plans',
    curriculumWeeklySchemes: '/staff/curriculum/weekly-schemes',
    attendanceClockIn: '/attendance/clock-in',
    attendanceClockOut: '/attendance/clock-out',
    attendanceToday: '/attendance/today',
    attendanceHistory: '/attendance/history',
    attendanceStudents: '/attendance/staff/students',
    attendanceStudentsDates: '/attendance/staff/students/history-dates',
    attendanceScanClockIn: '/attendance/staff/scan-clock-in',
    attendanceFaceClockIn: '/attendance/face-clock-in',
    attendanceFaceEnroll: '/attendance/face-enroll',
    leaveRequest: '/leave/request',
    leaveMyLeaves: '/leave/my',
    leaveBalance: '/leave/balance',
    payrollPayslips: '/payroll/my-payslips',
    onlineClasses: '/staff/online-classes',
    onlineClass: (id: number) => `/staff/online-classes/${id}`,
    traits: '/staff/traits',
    transportOverview: '/staff/transport/overview',
    transportRouteChat: (routeId: string) => `/admin/transport/routes/${routeId}/chat`,
    transportRouteBroadcasts: (routeId: string) => `/admin/transport/routes/${routeId}/broadcasts`,
    transportCreateBroadcast: (routeId: string) => `/admin/transport/routes/${routeId}/broadcast`,
    transportParentTrackingLink: (studentUniqueId: string) => `/admin/transport/students/${studentUniqueId}/parent-location`,
  },
  admin: {
    dashboard: '/admin/dashboard',
    students: '/admin/students',
    student: (id: string) => `/admin/students/${encodeURIComponent(id)}`,
    studentVerify: (id: string) => `/admin/students/${encodeURIComponent(id)}/verify`,
    studentUnverify: (id: string) => `/admin/students/${encodeURIComponent(id)}/unverify`,
    studentsVerify: '/admin/students/verify',
    studentsUnverify: '/admin/students/unverify',
    studentsBulkVerify: '/admin/students/bulk-verify',
    studentChangePassword: '/admin/students/change-password',
    resultsBestStudents: '/admin/results/best',
    staff: '/admin/staff',
    staffMember: (id: string) => `/admin/staff/${encodeURIComponent(id)}`,
    staffVerify: (id: string) => `/admin/staff/${encodeURIComponent(id)}/verify`,
    staffUnverify: (id: string) => `/admin/staff/${encodeURIComponent(id)}/unverify`,
    sessions: '/admin/sessions',
    sessionCurrent: (s: string) => `/admin/sessions/${s}/current`,
    terms: '/admin/terms',
    termCurrent: (t: string) => `/admin/terms/${t}/current`,
    payments: '/admin/payments',
    paymentsPending: '/admin/payments/pending',
    paymentVerify: (id: string) => `/admin/payments/${id}/verify`,
    library: '/admin/library',
    libraryApprove: (id: string) => `/admin/library/${id}/approve`,
    libraryItem: (id: string) => `/admin/library/${id}`,
    classes: '/admin/classes',
    classItem: (c: string) => `/admin/classes/${c}`,
    courses: '/admin/courses',
    courseItem: (c: string) => `/admin/courses/${c}`,
    posts: '/admin/posts',
    post: (id: number) => `/admin/posts/${id}`,
    messages: '/admin/messages',
    messagesUpload: '/admin/messages/upload',
    messagesUnread: '/admin/messages/unread/count',
    users: '/admin/users',
    results: '/admin/results',
    resultStudent: (id: string) => `/admin/results/${encodeURIComponent(id)}`,
    resultApprove: (id: string) => `/admin/results/${encodeURIComponent(id)}/approve`,
    resultUnapprove: (id: string) => `/admin/results/${encodeURIComponent(id)}/unapprove`,
    resultPrincipalComment: (id: string) => `/admin/results/${encodeURIComponent(id)}/principal-comment`,
    resultsBulkApprove: '/admin/results/bulk-approve',
    resultsBulkUnapprove: '/admin/results/bulk-unapprove',
    schoolDays: '/admin/school-days',
    notifications: '/admin/notifications',
    notificationsRead: '/admin/notifications/read',
    schoolDaysDelete: (s: string, t: string) => `/admin/school-days/${s}/${t}`,
    settings: '/admin/settings',
    settingsUploadSignature: '/admin/settings/upload-signature',
    school: '/admin/school',
    attendanceLocation: '/attendance/admin/location',
    attendanceReport: '/attendance/admin/report',
    attendanceMarkAbsent: '/attendance/admin/mark-absent',
    attendanceStudentReport: '/attendance/admin/student-report',
    attendanceMarkStudentsAbsent: '/attendance/admin/mark-students-absent',
    attendanceScanClockIn: '/attendance/admin/scan-clock-in',
    cbtQuestions: '/admin/cbt/questions',
    cbtTests: '/admin/cbt/tests',
    cbtTest: (id: string) => `/admin/cbt/tests/${id}`,
    cbtResults: '/admin/cbt/results',
    cbtResultsImport: '/admin/cbt/results/import',
    schoolFees: '/admin/school-fees',
    schoolFeesConfig: '/admin/school-fees/config',
    schoolFeesConfigItem: (id: number) => `/admin/school-fees/config/${id}`,
    schoolFeesPayments: '/admin/school-fees/payments',
    schoolFeesPaymentsSummary: '/admin/school-fees/payments/summary',
    schoolFeesStudentPayments: (id: string) => `/admin/school-fees/payments/${id}`,
    leaveAll: '/leave/admin/all',
    leaveReview: (id: string) => `/leave/admin/${id}/review`,
    leaveStaffBalance: (staffId: string) => `/leave/admin/balance/${staffId}`,
    leaveEntitlements: '/leave/admin/entitlements',
    promotionClasses: '/admin/promotions/classes',
    promotionPromote: '/admin/promotions/promote',
    promotionRepeat: '/admin/promotions/repeat',
    promotionTransfer: '/admin/promotions/transfer',
    payrollSalarySetups: '/payroll/admin/salary-setups',
    payrollSalarySetup: (staffId: string) => `/payroll/admin/salary-setups/${staffId}`,
    payrollDeductions: '/payroll/admin/deductions',
    payrollDeduction: (id: string) => `/payroll/admin/deductions/${id}`,
    payrollPayslips: '/payroll/admin/payslips',
    payrollRun: '/payroll/admin/payslips/run',
    payrollPayslipStatus: (id: string) => `/payroll/admin/payslips/${id}/status`,
    financeReports: '/admin/finance/reports',
    financeIncome: '/admin/finance/income',
    financeExpenses: '/admin/finance/expenses',
    financeDebts: '/admin/finance/debts',
    hostel: '/admin/hostel',
    hostelItem: (id: string) => `/admin/hostel/${id}`,
    hostelRooms: '/admin/hostel/rooms',
    hostelRoom: (id: string) => `/admin/hostel/rooms/${id}`,
    hostelBedAssign: (id: string) => `/admin/hostel/beds/${id}/assign`,
    hostelBedUnassign: (id: string) => `/admin/hostel/beds/${id}/unassign`,
    hostelAttendance: '/admin/hostel/attendance',
    books: '/admin/books',
    book: (id: string) => `/admin/books/${id}`,
    bookBarcode: (b: string) => `/admin/books/barcode/${encodeURIComponent(b)}`,
    bookBorrows: '/admin/books/borrows',
    bookReturn: (id: string) => `/admin/books/borrows/${id}/return`,
    bookFinePaid: (id: string) => `/admin/books/borrows/${id}/fine-paid`,
    transportRoutes: '/admin/transport/routes',
    transportRoute: (id: string) => `/admin/transport/routes/${id}`,
    transportDrivers: '/admin/transport/drivers',
    transportDriver: (id: string) => `/admin/transport/drivers/${id}`,
    transportBuses: '/admin/transport/buses',
    transportBus: (id: string) => `/admin/transport/buses/${id}`,
    transportBusGps: (id: string) => `/admin/transport/buses/${id}/gps`,
    transportAssign: (busId: string) => `/admin/transport/buses/${busId}/assign`,
    transportBulkAssign: (busId: string) => `/admin/transport/buses/${busId}/bulk-assign`,
    transportUnassign: '/admin/transport/unassign',
    transportTripStart: (id: string) => `/admin/transport/buses/${id}/trip/start`,
    transportTripEnd: (id: string) => `/admin/transport/buses/${id}/trip/end`,
    transportToken: (id: string) => `/admin/transport/buses/${id}/token`,
    transportParentLocation: (uid: string) => `/admin/transport/students/${uid}/parent-location`,
    transportAnalytics: '/admin/transport/analytics',
    transportFarePayments: '/admin/transport/fare-payments',
    transportBusFeePayments: '/admin/transport/bus-fee-payments',
    transportTripLogs: '/admin/transport/trip-logs',
    transportRouteChat: (routeId: string) => `/admin/transport/routes/${routeId}/chat`,
    transportRouteBroadcasts: (routeId: string) => `/admin/transport/routes/${routeId}/broadcasts`,
    transportCreateBroadcast: (routeId: string) => `/admin/transport/routes/${routeId}/broadcast`,
    transportParentTrackingLink: (studentUniqueId: string) => `/admin/transport/students/${studentUniqueId}/parent-location`,
    adminClassTimetable: '/admin/timetable/class',
    adminExamTimetable: '/admin/timetable/exam',
    adminCurriculumLessonPlans: '/admin/curriculum/lesson-plans',
    adminCurriculumReview: (id: string) => `/admin/curriculum/lesson-plans/${id}/review`,
  },
  public: {
    currentPeriod: '/public/current-period',
    sessions: '/public/sessions',
    terms: '/public/terms',
    classes: '/public/classes',
    courses: '/public/courses',
    schools: '/public/schools',
    school: (slug: string) => `/public/schools/${encodeURIComponent(slug)}`,
    schoolCheck: '/public/schools/check',
    schoolRegister: '/public/schools/register',
    posts: '/public/posts',
    searchStudents: '/public/students/search',
    approvedResultsMeta: '/public/approved-results-meta',
  },
};
