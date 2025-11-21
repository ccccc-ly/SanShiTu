import React, { useCallback } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import { ImageUploadProps } from '../types';

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload, selectedImage }) => {
  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        onImageUpload(base64, file.type);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageUpload]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        onImageUpload(base64, file.type);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageUpload]);

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  if (selectedImage) {
    return (
      <div className="relative w-full h-full min-h-[500px] bg-gray-100 rounded-xl overflow-hidden shadow-sm border border-gray-200 group aspect-[3/4]">
        <img 
          src={selectedImage} 
          alt="Original Character" 
          className="w-full h-full object-contain p-2"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200" />
        <button 
          onClick={() => onImageUpload('', '')}
          className="absolute top-4 right-4 p-2 bg-white/90 hover:bg-white text-gray-700 rounded-full shadow-md transition-all opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="absolute bottom-4 left-4 px-3 py-1 bg-blue-600 text-white text-sm rounded-full shadow-md font-medium">
          Front View
        </div>
      </div>
    );
  }

  return (
    <div 
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="w-full h-full min-h-[500px] border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center bg-white hover:bg-gray-50 hover:border-blue-400 transition-all cursor-pointer relative overflow-hidden aspect-[3/4]"
    >
      <input 
        type="file" 
        accept="image/*" 
        onChange={handleFileChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div className="flex flex-col items-center space-y-4 text-gray-500 px-4">
        <div className="p-4 bg-blue-50 text-blue-500 rounded-full">
          <Upload className="w-8 h-8" />
        </div>
        <div className="text-center">
          <p className="text-lg font-medium text-gray-700">Upload Front View</p>
          <p className="text-sm text-gray-400 mt-1">Full body, simple background</p>
        </div>
        <div className="flex items-center space-x-2 text-xs text-gray-400 mt-4">
          <ImageIcon className="w-4 h-4" />
          <span>JPG, PNG supported</span>
        </div>
      </div>
    </div>
  );
};