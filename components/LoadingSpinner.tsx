
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 border-4 border-t-gold border-stone-600 rounded-full animate-spin mb-4"></div>
      <p className="text-lg text-gold-light">Generating your quiz...</p>
      <p className="text-sm text-stone-400">Please wait a moment.</p>
    </div>
  );
};

export default LoadingSpinner;
