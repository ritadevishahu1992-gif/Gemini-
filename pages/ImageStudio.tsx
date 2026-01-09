
import React, { useState } from 'react';
import { GeminiService } from '../services/gemini';
import { MediaUpload } from '../components/MediaUpload';
import { MediaFile, ImageGenConfig } from '../types';

interface ImageStudioProps {
  onBack: () => void;
}

export const ImageStudio: React.FC<ImageStudioProps> = ({ onBack }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [baseImage, setBaseImage] = useState<MediaFile | null>(null);
  const [config, setConfig] = useState<ImageGenConfig>({
    aspectRatio: '1:1',
    imageSize: '1K'
  });

  const handleGenerate = async () => {
    if (!prompt.trim() && !baseImage) return;
    setIsGenerating(true);
    try {
      const gemini = GeminiService.getInstance();
      const imageUrl = await gemini.generateImage(prompt, config, baseImage || undefined);
      if (imageUrl) setResultImage(imageUrl);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center space-x-4 mb-2">
        <button
          onClick={onBack}
          className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h2 className="text-2xl font-bold text-white">Image Studio</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6 bg-slate-800/30 p-6 rounded-2xl border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4">Studio Controls</h3>
          
          <div className="space-y-4">
            <MediaUpload 
              label="Base Image (Optional - for Editing)" 
              onUpload={setBaseImage} 
              preview={baseImage ? `data:${baseImage.mimeType};base64,${baseImage.data}` : null}
            />

            {!baseImage && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Aspect Ratio</label>
                  <select 
                    value={config.aspectRatio}
                    onChange={(e) => setConfig(prev => ({ ...prev, aspectRatio: e.target.value as any }))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    {['1:1', '2:3', '3:2', '3:4', '4:3', '9:16', '16:9', '21:9'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Quality</label>
                  <select 
                    value={config.imageSize}
                    onChange={(e) => setConfig(prev => ({ ...prev, imageSize: e.target.value as any }))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    {['1K', '2K', '4K'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={baseImage ? "e.g., 'add a retro filter', 'remove the person'" : "Describe your image..."}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 min-h-[120px]"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || (!prompt && !baseImage)}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 py-3 rounded-xl font-bold transition-all flex items-center justify-center space-x-2 shadow-lg shadow-blue-500/10"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Processing...</span>
                </>
              ) : (
                <span>{baseImage ? 'Apply Edits' : 'Generate Image'}</span>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-slate-800/20 border border-slate-700 rounded-2xl aspect-square flex items-center justify-center overflow-hidden relative group">
            {resultImage ? (
              <>
                <img src={resultImage} alt="Generated" className="w-full h-full object-contain" />
                <div className="absolute top-4 right-4 flex space-x-2">
                  <a href={resultImage} download="gemini-gen.png" className="p-2 bg-slate-900/80 rounded-lg hover:bg-slate-900 text-white">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M7 10l5 5m0 0l5-5m-5 5V3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </a>
                </div>
              </>
            ) : (
              <div className="text-center p-12 space-y-4">
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <p className="text-slate-500 font-medium">Your creation will appear here</p>
              </div>
            )}
            {isGenerating && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center">
                <div className="text-center space-y-3">
                  <div className="inline-block w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                  <p className="text-blue-400 font-bold animate-pulse">Consulting the Artists...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
