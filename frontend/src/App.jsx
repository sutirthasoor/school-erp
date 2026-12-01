import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import ChildPicker from './components/auth/ChildPicker';
import LandingPage from './pages/LandingPage';
import ComingSoon from './pages/common/ComingSoon';
import SchoolsManagement from './pages/super/SchoolsManagement';
import LoadingSpinner from './components/common/LoadingSpinner';
import { ROLE_HOME } from './utils/roles';
import { VoucherForm, VoucherDetails, LedgerList, LedgerForm, BillForm, FeeCollectionForm, FeeCollectionsIndex, AccountingReports } from './pages/modules/extra/AccountingExtras';
import { AccountEntryForm, FacilityEdit, HostelEdit } from './pages/modules/extra/OfficeExtras';
import { TeacherAllocate, TeacherSchedule, TeacherLeaves, TeacherPerformance, ParentCommunicationLog, ParentPTM, ParentFees, ParentChildren } from './pages/modules/extra/AdminExtras';
import { InventoryList } from './pages/modules/extra/InventoryPages';
import AdminDashboard from './pages/modules/admin/AdminDashboard';
import TeacherList from './pages/modules/admin/TeacherManagement/TeacherList';
import TeacherAdd from './pages/modules/admin/TeacherManagement/TeacherAdd';
import TeacherDetails from './pages/modules/admin/TeacherManagement/TeacherDetails';
import TeacherEdit from './pages/modules/admin/TeacherManagement/TeacherEdit';
import StudentList from './pages/modules/admin/StudentManagement/StudentList';
import StudentAdd from './pages/modules/admin/StudentManagement/StudentAdd';
import StudentDetails from './pages/modules/admin/StudentManagement/StudentDetails';
import StudentEdit from './pages/modules/admin/StudentManagement/StudentEdit';
import ParentList from './pages/modules/admin/ParentManagement/ParentList';
import ParentAdd from './pages/modules/admin/ParentManagement/ParentAdd';
import ParentDetails from './pages/modules/admin/ParentManagement/ParentDetails';
import ParentEdit from './pages/modules/admin/ParentManagement/ParentEdit';
import ExamList from './pages/modules/admin/ExamManagement/ExamList';
import ExamCreate from './pages/modules/admin/ExamManagement/ExamCreate';
import ExamEdit from './pages/modules/admin/ExamManagement/ExamEdit';
import ExamResults from './pages/modules/admin/ExamManagement/ExamResults';
import ClassReport from './pages/modules/admin/Reports/ClassReport';
import StudentReport from './pages/modules/admin/Reports/StudentReport';
import TeacherReport from './pages/modules/admin/Reports/TeacherReport';
import SchoolSettings from './pages/modules/admin/Settings/SchoolSettings';
import UserManagement from './pages/modules/admin/Settings/UserManagement';
import TeacherDashboard from './pages/modules/teachers/TeacherDashboard';
import MySections from './pages/modules/teachers/MySections';
import AttendanceManager from './pages/modules/teachers/AttendanceManager';
import AssignmentCreator from './pages/modules/teachers/AssignmentCreator';
import GradeEntry from './pages/modules/teachers/GradeEntry';
import TimetableView from './pages/modules/teachers/TimetableView';
import ParentCommunication from './pages/modules/teachers/ParentCommunication';
import LeaveManagement from './pages/modules/teachers/LeaveManagement';
import StudentAnalytics from './pages/modules/teachers/StudentAnalytics';
import SubmissionReview from './pages/modules/teachers/SubmissionReview';
import StudentDashboard from './pages/modules/students/StudentDashboard';
import MyTimetable from './pages/modules/students/MyTimetable';
import Assignments from './pages/modules/students/Assignments';
import Gradebook from './pages/modules/students/Gradebook';
import AttendanceTracker from './pages/modules/students/AttendanceTracker';
import FeeStatus from './pages/modules/students/FeeStatus';
import LearningResources from './pages/modules/students/LearningResources';
import ExamSchedule from './pages/modules/students/ExamSchedule';
import Announcements from './pages/modules/students/Announcements';
import ProfileSettings from './pages/modules/students/ProfileSettings';
import ParentDashboard from './pages/modules/parents/ParentDashboard';
import AcademicProgress from './pages/modules/parents/AcademicProgress';
import ParentExamResults from './pages/modules/parents/ExamResults';
import AttendanceReport from './pages/modules/parents/AttendanceReport';
import FeePaymentHub from './pages/modules/parents/FeePaymentHub';
import TransportTracker from './pages/modules/parents/TransportTracker';
import TeacherInteraction from './pages/modules/parents/TeacherInteraction';
import HomeworkView from './pages/modules/parents/HomeworkView';
import PermissionSlips from './pages/modules/parents/PermissionSlips';
import SchoolCalendar from './pages/modules/parents/SchoolCalendar';
import OfficeDashboard from './pages/modules/office/OfficeDashboard';
import FacilityList from './pages/modules/office/Facilities/FacilityList';
import FacilityAdd from './pages/modules/office/Facilities/FacilityAdd';
import FacilityBookings from './pages/modules/office/Facilities/FacilityBookings';
import HostelList from './pages/modules/office/Hostel/HostelList';
import HostelAdd from './pages/modules/office/Hostel/HostelAdd';
import RoomAllocation from './pages/modules/office/Hostel/RoomAllocation';
import FinanceDashboard from './pages/modules/office/Finances/FinanceDashboard';
import OfficeFeeCollections from './pages/modules/office/Finances/FeeCollections';
import PaymentTracking from './pages/modules/office/Finances/PaymentTracking';
import CollectionReports from './pages/modules/office/Finances/CollectionReports';
import AccountsDashboard from './pages/modules/office/Accounts/AccountsDashboard';
import OfficeRevenue from './pages/modules/office/Accounts/RevenueManagement';
import OfficeExpenditure from './pages/modules/office/Accounts/ExpenditureManagement';
import AccountingDashboard from './pages/modules/accounting/AccountingDashboard';
import TuitionFees from './pages/modules/accounting/FeeCollections/TuitionFees';
import InfrastructureFees from './pages/modules/accounting/FeeCollections/InfrastructureFees';
import ExamFees from './pages/modules/accounting/FeeCollections/ExamFees';
import LateFees from './pages/modules/accounting/FeeCollections/LateFees';
import RevenueManagement from './pages/modules/accounting/RevenueManagement';
import ExpenditureManagement from './pages/modules/accounting/ExpenditureManagement';
import VoucherList from './pages/modules/accounting/Vouchers/VoucherList';
import PaymentVouchers from './pages/modules/accounting/Vouchers/PaymentVouchers';
import ReceiptVouchers from './pages/modules/accounting/Vouchers/ReceiptVouchers';
import ContraVouchers from './pages/modules/accounting/Vouchers/ContraVouchers';

