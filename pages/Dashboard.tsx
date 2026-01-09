
import React, { useState } from 'react';
import { AppTab } from '../types';

interface DashboardProps {
  onTabChange: (tab: AppTab) => void;
}

const features = [
  { id: AppTab.LIVE_VOICE, title: 'Live Voice', desc: 'Real-time conversational audio with Gemini 2.5 Native Audio.', color: 'from-blue-500 to-indigo-600', icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z' },
  { id: AppTab.IMAGE_STUDIO, title: 'Image Studio', desc: 'Generate & edit high-res images with Pro and Flash Flash models.', color: 'from-purple-500 to-pink-600', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { id: AppTab.VIDEO_STUDIO, title: 'Video Studio', desc: 'Prompt-to-video and image-to-video animation using Veo 3.1.', color: 'from-amber-500 to-orange-600', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' },
  { id: AppTab.CHAT, title: 'Intelligent Chat', desc: 'Advanced reasoning with Thinking Mode and Search Grounding.', color: 'from-emerald-500 to-teal-600', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
];

export const Dashboard: React.FC<DashboardProps> = ({ onTabChange }) => {
  const [showWelcome, setShowWelcome] = useState(true);

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      {showWelcome && (
        <div className="relative text-center space-y-4 py-8 group">
          <button 
            onClick={() => setShowWelcome(false)}
            className="absolute top-0 right-0 p-2 text-slate-600 hover:text-slate-300 opacity-0 group-hover:opacity-100 transition-all"
            title="Dismiss Welcome"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            The Power of Gemini <span className="text-blue-500">Multimodal</span>
          </h2>
          <p className="max-w-2xl mx-auto text-lg text-slate-400">
            Experience the cutting-edge capabilities of Google's most advanced AI models in one unified workspace.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2 pt-4">
        {features.map((feature) => (
          <button
            key={feature.id}
            onClick={() => onTabChange(feature.id)}
            className="relative group overflow-hidden rounded-2xl bg-slate-900/40 p-8 border border-slate-800/50 hover:border-slate-600 transition-all text-left hover:shadow-xl hover:shadow-slate-900/50"
          >
            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 shadow-lg`}>
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={feature.icon} />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">{feature.desc}</p>
            <div className="flex items-center text-sm font-bold text-blue-400 group-hover:translate-x-1 transition-transform">
              Explore Now
              <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
