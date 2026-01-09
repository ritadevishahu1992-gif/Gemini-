
import React, { useState } from 'react';
import { GeminiService } from '../services/gemini';
import { MediaUpload } from '../components/MediaUpload';
import { MediaFile, VideoGenConfig } from '../types';

interface VideoStudioProps {
  onBack: () => void;
}

export const VideoStudio: React.FC<VideoStudioProps> = ({ onBack }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultVideo, setResultVideo] = useState<string | null>(null);
  const [baseImage, setBaseImage] = useState<MediaFile | null>(null);
  const [config, setConfig] = useState<VideoGenConfig>({
    aspectRatio: '16:9',
    resolution: '1080p'
  });
  const [loadingMsg, setLoadingMsg] = useState('');

  const messages = [
    "Thinking about physics...",
    "Drafting the first few frames...",
    "Adding temporal consistency...",
    "Polishing lighting and movement...",
    "Almost ready to render..."
  ];

  const handleGenerate = async () => {
    if (!prompt.trim() && !baseImage) return;
    setIsGenerating(true);
    let msgIndex = 0;
    const interval = setInterval(() => {
      setLoadingMsg(messages[msgIndex % messages.length]);
      msgIndex++;
    }, 4000);

    try {
      const gemini = GeminiService.getInstance();
      const videoUrl = await gemini.generateVideo(prompt, config, baseImage || undefined);
      setResultVideo(videoUrl);
    } catch (err) {
      console.error(err);
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
      setLoadingMsg('');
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
        <h2 className="text-2xl font-bold text-white">Veo 3.1 Studio</h2>
      </div>

      <div className="bg-slate-800/30 p-8 rounded-2xl border border-slate-700 flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Aspect Ratio</label>
                <select 
                  value={config.aspectRatio}
                  onChange={(e) => setConfig(prev => ({ ...prev, aspectRatio: e.target.value as any }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="16:9">Landscape (16:9)</option>
                  <option value="9:16">Portrait (9:16)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Resolution</label>
                <select 
                  value={config.resolution}
                  onChange={(e) => setConfig(prev => ({ ...prev, resolution: e.target.value as any }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="720p">720p</option>
                  <option value="1080p">1080p (HQ)</option>
                </select>
              </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Creative Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A neon hologram of a cat driving a spaceship at top speed..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 min-h-[100px] text-white"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || (!prompt && !baseImage)}
            className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-slate-700 py-3 rounded-xl font-bold transition-all shadow-lg"
          >
            {isGenerating ? 'Generating Video...' : 'Animate & Generate'}
          </button>
        </div>

        <div className="w-full md:w-80">
          <MediaUpload 
            label="Input Frame (Optional)" 
            onUpload={setBaseImage} 
            preview={baseImage ? `data:${baseImage.mimeType};base64,${baseImage.data}` : null}
          />
          <p className="mt-3 text-[11px] text-slate-500 text-center">
            Upload an image to use it as the starting frame for your video.
          </p>
        </div>
      </div>

      <div className="bg-slate-800/20 border border-slate-700 rounded-2xl overflow-hidden relative" style={{ aspectRatio: config.aspectRatio === '16:9' ? '16/9' : '9/16', maxHeight: '70vh', margin: 'auto' }}>
        {resultVideo ? (
          <video src={resultVideo} controls autoPlay loop className="w-full h-full object-contain" />
        ) : baseImage ? (
          <div className="h-full w-full relative group">
            <img 
              src={`data:${baseImage.mimeType};base64,${baseImage.data}`} 
              alt="Starting Frame" 
              className="w-full h-full object-contain"
            />
            <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="bg-slate-900/80 text-white text-xs px-3 py-1.5 rounded-full font-bold border border-slate-700">
                Starting Frame Preview
              </span>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-4">
            <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto border-2 border-dashed border-slate-600">
               <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="space-y-1">
              <p className="text-slate-400 font-bold text-lg">Cinema Engine Idle</p>
              <p className="text-slate-500 text-sm">Videos can take up to 2-3 minutes to generate.</p>
            </div>
          </div>
        )}

        {isGenerating && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center space-y-6">
            <div className="relative w-24 h-24">
              <div className="absolute inset-0 border-4 border-orange-500/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div className="text-center">
              <p className="text-orange-400 text-xl font-bold">{loadingMsg || "Initializing Veo..."}</p>
              <p className="text-slate-500 text-sm mt-2">Patience is the key to art.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