// Old links used /modules/<portal>/...  -> forward to the real path instead of falling into the catch-all.
function LegacyModulesRedirect() {
  const { pathname, search } = useLocation();
  return <Navigate to={pathname.replace(/^\/modules/, '') + search} replace />;
}

// Unknown URL: logged-in users stay logged in (see a not-found page); only guests go to the landing page.
function CatchAll() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return <ComingSoon title="Page not found" />;
}

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/modules/*" element={<LegacyModulesRedirect />} />

        {/* SUPER ADMIN (platform) */}
        <Route path="/super/schools" element={<ProtectedRoute requiredRole={['super_admin']}><SchoolsManagement /></ProtectedRoute>} />
        <Route path="/super" element={<Navigate to="/super/schools" replace />} />

        {/* ADMIN (school admin; super admin acts inside the selected school) */}
        <Route path="/admin" element={<ProtectedRoute requiredRole={['admin','super_admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/teachers" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherList /></ProtectedRoute>} />
        <Route path="/admin/teachers/add" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherAdd /></ProtectedRoute>} />
        <Route path="/admin/teachers/edit/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherEdit /></ProtectedRoute>} />
        <Route path="/admin/teachers/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherDetails /></ProtectedRoute>} />
        <Route path="/admin/teachers/allocate/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherAllocate /></ProtectedRoute>} />
        <Route path="/admin/teachers/schedule/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherSchedule /></ProtectedRoute>} />
        <Route path="/admin/teachers/leave/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherLeaves /></ProtectedRoute>} />
        <Route path="/admin/teachers/performance/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherPerformance /></ProtectedRoute>} />
        <Route path="/admin/teachers/leave" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherLeaves /></ProtectedRoute>} />
        <Route path="/admin/students" element={<ProtectedRoute requiredRole={['admin','super_admin']}><StudentList /></ProtectedRoute>} />
        <Route path="/admin/students/add" element={<ProtectedRoute requiredRole={['admin','super_admin']}><StudentAdd /></ProtectedRoute>} />
        <Route path="/admin/students/edit/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><StudentEdit /></ProtectedRoute>} />
        <Route path="/admin/students/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><StudentDetails /></ProtectedRoute>} />
        <Route path="/admin/parents" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ParentList /></ProtectedRoute>} />
        <Route path="/admin/parents/add" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ParentAdd /></ProtectedRoute>} />
        <Route path="/admin/parents/edit/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ParentEdit /></ProtectedRoute>} />
        <Route path="/admin/parents/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ParentDetails /></ProtectedRoute>} />
        <Route path="/admin/parents/communication/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ParentCommunicationLog /></ProtectedRoute>} />
        <Route path="/admin/parents/ptm/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ParentPTM /></ProtectedRoute>} />
        <Route path="/admin/parents/fees/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ParentFees /></ProtectedRoute>} />
        <Route path="/admin/parents/children/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ParentChildren /></ProtectedRoute>} />
        <Route path="/admin/exams" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ExamList /></ProtectedRoute>} />
        <Route path="/admin/exams/create" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ExamCreate /></ProtectedRoute>} />
        <Route path="/admin/exams/edit/:id" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ExamEdit /></ProtectedRoute>} />
        <Route path="/admin/exams/:id/results" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ExamResults /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ClassReport /></ProtectedRoute>} />
        <Route path="/admin/reports/class" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ClassReport /></ProtectedRoute>} />
        <Route path="/admin/reports/student" element={<ProtectedRoute requiredRole={['admin','super_admin']}><StudentReport /></ProtectedRoute>} />
        <Route path="/admin/reports/teacher" element={<ProtectedRoute requiredRole={['admin','super_admin']}><TeacherReport /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute requiredRole={['admin','super_admin']}><SchoolSettings /></ProtectedRoute>} />
        <Route path="/admin/settings/users" element={<ProtectedRoute requiredRole={['admin','super_admin']}><UserManagement /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute requiredRole={['admin','super_admin']}><UserManagement /></ProtectedRoute>} />
        <Route path="/admin/inventory" element={<ProtectedRoute requiredRole={['admin','super_admin']}><InventoryList /></ProtectedRoute>} />
        <Route path="/admin/inventory/low" element={<ProtectedRoute requiredRole={['admin','super_admin']}><InventoryList /></ProtectedRoute>} />
        <Route path="/admin/inventory/stock/low" element={<ProtectedRoute requiredRole={['admin','super_admin']}><InventoryList /></ProtectedRoute>} />
        <Route path="/admin/*" element={<ProtectedRoute requiredRole={['admin','super_admin']}><ComingSoon title="Page not found" /></ProtectedRoute>} />

        {/* TEACHER */}
        <Route path="/teacher" element={<ProtectedRoute requiredRole={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/sections" element={<ProtectedRoute requiredRole={['teacher']}><MySections /></ProtectedRoute>} />
        <Route path="/teacher/attendance" element={<ProtectedRoute requiredRole={['teacher']}><AttendanceManager /></ProtectedRoute>} />
        <Route path="/teacher/assignments" element={<ProtectedRoute requiredRole={['teacher']}><AssignmentCreator /></ProtectedRoute>} />
        <Route path="/teacher/grades" element={<ProtectedRoute requiredRole={['teacher']}><GradeEntry /></ProtectedRoute>} />
        <Route path="/teacher/timetable" element={<ProtectedRoute requiredRole={['teacher']}><TimetableView /></ProtectedRoute>} />
        <Route path="/teacher/messages" element={<ProtectedRoute requiredRole={['teacher']}><ParentCommunication /></ProtectedRoute>} />
        <Route path="/teacher/communication" element={<ProtectedRoute requiredRole={['teacher']}><ParentCommunication /></ProtectedRoute>} />
        <Route path="/teacher/leave" element={<ProtectedRoute requiredRole={['teacher']}><LeaveManagement /></ProtectedRoute>} />
        <Route path="/teacher/leaves" element={<ProtectedRoute requiredRole={['teacher']}><LeaveManagement /></ProtectedRoute>} />
        <Route path="/teacher/analytics" element={<ProtectedRoute requiredRole={['teacher']}><StudentAnalytics /></ProtectedRoute>} />
        <Route path="/teacher/submissions" element={<ProtectedRoute requiredRole={['teacher']}><SubmissionReview /></ProtectedRoute>} />
        <Route path="/teacher/assignments/create" element={<ProtectedRoute requiredRole={['teacher']}><AssignmentCreator /></ProtectedRoute>} />
        <Route path="/teacher/grade-entry" element={<ProtectedRoute requiredRole={['teacher']}><GradeEntry /></ProtectedRoute>} />
        <Route path="/teacher/students/:studentId" element={<ProtectedRoute requiredRole={['teacher']}><StudentAnalytics /></ProtectedRoute>} />
        <Route path="/teacher/dashboard" element={<Navigate to="/teacher" replace />} />
        <Route path="/teacher/*" element={<ProtectedRoute requiredRole={['teacher']}><ComingSoon title="Page not found" /></ProtectedRoute>} />

        {/* STUDENT */}
        <Route path="/student" element={<ProtectedRoute requiredRole={['student']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/timetable" element={<ProtectedRoute requiredRole={['student']}><MyTimetable /></ProtectedRoute>} />
        <Route path="/student/assignments" element={<ProtectedRoute requiredRole={['student']}><Assignments /></ProtectedRoute>} />
        <Route path="/student/grades" element={<ProtectedRoute requiredRole={['student']}><Gradebook /></ProtectedRoute>} />
        <Route path="/student/gradebook" element={<ProtectedRoute requiredRole={['student']}><Gradebook /></ProtectedRoute>} />
        <Route path="/student/attendance" element={<ProtectedRoute requiredRole={['student']}><AttendanceTracker /></ProtectedRoute>} />
        <Route path="/student/fees" element={<ProtectedRoute requiredRole={['student']}><FeeStatus /></ProtectedRoute>} />
        <Route path="/student/resources" element={<ProtectedRoute requiredRole={['student']}><LearningResources /></ProtectedRoute>} />
        <Route path="/student/exams" element={<ProtectedRoute requiredRole={['student']}><ExamSchedule /></ProtectedRoute>} />
        <Route path="/student/announcements" element={<ProtectedRoute requiredRole={['student']}><Announcements /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute requiredRole={['student']}><ProfileSettings /></ProtectedRoute>} />
        <Route path="/student/*" element={<ProtectedRoute requiredRole={['student']}><ComingSoon title="Page not found" /></ProtectedRoute>} />

        {/* PARENT */}
        <Route path="/parent" element={<ProtectedRoute requiredRole={['parent']}><ParentDashboard /></ProtectedRoute>} />
        <Route path="/parent/children" element={<ProtectedRoute requiredRole={['parent']}><ChildPicker base="/parent/children" /></ProtectedRoute>} />
        <Route path="/parent/children/:childId" element={<ProtectedRoute requiredRole={['parent']}><AcademicProgress /></ProtectedRoute>} />
        <Route path="/parent/results" element={<ProtectedRoute requiredRole={['parent']}><ChildPicker base="/parent/results" /></ProtectedRoute>} />
        <Route path="/parent/results/:childId" element={<ProtectedRoute requiredRole={['parent']}><ParentExamResults /></ProtectedRoute>} />
        <Route path="/parent/attendance" element={<ProtectedRoute requiredRole={['parent']}><ChildPicker base="/parent/attendance" /></ProtectedRoute>} />
        <Route path="/parent/attendance/:childId" element={<ProtectedRoute requiredRole={['parent']}><AttendanceReport /></ProtectedRoute>} />
        <Route path="/parent/attendance/:childId/report" element={<ProtectedRoute requiredRole={['parent']}><AttendanceReport /></ProtectedRoute>} />
        <Route path="/parent/fees" element={<ProtectedRoute requiredRole={['parent']}><FeePaymentHub /></ProtectedRoute>} />
        <Route path="/parent/transport" element={<ProtectedRoute requiredRole={['parent']}><ChildPicker base="/parent/transport" /></ProtectedRoute>} />
        <Route path="/parent/transport/:childId" element={<ProtectedRoute requiredRole={['parent']}><TransportTracker /></ProtectedRoute>} />
        <Route path="/parent/messages" element={<ProtectedRoute requiredRole={['parent']}><ChildPicker base="/parent/messages" /></ProtectedRoute>} />
        <Route path="/parent/messages/:childId" element={<ProtectedRoute requiredRole={['parent']}><TeacherInteraction /></ProtectedRoute>} />
        <Route path="/parent/homework" element={<ProtectedRoute requiredRole={['parent']}><ChildPicker base="/parent/homework" /></ProtectedRoute>} />
        <Route path="/parent/homework/:childId" element={<ProtectedRoute requiredRole={['parent']}><HomeworkView /></ProtectedRoute>} />
        <Route path="/parent/permissions" element={<ProtectedRoute requiredRole={['parent']}><ChildPicker base="/parent/permissions" /></ProtectedRoute>} />
        <Route path="/parent/permissions/:childId" element={<ProtectedRoute requiredRole={['parent']}><PermissionSlips /></ProtectedRoute>} />
        <Route path="/parent/calendar" element={<ProtectedRoute requiredRole={['parent']}><SchoolCalendar /></ProtectedRoute>} />
        <Route path="/parent/announcements" element={<ProtectedRoute requiredRole={['parent']}><SchoolCalendar /></ProtectedRoute>} />
        <Route path="/parent/*" element={<ProtectedRoute requiredRole={['parent']}><ComingSoon title="Page not found" /></ProtectedRoute>} />

        {/* OFFICE */}
        <Route path="/office" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><OfficeDashboard /></ProtectedRoute>} />
        <Route path="/office/facilities" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><FacilityList /></ProtectedRoute>} />
        <Route path="/office/facilities/add" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><FacilityAdd /></ProtectedRoute>} />
        <Route path="/office/facilities/bookings" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><FacilityBookings /></ProtectedRoute>} />
        <Route path="/office/facilities/bookings/:facilityId" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><FacilityBookings /></ProtectedRoute>} />
        <Route path="/office/hostel" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><HostelList /></ProtectedRoute>} />
        <Route path="/office/hostel/add" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><HostelAdd /></ProtectedRoute>} />
        <Route path="/office/hostel/allocate" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><RoomAllocation /></ProtectedRoute>} />
        <Route path="/office/hostel/allocate/:hostelId" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><RoomAllocation /></ProtectedRoute>} />
        <Route path="/office/finances" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><FinanceDashboard /></ProtectedRoute>} />
        <Route path="/office/finances/collections/:type" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><OfficeFeeCollections /></ProtectedRoute>} />
        <Route path="/office/finances/payments" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><PaymentTracking /></ProtectedRoute>} />
        <Route path="/office/finances/reports" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><CollectionReports /></ProtectedRoute>} />
        <Route path="/office/finances/fees" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><OfficeFeeCollections /></ProtectedRoute>} />
        <Route path="/office/accounts" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><AccountsDashboard /></ProtectedRoute>} />
        <Route path="/office/accounts/revenue" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><OfficeRevenue /></ProtectedRoute>} />
        <Route path="/office/accounts/expenditure" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><OfficeExpenditure /></ProtectedRoute>} />
        <Route path="/office/accounts/revenue/add" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><AccountEntryForm kind="revenue" /></ProtectedRoute>} />
        <Route path="/office/accounts/expenditure/add" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><AccountEntryForm kind="expenditure" /></ProtectedRoute>} />
        <Route path="/office/accounts/ledger" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><LedgerList /></ProtectedRoute>} />
        <Route path="/office/accounts/reports" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><AccountingReports /></ProtectedRoute>} />
        <Route path="/office/facilities/edit/:id" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><FacilityEdit /></ProtectedRoute>} />
        <Route path="/office/hostel/edit/:id" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><HostelEdit /></ProtectedRoute>} />
        <Route path="/office/finances/collections" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><FeeCollectionsIndex /></ProtectedRoute>} />
        <Route path="/office/*" element={<ProtectedRoute requiredRole={['office','admin','super_admin']}><ComingSoon title="Page not found" /></ProtectedRoute>} />

        {/* ACCOUNTING */}
        <Route path="/accounting" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><AccountingDashboard /></ProtectedRoute>} />
        <Route path="/accounting/fees" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><TuitionFees /></ProtectedRoute>} />
        <Route path="/accounting/fees/tuition" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><TuitionFees /></ProtectedRoute>} />
        <Route path="/accounting/fees/infrastructure" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><InfrastructureFees /></ProtectedRoute>} />
        <Route path="/accounting/fees/exam" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><ExamFees /></ProtectedRoute>} />
        <Route path="/accounting/fees/late" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><LateFees /></ProtectedRoute>} />
        <Route path="/accounting/revenue" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><RevenueManagement /></ProtectedRoute>} />
        <Route path="/accounting/expenditure" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><ExpenditureManagement /></ProtectedRoute>} />
        <Route path="/accounting/vouchers" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><VoucherList /></ProtectedRoute>} />
        <Route path="/accounting/vouchers/payment" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><PaymentVouchers /></ProtectedRoute>} />
        <Route path="/accounting/vouchers/receipt" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><ReceiptVouchers /></ProtectedRoute>} />
        <Route path="/accounting/vouchers/contra" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><ContraVouchers /></ProtectedRoute>} />
        <Route path="/accounting/vouchers/add" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><VoucherForm /></ProtectedRoute>} />
        <Route path="/accounting/vouchers/edit/:id" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><VoucherForm /></ProtectedRoute>} />
        <Route path="/accounting/vouchers/:id" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><VoucherDetails /></ProtectedRoute>} />
        <Route path="/accounting/ledgers" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><LedgerList /></ProtectedRoute>} />
        <Route path="/accounting/ledgers/add" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><LedgerForm /></ProtectedRoute>} />
        <Route path="/accounting/bills/add" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><BillForm /></ProtectedRoute>} />
        <Route path="/accounting/fees/collection" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><FeeCollectionForm /></ProtectedRoute>} />
        <Route path="/accounting/reports" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><AccountingReports /></ProtectedRoute>} />
        <Route path="/accounting/*" element={<ProtectedRoute requiredRole={['accountant','admin','super_admin']}><ComingSoon title="Page not found" /></ProtectedRoute>} />

        <Route path="*" element={<CatchAll />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
