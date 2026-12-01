import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookUser,
  CalendarCheck,
  IndianRupee,
  Building2,
  Package,
  Settings,
  LogOut,
  ChevronRight,
  UserCheck,
  FileText,
  BookOpen,
  Award,
  Calendar,
  MessageSquare,
  Bus,
  CheckCircle,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../utils/helpers';

const MENU_ITEMS = {
  platform: [
    { label: 'Schools',    icon: Building2,       path: '/super/schools' },
  ],
  super_admin: [
    { label: 'Schools',    icon: Building2,       path: '/super/schools' },
    { label: 'Dashboard',  icon: LayoutDashboard, path: '/admin' },
    { label: 'Teachers',   icon: Users,           path: '/admin/teachers' },
    { label: 'Students',   icon: GraduationCap,   path: '/admin/students' },
    { label: 'Parents',    icon: BookUser,        path: '/admin/parents' },
    { label: 'Exams',      icon: CalendarCheck,   path: '/admin/exams' },
    { label: 'Inventory',  icon: Package,         path: '/admin/inventory' },
    { label: 'Reports',    icon: FileText,        path: '/admin/reports' },
    { label: 'Settings',   icon: Settings,        path: '/admin/settings' },
  ],
  admin: [
    { label: 'Dashboard',  icon: LayoutDashboard, path: '/admin' },
    { label: 'Teachers',   icon: Users,           path: '/admin/teachers' },
    { label: 'Students',   icon: GraduationCap,   path: '/admin/students' },
    { label: 'Parents',    icon: BookUser,        path: '/admin/parents' },
    { label: 'Exams',      icon: CalendarCheck,   path: '/admin/exams' },
    { label: 'Inventory',  icon: Package,         path: '/admin/inventory' },
    { label: 'Reports',    icon: FileText,        path: '/admin/reports' },
    { label: 'Settings',   icon: Settings,        path: '/admin/settings' },
  ],
  teacher: [
    { label: 'Dashboard',   icon: LayoutDashboard, path: '/teacher' },
    { label: 'My Sections', icon: Users,           path: '/teacher/sections' },
    { label: 'Attendance',  icon: UserCheck,       path: '/teacher/attendance' },
    { label: 'Assignments', icon: BookOpen,        path: '/teacher/assignments' },
    { label: 'Grade Entry', icon: FileText,        path: '/teacher/grades' },
    { label: 'Timetable',   icon: Calendar,        path: '/teacher/timetable' },
    { label: 'Messages',    icon: MessageSquare,   path: '/teacher/messages' },
  ],
  student: [
    { label: 'Dashboard',   icon: LayoutDashboard, path: '/student' },
    { label: 'Timetable',   icon: Calendar,        path: '/student/timetable' },
    { label: 'Assignments', icon: BookOpen,        path: '/student/assignments' },
    { label: 'Grades',      icon: Award,           path: '/student/grades' },
    { label: 'Attendance',  icon: CheckCircle,     path: '/student/attendance' },
    { label: 'Fees',        icon: IndianRupee,     path: '/student/fees' },
  ],
  parent: [
    { label: 'Dashboard',   icon: LayoutDashboard, path: '/parent' },
    { label: 'My Children', icon: Users,           path: '/parent/children' },
    { label: 'Results',     icon: GraduationCap,   path: '/parent/results' },
    { label: 'Attendance',  icon: Calendar,        path: '/parent/attendance' },
    { label: 'Fees',        icon: IndianRupee,     path: '/parent/fees' },
    { label: 'Transport',   icon: Bus,             path: '/parent/transport' },
  ],
  office: [
    { label: 'Dashboard',   icon: LayoutDashboard, path: '/office' },
    { label: 'Facilities',  icon: Building2,       path: '/office/facilities' },
    { label: 'Hostel',      icon: Building2,       path: '/office/hostel' },
    { label: 'Finances',    icon: IndianRupee,     path: '/office/finances' },
  ],
  accountant: [
    { label: 'Dashboard',   icon: LayoutDashboard, path: '/accounting' },
    { label: 'Fees',        icon: IndianRupee,     path: '/accounting/fees' },
    { label: 'Revenue',     icon: IndianRupee,     path: '/accounting/revenue' },
    { label: 'Expenditure', icon: IndianRupee,     path: '/accounting/expenditure' },
    { label: 'Vouchers',    icon: FileText,        path: '/accounting/vouchers' },
  ],
};

export default function Sidebar() {
  const location = useLocation();
  const { userRole, logout, activeSchool, school } = useAuth();

  // Super admin without a chosen school only sees platform tools; with one, the school's admin menu
  const menuItems = userRole === 'super_admin' && !activeSchool
    ? MENU_ITEMS.platform
    : MENU_ITEMS[userRole] || MENU_ITEMS.admin;
  const schoolName = userRole === 'super_admin' ? activeSchool?.name : school?.name;

  // Active match: exact OR sub-path (e.g. /admin/teachers/edit should highlight /admin/teachers)
  const isActive = (path) => {
    if (path === location.pathname) return true;
    if (path !== '/' && location.pathname.startsWith(path + '/')) return true;
    return false;
  };

  return (
    <aside className="w-64 bg-sidebar flex flex-col flex-shrink-0 h-screen sticky top-0 border-r border-sidebar-border">
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-sidebar-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">SMS</span>
          </div>
          <span className="text-sidebar-foreground font-semibold text-sm">
            {schoolName || 'School Manager'}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {menuItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 mb-1',
                active
                  ? 'bg-sidebar-accent text-sidebar-foreground'
                  : 'text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
              )}
            >
              <item.icon
                size={18}
                className={cn(
                  'flex-shrink-0',
                  active ? 'text-primary' : 'text-sidebar-foreground/40'
                )}
              />
              <span className="flex-1">{item.label}</span>
              {active && <ChevronRight size={14} className="text-primary/70" />}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="flex-shrink-0 border-t border-sidebar-border p-4">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors"
        >
          <LogOut size={18} className="text-sidebar-foreground/40" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}