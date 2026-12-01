import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  GraduationCap, 
  BookUser, 
  Shield,
  Building2,
  IndianRupee,
  Package,
  CalendarCheck,
  School,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import ModuleCard from '../components/common/ModuleCard';
import LoginModal from '../components/auth/LoginModal';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { ROLE_HOME, MODULE_ROUTES } from '../utils/roles';

const MODULES = [
  {
    id: 'teacher',
    title: 'Teacher Management',
    description: 'Manage teachers, classes, subjects, and allocations',
    icon: Users,
    color: 'bg-blue-500',
    path: '/modules/teachers',
    comingSoon: false,
  },
  {
    id: 'student',
    title: 'Student Management',
    description: 'Track students, academics, attendance, and performance',
    icon: GraduationCap,
    color: 'bg-emerald-500',
    path: '/modules/students',
    comingSoon: false,
  },
  {
    id: 'parent',
    title: 'Parent Management',
    description: 'Parent profiles, communication, and PTM tracking',
    icon: BookUser,
    color: 'bg-purple-500',
    path: '/modules/parents',
    comingSoon: false,
  },
  {
    id: 'admin',
    title: 'Admin Panel',
    description: 'Exam management, reports, and system configurations',
    icon: Shield,
    color: 'bg-red-500',
    path: '/admin',
    comingSoon: false,
  },
  {
    id: 'office',
    title: 'Office Management',
    description: 'Facilities, hostel, and administrative operations',
    icon: Building2,
    color: 'bg-amber-500',
    path: '/office',
    comingSoon: false,
  },
  {
    id: 'accounting',
    title: 'Accounting',
    description: 'Revenue, fees, bills, vouchers, and financial reports',
    icon: IndianRupee,
    color: 'bg-green-500',
    path: '/accounting',
    comingSoon: false,
  },
  {
    id: 'inventory',
    title: 'Inventory Management',
    description: 'Track school assets, supplies, and stock levels',
    icon: Package,
    color: 'bg-indigo-500',
    path: '/modules/inventory',
    comingSoon: false,
  },
  {
    id: 'timetable',
    title: 'Timetable & Scheduling',
    description: 'Class schedules, exam timetables, and calendar',
    icon: CalendarCheck,
    color: 'bg-pink-500',
    path: '/modules/timetable',
    comingSoon: true,
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, userRole, setSelectedModule } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedModuleName, setSelectedModuleName] = useState('');
  const [selectedModulePath, setSelectedModulePath] = useState('');

  const handleModuleClick = (module) => {
    if (module.comingSoon) return;
    
    if (isAuthenticated) {
      const target = MODULE_ROUTES[module.id];
      if (userRole === 'super_admin') {
        navigate(ROLE_HOME.super_admin);          // platform admin manages schools first
      } else if (target && target.roles.includes(userRole)) {
        // admins opening teacher/student/parent modules land on the matching management list
        navigate(userRole === 'admin' && target.adminPath ? target.adminPath : target.path);
      } else {
        toast.error(`Your account (${userRole}) can't open ${module.title}.`);
        navigate(ROLE_HOME[userRole] || '/');
      }
    } else {
      setSelectedModuleName(module.title);
      setSelectedModulePath(module.path);
      setSelectedModule(module.id);
      setShowLoginModal(true);
    }
  };

  const handleLoginSuccess = (user) => {
  setShowLoginModal(false);

  const role = user?.role;   // ← use the argument, not context

  const home = ROLE_HOME[role] || '/';

  navigate(home);
};
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-dark to-indigo-900 text-white py-20">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <Sparkles size={16} className="text-yellow-300" />
              <span className="text-sm font-medium">Enterprise School Management System</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Complete School
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-orange-200">
                Management Platform
              </span>
            </h1>
            
            <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
              Streamline your school operations with our comprehensive suite of modules. 
              Manage teachers, students, finances, and more from one unified platform.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
                <School size={18} className="text-blue-300" />
                <span className="text-sm">8 Modules</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
                <TrendingUp size={18} className="text-blue-300" />
                <span className="text-sm">Enterprise Grade</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
                <Shield size={18} className="text-blue-300" />
                <span className="text-sm">Secure & Reliable</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Choose Your Module
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Click on any module to get started. You'll be prompted to login if you haven't already.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {MODULES.map((module) => (
            <ModuleCard
              key={module.id}
              icon={module.icon}
              title={module.title}
              description={module.description}
              color={module.color}
              comingSoon={module.comingSoon}
              onClick={() => handleModuleClick(module)}
            />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} School Management System. Built by Systems Solution.
          </p>
        </div>
      </footer>

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        moduleName={selectedModuleName}
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
}