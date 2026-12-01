import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { User, Bell, ChevronDown, ArrowLeftRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Header({ title }) {
  const { user, isSuperAdmin, activeSchool, selectSchool } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      </div>
      
      <div className="flex items-center gap-4">
        {isSuperAdmin && activeSchool && (
          <button
            onClick={() => { selectSchool(null); navigate('/super/schools'); }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium hover:bg-amber-100"
            title="Back to all schools"
          >
            <ArrowLeftRight size={14} /> Managing: {activeSchool.name}
          </button>
        )}
        <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
          <Bell size={20} className="text-gray-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        
        <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <User size={16} className="text-primary" />
          </div>
          <div className="text-sm">
            <p className="font-medium text-gray-900">{user?.email?.split('@')[0] || 'User'}</p>
            <p className="text-xs text-gray-500">{user?.role || 'User'}</p>
          </div>
          <ChevronDown size={16} className="text-gray-400" />
        </div>
      </div>
    </header>
  );
}