
import React from 'react';
import { MediaFile } from '../types';

interface MediaUploadProps {
  onUpload: (file: MediaFile) => void;
  accept?: string;
  label?: string;
  preview?: string | null;
}

export const MediaUpload: React.FC<MediaUploadProps> = ({ onUpload, accept = "image/*", label = "Upload Image", preview }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        onUpload({
          data: base64,
          mimeType: file.type,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-400">{label}</label>
      <div className="relative group">
        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <div className="border-2 border-dashed border-slate-700 group-hover:border-blue-500 rounded-xl p-6 transition-all duration-200 bg-slate-800/50 text-center">
          {preview ? (
            <div className="relative inline-block">
              {accept.includes('video') ? (
                <video src={preview} className="max-h-32 rounded-lg" />
              ) : (
                <img src={preview} alt="Preview" className="max-h-32 rounded-lg" />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-lg transition-opacity">
                <span className="text-xs font-bold text-white">Change File</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <svg className="w-8 h-8 text-slate-500 mb-2 group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-xs text-slate-400">Drag & drop or click to select</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
