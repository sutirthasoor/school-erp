import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ size = 40, color = 'text-primary', fullScreen = false }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <Loader2 size={size} className={`${color} animate-spin`} />
      <p className="text-sm text-gray-500 animate-pulse">Loading...</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}