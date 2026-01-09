
import React, { useState } from 'react';
import { GeminiService } from '../services/gemini';
import { MediaUpload } from '../components/MediaUpload';
import { MediaFile } from '../types';

interface AnalysisStudioProps {
  onBack: () => void;
}

export const AnalysisStudio: React.FC<AnalysisStudioProps> = ({ onBack }) => {
  const [media, setMedia] = useState<MediaFile | null>(null);
  const [prompt, setPrompt] = useState('Analyze this content and describe its key elements in detail.');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!media) return;
    setIsAnalyzing(true);
    try {
      const gemini = GeminiService.getInstance();
      const result = await gemini.analyzeMedia(prompt, [media]);
      setAnalysis(result || "No analysis found.");
    } catch (err) {
      console.error(err);
      setAnalysis("Error analyzing media.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center space-x-4 mb-2">
        <button
          onClick={onBack}
          className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h2 className="text-2xl font-bold text-white">Media Analysis</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-6">Media Input</h3>
            <MediaUpload 
              label="Image or Video" 
              accept="image/*,video/*" 
              onUpload={setMedia} 
              preview={media ? `data:${media.mimeType};base64,${media.data}` : null}
            />
            
            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Analysis Focus</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                  placeholder="What should Gemini focus on?"
                />
              </div>
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !media}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 py-3 rounded-xl font-bold transition-all shadow-lg"
              >
                {isAnalyzing ? 'Analyzing with Gemini Pro...' : 'Start Analysis'}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/20 border border-slate-700 rounded-2xl p-6 min-h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-700">
            <h3 className="font-bold text-slate-200">Intelligence Report</h3>
            <div className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase rounded-full border border-indigo-500/20">
              Gemini 3 Pro
            </div>
          </div>
          
          <div className="flex-1 text-sm text-slate-300 whitespace-pre-wrap leading-relaxed custom-scrollbar overflow-y-auto max-h-[500px]">
            {analysis ? analysis : (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2 opacity-50">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p>Run analysis to see results</p>
              </div>
            )}
            {isAnalyzing && (
              <div className="space-y-4">
                <div className="h-4 bg-slate-700 animate-pulse rounded w-3/4"></div>
                <div className="h-4 bg-slate-700 animate-pulse rounded w-1/2"></div>
                <div className="h-4 bg-slate-700 animate-pulse rounded w-5/6"></div>
                <div className="h-4 bg-slate-700 animate-pulse rounded w-2/3"></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
