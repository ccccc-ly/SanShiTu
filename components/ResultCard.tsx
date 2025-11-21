import React from 'react';
import { Download, RefreshCw, AlertCircle } from 'lucide-react';
import { ViewType } from '../types';

interface ResultCardProps {
  title: string;
  viewType: ViewType;
  imageUrl?: string;
  isLoading: boolean;
  error?: string;
  onRetry: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({ 
  title, 
  imageUrl, 
  isLoading, 
  error, 
  onRetry 
}) => {
  const handleDownload = () => {
    if (imageUrl) {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `character-${title.toLowerCase().replace(' ', '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex-1 relative bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden min-h-[500px] flex items-center justify-center group aspect-[3/4]">
        {isLoading ? (
          <div className="flex flex-col items-center space-y-4 p-6 text-center">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-500 rounded-full animate-spin" />
            <p className="text-sm text-gray-500 animate-pulse">Generating {title}...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center space-y-3 p-6 text-center text-red-500">
            <AlertCircle className="w-8 h-8" />
            <p className="text-sm max-w-[200px]">{error}</p>
            <button 
              onClick={onRetry}
              className="flex items-center space-x-1 text-xs bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-full transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Try Again</span>
            </button>
          </div>
        ) : imageUrl ? (
          <>
            <img 
              src={imageUrl} 
              alt={title} 
              className="w-full h-full object-contain p-2"
            />
            <div className="absolute bottom-4 left-4 px-3 py-1 bg-gray-900/80 text-white text-sm rounded-full backdrop-blur-sm font-medium">
              {title}
            </div>
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button 
                onClick={handleDownload}
                className="p-2 bg-white/90 hover:bg-white text-gray-900 rounded-full shadow-md transition-all transform translate-y-2 group-hover:translate-y-0"
                title="Download Image"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
          </>
        ) : (
          <div className="text-gray-300 flex flex-col items-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center">
              <RefreshCw className="w-6 h-6 text-gray-300" />
            </div>
            <div className="text-center px-6">
              <p className="text-sm font-medium text-gray-400">{title}</p>
              <p className="text-xs text-gray-300 mt-1">Will appear here</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};