import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function ModuleCard({ icon: Icon, title, description, color, onClick, comingSoon = false }) {
  return (
    <div
      onClick={!comingSoon ? onClick : undefined}
      className={`
        group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm 
        border border-gray-100 transition-all duration-300
        ${!comingSoon ? 'hover:shadow-lg hover:border-primary/20 hover:-translate-y-1 cursor-pointer' : 'opacity-60 cursor-not-allowed'}
      `}
    >
      {/* Gradient background on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      {/* Icon */}
      <div className={`
        relative w-14 h-14 rounded-xl flex items-center justify-center mb-4
        ${color} transition-transform duration-300 group-hover:scale-110
      `}>
        <Icon size={28} className="text-white" />
      </div>

      {/* Content */}
      <div className="relative">
        <h3 className="text-lg font-semibold text-gray-900 mb-1.5">
          {title}
        </h3>
        <p className="text-sm text-gray-500 leading-relaxed">
          {description}
        </p>
        
        {!comingSoon && (
          <div className="mt-4 flex items-center text-sm font-medium text-primary group-hover:gap-2 transition-all">
            <span>Access Module</span>
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </div>
        )}
        
        {comingSoon && (
          <span className="inline-block mt-3 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
            Coming Soon
          </span>
        )}
      </div>
    </div>
  );
}